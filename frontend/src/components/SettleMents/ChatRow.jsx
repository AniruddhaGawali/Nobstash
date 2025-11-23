import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

const ChatRow = ({ chat, coinRatio }) => {
  const [showOptions, setShowOptions] = useState(false);
  const [showText, setShowText] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const navigate = useNavigate();

  function convertToIST(dateString) {
    const date = new Date(dateString);
    const istDate = new Date(date.getTime());
    const day = String(istDate.getDate()).padStart(2, "0");
    const month = String(istDate.getMonth() + 1).padStart(2, "0");
    const year = istDate.getFullYear();
    const hours = String(istDate.getHours()).padStart(2, "0");
    const minutes = String(istDate.getMinutes()).padStart(2, "0");
    const formattedDateTime = `${day}/${month}/${year} ${hours}:${minutes}`;
    return formattedDateTime;
  }

  const formatChat = (chat) => {
    if(chat.length > 5) return `${chat.slice(0, 5)}...   +`;
    return chat;
  }

  return (
    <tr className="text-sm font-medium mt-2">
      <td className="px-4 py-2 text-center">
        <div className="flex flex-col">
          {chat?.id}
          <span className="text-sm font-thin">{convertToIST(chat?.sendTime)}</span>
        </div>
      </td>
      <td className="px-4 py-2 text-center text-sm">
        <button 
          className="rounded-lg border border-black p-2"
          onClick={() => {
            navigate(`/profile/${chat?.userName}`);
          }}
        >
          {chat?.userName}
        </button>
      </td>
      <td className="break-words px-4 py-2 text-center text-sm w-52">
        <div 
          className="rounded-lg break-words border border-black p-2"
          onClick={() => setShowText(!showText)}
        >
          {showText?
            <div className="flex break-words cursor-pointer justify-around rounded-lg break-all">
              {chat?.content}
            </div>
            :
            <div
              className="flex break-words cursor-pointer justify-around rounded-lg"
            >
              <p>{formatChat(chat.content)}</p>
            </div>
          }
        </div>
      </td>
      <td className="px-4 py-2 text-center">{chat?.coins}</td>
      <td className="px-4 py-2 text-center">Rs.{chat?.coins * coinRatio}/-</td>
      <td className="px-4 py-2 text-center">
        Rs.
        {chat?.coins * coinRatio -
          (30 * chat?.coins * coinRatio) / 100}
        /-
        <div className="text-xs text-gray-400">
          {chat?.adminApproval}
        </div>
      </td>
    </tr>
  );
};

export default ChatRow;
