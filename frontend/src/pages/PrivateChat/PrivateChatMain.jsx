import React, { useState, useEffect } from 'react';

import ChatHistory from '@/components/Chat/ChatHistory';
import ChatPage from '@/components/Chat/ChatPage';
import axiosInstance from '@/api/axios';
import { useParams } from 'react-router-dom';
import Notice from "@/components/ui/Notice";

const PrivateChatMain = () => {
  const id = useParams();


  const [selectedChat, setSelectedChat] = useState(null);

  useEffect(() => {

      const getUserByUsername = async () => {
        if (id.id) {
          try {
            const res = await axiosInstance.get(
              `/user/getUserByUsername/${id.id}`,
            );
            setSelectedChat(res.data.user);
          } catch (error) {
            console.error(error);
            // alert("Error in getting user data");
          }
        }
      };

      getUserByUsername();
    }, [id]);

  return (
    <div className="flex flex-col md:flex-row h-full">
      {!selectedChat ? (
        <div className="w-full h-full">
          <ChatHistory setSelectedChat={setSelectedChat} />
        </div>
      ) : (
        <div className="w-full h-full">
          <ChatPage receiver={selectedChat} setSelectedChat={setSelectedChat} />
        </div>
      )}
      <Notice />
    </div>
  );
};

export default PrivateChatMain;
