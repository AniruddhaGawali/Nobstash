import React, { useEffect, useState } from "react";
import painting from "../../assets/painting.jpg";
import ChatRow from "./ChatRow";
import { Link, useNavigate, useParams } from "react-router-dom";
import Pagination from "@/components/ui/Pagination"; // Adjust the path if necessary

const LiveChatCard = ({ auction, status }) => {
  const endd = new Date(auction?.EndDate).toDateString();
  const eh = new Date(auction?.EndTime).getUTCHours();
  const em = new Date(auction?.EndTime).getUTCMinutes();
  const navigate = useNavigate();
  const [paginatedChats, setPaginatedChats] = useState([]);
  const tallyCoins = auction.message.reduce((total, chat) => total + chat.coins, 0);
  const coinRatio = 10;

  return (
    <div className="rounded-lg md:p-6 p-2 pt-4 w-full h-full">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-top flex-col md:flex-row">
          <img
            src={auction?.imageURL}
            alt="Painting"
            className="mr-4 h-24 w-24 rounded"
          />
          <div>
            <h2 className="text-xl cursor-pointer font-bold" onClick={() => navigate(`/home-bidding/${auction?._id}`)}>
              {auction?.Title} by {auction?.HostName}
            </h2>
            <p>{auction?.description} </p>
          </div>
        </div>
        <div>
          <button className="rounded border border-black px-4 py-2 font-semibold text-black">
            {status}
          </button>
        </div>
      </div>
      <div className="mb-3 gap-4">
        <div>Closed : <span className="font-bold">
          {endd} {eh}:{em}
        </span></div>
        <div>Auction ID:<span className="font-bold"> {auction?.AuctionId}</span></div>
        <div>Nob Coins Commission Rate:<span className="font-bold"> 30%</span></div>
      </div>
      <div className="overflow-x-auto w-full h-full">
        <table className="bg-white w-full min-w-full">
          <thead className="border-y border-gray-300 font-semibold mb-4">
            <tr>
              <th className="px-4 py-2">Chat ID</th>
              <th className="px-4 py-2">Username</th>
              <th className="px-4 py-2">Message</th>
              <th className="px-4 py-2 text-center">Coins <br /> <span className="px-4 py-2 text-center font-normal">[Total: {tallyCoins}]</span></th>
              <th className="px-4 py-2 text-center">Coins Worth <br /> <span className="px-4 py-2 text-center font-normal">[Total: Rs.{tallyCoins * coinRatio}/-]</span></th>
              <th className="px-4 py-2 text-center">Payout <br />after Commissions <br /><span className="px-4 py-2 text-center font-normal">[Total: Rs.{tallyCoins * coinRatio -
          (30 * tallyCoins * coinRatio) / 100}/-]</span></th>
            </tr>
          </thead>
          <tbody className="font-[500] ">
            {auction.message.length > 0 ? (
              paginatedChats.map((chat) => (
                <ChatRow key={chat.id} chat={chat} coinRatio={coinRatio} />
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center">No Chats in This Auction</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        data={auction.message}
        setPaginatedData={setPaginatedChats}
        itemsPerPage={5}
        maxVisiblePages={5}
      />
    </div>
  );
};

export default LiveChatCard;