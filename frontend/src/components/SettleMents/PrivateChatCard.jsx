import React, { useEffect, useState } from "react";
import axiosInstance from "@/api/axios";
import ChatRow from "./ChatRow";
import useAuth from '@/redux/dispatch/useAuth';
import { generateSalt, decrypt } from "@/lib/useCrypto";
import Pagination from "@/components/ui/Pagination"; // Adjust the path if necessary

const PrivateChatCard = () => {
  const [messages, setMessages] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { auth } = useAuth();
  const id = auth.user.id;

  const [paginatedChats, setPaginatedChats] = useState([]);

  useEffect(() => {
    const fetchChatHistory = async () => {
      try {
        const res = await axiosInstance.get(`/chat/private/recieved/${id}`);
        const modifiedData = res.data
          .filter(chat => chat?.sender?._id !== id && chat.sender && chat.receiver)
          .map(chat => {
            const salt = generateSalt(chat.sender._id, chat.receiver);
            const decryptedMessage = decrypt(chat.content, salt); // Assuming chat.message holds the encrypted message

            return {
              ...chat,
              userName: chat.sender.userName,
              content: decryptedMessage
            };
          });
        setMessages(modifiedData);
      } catch (error) {
        console.error(error);
        alert("Error in getting user data");
      }
    };
    fetchChatHistory();
  }, [id]);


  const filteredMessages = messages.filter((chat) => {
    const matchSearchTerm =
      chat.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStartDate = startDate ? new Date(chat.sendTime) >= new Date(startDate) : true;
    const matchEndDate = endDate ? new Date(chat.sendTime) <= new Date(endDate) : true;
    return matchSearchTerm && matchStartDate && matchEndDate;
  });

  const tallyCoins = filteredMessages.reduce((total, chat) => total + chat.coins, 0);
  const coinRatio = 10;

  return (
    <div className="rounded-lg md:p-6 p-2  w-full h-full">
      <div>Nob Coins Commission Rate:<span className="font-bold -mt-4"> 30%</span></div>
      <div className="flex gap-2 mb-4 pt-4">
        
       <input
          type="text"
          placeholder="Search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="p-2 border rounded shadow"
        />
      <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="p-2 border rounded shadow"
        />
      <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="p-2 border rounded shadow"
        />
      </div>
      <div className="overflow-x-auto w-full h-full">
        <table className="bg-white w-full min-w-full">
          <thead className="border-y border-gray-300 font-semibold">
            <tr>
              <th className="px-4 py-2">Chat ID</th>
              <th className="px-4 py-2">Username</th>
              <th className="px-4 py-2">Message</th>
              <th className="px-4 py-2 text-center">Coins <br /><span className="px-4 py-2 text-center font-normal">[Total: {tallyCoins}]</span> </th>
              <th className="px-4 py-2 text-center">Coins Worth <br /><span className="px-4 py-2 text-center font-normal">[Total: Rs.{tallyCoins * coinRatio}/-]</span></th>
              <th className="px-4 py-2 text-center">Payout <br />after Commissions <br /><span className="px-4 py-2 text-center font-normal">[Total: Rs.{tallyCoins * coinRatio - (30 * tallyCoins * coinRatio) / 100}/-]</span></th>
            </tr>
          </thead>
          <tbody className="font-[500]">
            {filteredMessages.length > 0 ? (
              paginatedChats.map((chat) => (
                <ChatRow key={chat.id} chat={chat} coinRatio={coinRatio} />
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center">No Chats found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        data={filteredMessages}
        setPaginatedData={setPaginatedChats}
        itemsPerPage={5}
        maxVisiblePages={5}
      />
    </div>
  );
};

export default PrivateChatCard;
