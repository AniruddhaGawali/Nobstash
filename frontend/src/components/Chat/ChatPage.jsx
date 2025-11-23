import React, { useEffect, useState, useRef } from 'react';
import { format } from "date-fns";
import * as ScrollArea from '@radix-ui/react-scroll-area';
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { FaArrowLeft, FaArrowRight, FaPlay } from "react-icons/fa";

import Popup from './Popup';
import DiscreteSlider from './DiscreteSlider';
import axiosInstance from '@/api/axios';
import useAuth from '@/redux/dispatch/useAuth';
import { generateSalt, encrypt, decrypt } from "@/lib/useCrypto";
import profileImage from "@/assets/profile.png";

const ChatPage = ({ receiver, setSelectedChat }) => {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [coins, setCoins] = useState(5);
  const [chars, setChars] = useState(50);
  const [availableCoins, setAvailableCoins] = useState(0);
  const [sender, setSender] = useState({});
  const [replyMessage, setReplyMessage] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [notificationShown, setNotificationShown] = useState(true);

  const { auth, socket } = useAuth();
  const navigate = useNavigate();
  const id = auth.user.id;
  const chatEndRef = useRef(null);
  let waitingForReply = false;
  let needToReply = false;

  useEffect(() => {
    
    const fetchUserData = async () => {
      try {
        const res = await axiosInstance.get(`/user/getUser/${id}`);
        setSender(res.data.user);
      } catch (error) {
        console.error(error);
        toast.error("Error in getting user data");
      }
    };

  const fetchMessages = async () => {
    try {
      let response = await axiosInstance.post(`chat/private/messages`, { receiver: receiver._id });
      const decryptedMessages = response.data.map(message => {
        const salt = generateSalt(message.sender, message.receiver);
        message.content = decrypt(message.content, salt);
        if (message.reply) {
          message.reply = decrypt(message.reply, salt);
        }
        return message;
      });
      setMessages(decryptedMessages);
      response = await axiosInstance.post(`chat/private/read`, { receiver: receiver._id });
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

    const fetchBalance = async () => {
      try {
        const response = await axiosInstance.post("wallet/balance", {});
        setAvailableCoins(response.data.balance);
      } catch (error) {
        console.error("Error fetching balance:", error);
      }
    };

    fetchBalance();
    fetchUserData();
    fetchMessages();    

    const generateRoomId = () => {
      const ids = [id?.toString(), receiver._id?.toString()].sort();
      return ids.join('');
    };


    socket.emit('joinPrivateRoom', { roomId: generateRoomId() });

      socket.on('receiveMessage', (data) => {
        const salt = generateSalt(data.sender, data.receiver);
        const decryptedContent = decrypt(data.content, salt);
        data.content = decryptedContent;
        
        setMessages((prevMessages) => [...prevMessages, data]);
        scrollToBottom();
      });

      socket.on('receiveReply', (data) => {
        const salt = generateSalt(data.sender, data.receiver);
        const decryptedReply = decrypt(data.reply, salt);
        data.reply = decryptedReply;
        setMessages((prevMessages) => 
          prevMessages.map((message) =>
            message._id === data._id ? { ...message, reply: decryptedReply, replyTime: data.replyTime } : message
          )
        );
      });

      socket.on('errorMessage', (msg) => {
        console.error('Error message:', msg);
      });

      return () => {
        socket.off('receiveMessage');
        socket.off('receiveReply');
        socket.off('errorMessage');
      };
  }, [receiver]);

  const handleReplyClick = (messageId) => {
    setReplyingTo(messageId);
  };

  const handleCancelReply = () => {
    setReplyingTo(null);
    setReplyMessage('');
  };

  const handleSend = async () => {
    if (message.trim()) {
      if (availableCoins >= coins) {
        const salt = generateSalt(sender._id, receiver._id);
        const encryptedMessage = encrypt(message, salt);
        
        socket.emit('sendMessage', {
          sender: sender._id,
          receiver: receiver._id,
          content: encryptedMessage,
          coins: coins
        });
        setMessage('');

        try {
          const response = await axiosInstance.post('wallet/balance', {});
          setAvailableCoins(response.data.balance);
        } catch (error) {
          console.error('Error fetching balance:', error);
        }
      } else {
        toast.error('Insufficient Nob Coins to send the message');
      }
    }
  };

  const handleReply = async (messageId) => {
    if (replyMessage.trim()) {
      const salt = generateSalt(sender._id, receiver._id);
      const encryptedReply = encrypt(replyMessage, salt);
      
      socket.emit('sendReply', {
        messageId,
        reply: encryptedReply,
        replierId: sender._id,
      });
      setReplyingTo(null);
      setReplyMessage('');
    }
  };


  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatDate = (date) => {
    date = new Date(date).toDateString();
    const options = { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    const today = new Date();
    const goBackDays = (n) => today.setDate(new Date().getDate() - n);
    
    switch (date) {
      case new Date(goBackDays(0)).toDateString():
        return 'Today';
      case new Date(goBackDays(1)).toDateString():
        return 'Yesterday';
      default:
        break;
    }

    for(let i = 2; i < 7; i++){
      if(date === new Date(goBackDays(i)).toDateString()) return new Date(date).toLocaleDateString(undefined, { weekday: 'long'});
    }

    return new Date(date).toLocaleDateString(undefined, options);
  };

  const renderMessages = () => {
    waitingForReply = messages.some(
      (msg) => msg.sender === sender._id && msg.reply === ""
    );

    needToReply = messages.some(
      (msg) => msg.sender === receiver._id && msg.reply === ""
    );

    const groupedMessages = {};

    messages.forEach(message => {
      const contentDate = new Date(message.sendTime).toDateString();
      const replyDate = message.reply ? new Date(message.replyTime).toDateString() : null;

      if (!groupedMessages[contentDate]) {
        groupedMessages[contentDate] = [];
      }
      groupedMessages[contentDate].push({ ...message, type: 'content' });

      if (replyDate) {
        if (!groupedMessages[replyDate]) {
          groupedMessages[replyDate] = [];
        }
        groupedMessages[replyDate].push({ ...message, type: 'reply' });
      }
    });

  const sortedDates = Object.keys(groupedMessages).sort((a, b) => new Date(a) - new Date(b));

  const handleScrollToMessage = (messageId) => {
    const element = document.getElementById(messageId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const orientation = (msg) => {
    if (msg.type !== 'reply' && msg.receiver === id) return false;
    if (msg.type !== 'reply' && msg.sender === id) return true;
    if (msg.type === 'reply' && msg.receiver === id) return true;
    if (msg.type === 'reply' && msg.sender === id) return false;
  };

  return (
    <>
        <div className="bg-gray-100 p-4 mb-4 rounded shadow-md text-gray-700 text-center aspect-square">
          Messages in this chat are encrypted
        </div>
        {sortedDates.map(date => (
          <div key={date}>
            <div className="date-header text-xs py-2 text-center opacity-75">
              {formatDate(date)}
            </div>
            {groupedMessages[date].map((msg, index) => (
              <div key={index} id={msg._id} className={`p-1 ${orientation(msg) ? 'flex justify-end' : 'flex justify-start'}`}>
                <div className={`inline-block p-1.5  break-words max-w-60 sm:max-w-xs ${orientation(msg) ? 'rounded-l-lg rounded-br-lg bg-zinc-100 text-black' : 'rounded-r-lg rounded-bl-lg  bg-zinc-800 text-white'} text-left`}>
                  {msg.type === 'reply' ? (
                    <>
                      <div 
                        className={`mb-1 p-1.5 rounded-md cursor-pointer ${orientation(msg) ? 'bg-zinc-300 font-base text-xs text-black' : 'bg-zinc-700 text-xs font-base text-white'}`} 
                        onClick={() => handleScrollToMessage(msg._id)}
                      >
                        <div>{msg.content.length > 35 ? `${msg.content.slice(0, 35)}...` : msg.content}</div>
                      </div>
                      
                      <div className="flex grid grid-rows items-right">
                        <div className="w-full mr-9 pl-1">{msg.reply}</div>
                        <div className={`text-xs  w-full text-right ${orientation(msg) ? 'text-gray-500 ' : 'text-gray-400'}`}>
                            {msg.type === 'reply' ? format(new Date(msg.replyTime), "HH:mm") : format(new Date(msg.sendTime), "HH:mm")}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex grid grid-rows items-right">
                        <div className="w-full mr-9 pl-1">{msg.content}</div>
                        <div className={`text-xs -  w-full text-right ${orientation(msg) ? 'text-gray-500 ' : 'text-gray-400'}`}>
                            {msg.type === 'reply' ? format(new Date(msg.replyTime), "HH:mm") : format(new Date(msg.sendTime), "HH:mm")}
                        </div>
                      </div>
                    </>
                  )}
                  {replyingTo === msg._id && (
                    <div className="mt-2 flex items-center">
                      <div className="relative inline-block w-full">
                        <textarea
                          value={replyMessage}
                          onChange={(e) => {
                            setReplyMessage(e.target.value);
                            e.target.style.height = "auto";
                            e.target.style.height = (e.target.scrollHeight) + "px";
                          }}
                          className="w-full text-black p-2  rounded-lg resize-none"
                          placeholder="Type your reply"
                          maxLength="1000"
                          rows="1"
                        />

                        {replyMessage && (
                          <button 
                            onClick={() => handleReply(msg._id)} 
                            className="absolute top-2 right-2 bg-black text-white rounded-full px-3"
                          >
                            &gt;
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                  
                </div>
                {msg.reply === '' && msg.sender !== sender._id && (
                  <button 
                    className="text-xs text-blue-500 mt-1 pl-1 font-medium" 
                    onClick={() => setReplyingTo(msg._id)}>
                    Reply?
                  </button>
                )}
              </div>
            ))}
            {scrollToBottom()}
          </div>
        ))}
      </>
      );
    };

    return (
      <div className="px-2 flex flex-col h-full">
        <div className="flex justify-between border-b border-gray-300 items-center mb-4 sticky top-0 bg-white z-1 p-2 py-3">
          <button onClick={() => setSelectedChat(null)} className="p-2 bg-white text-black rounded-full">
            <FaArrowLeft className="h-4 w-4 sm:h-4 sm:w-4 " />
            
          </button>
          <div className="flex-1 flex justify-left ml-2">
            <button 
              onClick={() => {
                navigate(`/profile/${receiver.userName}`);
              }}
              className="flex items-center"
            >
              {receiver?.profileImage ? (
                <img
                  className=" h-7 w-7 rounded-full object-cover"
                  src={receiver?.profileImage}
                  alt={receiver?.userName}
                />
              ) : (
                <img
                  className=" h-7 w-7 rounded-full object-cover opacity-50"
                  src={profileImage}
                  alt={receiver?.userName}
                />
              )}
              <h2 className="text-xl font-semibold ml-1">{receiver.name?.length>0 ? receiver.name : `@${receiver.userName}`}</h2>
            </button>
          </div>
          <div className="w-12"></div> {/* This is a placeholder to keep the spacing correct */}
        </div>
        <ScrollArea.Root className="-mt-2 flex-grow h-full overflow-y-scroll" id="message container">
          <ScrollArea.Viewport>
            {renderMessages()}
            <div ref={chatEndRef} />
          </ScrollArea.Viewport>
        </ScrollArea.Root>
        {notificationShown && !waitingForReply && !needToReply && (
          <div className="sticky z-10 flex justify-center items-center">
            <div className="m-2 max-w-lg p-2 inline-block p-2 w-full rounded-lg shadow-md">
              <div className="text-center text-gray-500 p-2 w-full">
                You can only send one message each time until you receive a reply.
              </div>
              <button 
                onClick={() => setNotificationShown(false)} 
                className="ml-2 font-bold top-2"
              >
                close
              </button>
            </div>
          </div>
        )}
        <div className="sticky bottom-0 bg-white z-10 p-4">
          {waitingForReply ? (
            <div className="text-center text-gray-500">Waiting for reply</div>
          ) : (
            needToReply ? (
              <div className="text-center text-gray-500">Reply to previous messages</div>
            ) : (
              <Popup
                sender={sender}
                message={message}
                setMessage={setMessage}
                chars={chars}
                coins={coins}
                setCoins={setCoins}
                setChars={setChars}
                handleSend={handleSend}
                availableCoins={availableCoins}
                coinUrl={`nobchatsettings/coins?userId=${receiver._id}`}
              />
            )
          )}
        </div>
      </div>
  ); 
};

export default ChatPage;