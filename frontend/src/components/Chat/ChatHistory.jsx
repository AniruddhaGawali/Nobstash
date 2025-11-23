import React, { useEffect, useState } from 'react';
import axiosInstance from '@/api/axios';
import useAuth from '@/redux/dispatch/useAuth';
import profile from "../../assets/profile.png";
import Notice from "@/components/ui/Notice";

const ChatHistory = ({ setSelectedChat }) => {
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);

  const { auth } = useAuth();
  const id = auth.user.id;

  useEffect(() => {
      const fetchChatHistory = async () => {
        try {
          const res = await axiosInstance.get(`/chat/private/history`);
          const fetchedMessages = res.data;
          setMessages(fetchedMessages);

          const uniqueReceivers = new Map();

          fetchedMessages.forEach(message => {
              const userId = message.receiver._id === id ? message.sender._id : message.receiver._id;

              // Skip the message if the user ID matches the auth.user.id
              if (userId) {
                  if (!uniqueReceivers.has(userId)) {
                      uniqueReceivers.set(userId, {
                          user: message.receiver._id === id ? message.sender : message.receiver,
                          lastMessageTime: message.replyTime ? new Date(message.replyTime) : new Date(message.sendTime)
                      });
                  } else {
                      const existing = uniqueReceivers.get(userId);
                      const messageTime = message.replyTime ? new Date(message.replyTime) : new Date(message.sendTime);
                      if (messageTime > existing.lastMessageTime) {
                          existing.lastMessageTime = messageTime;
                      }
                      uniqueReceivers.set(userId, existing);
                  }
              }
          });

          const sortedUsers = Array.from(uniqueReceivers.values()).sort((a, b) => b.lastMessageTime - a.lastMessageTime).map(item => item.user);
          setUsers(sortedUsers);
        } catch (error) {
          console.error(error);
          alert("Error in getting user data");
        }
      };
      fetchChatHistory();
    }, [id]);

  const hasUnreadMessage = (userId) => {
    return messages.some(message => 
      (!message.replyTime && message.receiver._id === id && message.sender._id === userId && message.unread) || 
      (message.replyTime && message.sender._id === id && message.receiver._id === userId && message.unread)
    );
  };

  return (
    <div className="p-4 h-full ">
      <h2 className="text-xl font-bold mb-4 border-b border-black pb-2 pl-2">Nob Chat</h2>
      {users.length === 0 ? (
        <div className="text-center text-gray-500 mt-8">
          No chats found
        </div>
      ) : (
        users.map((user) => (
          <div
            key={user._id}
            className="p-2 border-b cursor-pointer flex items-center justify-normal"
            onClick={() => setSelectedChat(user)}
          >
            <span className="flex items-center">
              {user?.profileImage ? (
                <img
                  className=" h-9 w-9 rounded-full object-cover shadow-2xl mr-3"
                  src={user?.profileImage}
                  alt={user?.userName}
                />
              ) : (

                <img
                  className=" h-9 w-9 rounded-full object-cover shadow-2xl mr-3 opacity-70"
                  src={profile}
                  alt={user?.userName}
                />
              )}
            </span>
            <span className="flex items-center">
            {user.name?.length>0 ? user.name : `@${user.userName}`}
              {hasUnreadMessage(user._id) && <span className="bg-green-500 h-3 w-3 rounded-full inline-block ml-2"></span>}
            </span>
          </div>
        ))
      )}
      
    </div>
  );
};

export default ChatHistory;
