import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import axiosInstance from "@/api/axios";
import painting from "@/assets/painting.jpg";
import ChatRow from "@/components/SettleMents/ChatRow";
import Pagination from "@/components/ui/Pagination";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AdminChatSettlementLive = () => {
  const [auction, setAuction] = useState(null);
  const [status, setStatus] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [paginatedChats, setPaginatedChats] = useState([]);
  const [showBankDetails, setShowBankDetails] = useState(false);
  const [bankDetails, setBankDetails] = useState(null);
  const [payoutAmount, setPayoutAmount] = useState(0);

  const { id } = useParams();
  const navigate = useNavigate();

  const getAuctionDetails = async () => {
    try {
      const res = await axiosInstance.get(`/auctions/${id}`);
      setAuction(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const getBankDetails = async () => {
    try {
      const res = await axiosInstance.get(`/kyc/bank/${auction.HostId}`);
      setBankDetails(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getAuctionDetails();
  }, [id]);

  const handleStatusChange = (value) => {
    if (showBankDetails) return;
    setStatus(value);
  };

  const handleFromDateChange = (e) => {
    setFromDate(e.target.value);
  };

  const handleToDateChange = (e) => {
    setToDate(e.target.value);
  };

const filterChats = () => {
  if (!auction || !auction.message) return [];

  const fromDateObj = fromDate ? new Date(fromDate) : null;
  const toDateObj = toDate ? new Date(toDate) : null;

  return auction.message.filter((chat) => {
    const sendTime = new Date(chat.sendTime);
    const sendTimeDate = new Date(sendTime.toDateString()); // Get date part only

    const isAfterFromDate = fromDateObj ? sendTimeDate >= new Date(fromDateObj.toDateString()) : true;
    const isBeforeToDate = toDateObj ? sendTimeDate <= new Date(toDateObj.toDateString()) : true;
    const isStatusMatch = status === "all" || chat.adminApproval === status;

    return isAfterFromDate && isBeforeToDate && isStatusMatch;
  });
};

  const filteredChats = filterChats();

  const allChatsPending = filteredChats.length > 0 && filteredChats.every(
    (chat) => chat.adminApproval === "pending"
  );
  const allChatsInitiated = filteredChats.length > 0 && filteredChats.every(
    (chat) => chat.adminApproval === "initiated"
  );
  const allChatsCompleted = filteredChats.length > 0 && filteredChats.every(
    (chat) => chat.adminApproval === "completed"
  );

  const tallyCoins = filteredChats.reduce((total, chat) => total + chat.coins, 0);
  const coinRatio = 10;

  const handleInitiatePayout = async () => {
    setShowBankDetails(true);
    await getBankDetails();
    setPayoutAmount(tallyCoins * coinRatio - (30 * tallyCoins * coinRatio) / 100);
  };

  const handleComplete = async () => {
    try {
      const initiatedChats = filteredChats.filter((chat) => chat.adminApproval === "initiated");
      if (initiatedChats.length === 0) {
        return; // No initiated chats to process
      }
      const chatIds = initiatedChats.map((chat) => chat.id);
      const fromDate = new Date(Math.min(...initiatedChats.map((chat) => new Date(chat.sendTime))));
      const toDate = new Date(Math.max(...initiatedChats.map((chat) => new Date(chat.sendTime))));
      await axiosInstance.post("/chat/live/admin/status", {
        chatIds,
        status: "completed",
        fromDate,
        toDate,
        amount: tallyCoins * coinRatio - (30 * tallyCoins * coinRatio) / 100
      });
      // Re-fetch messages to update the table
      await getAuctionDetails();
      setShowBankDetails(false);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSettle = async () => {
    try {
      const initiatedChats = filteredChats.filter((chat) => chat.adminApproval === "pending");
      if (initiatedChats.length === 0) {
        return; // No initiated chats to process
      }
      const chatIds = initiatedChats.map((chat) => chat.id);
      const fromDate = new Date(Math.min(...initiatedChats.map((chat) => new Date(chat.sendTime))));
      const toDate = new Date(Math.max(...initiatedChats.map((chat) => new Date(chat.sendTime))));
      await axiosInstance.post("/chat/live/admin/status", {
        chatIds,
        status: "initiated",
        fromDate,
        toDate,
        amount: tallyCoins * coinRatio - (30 * tallyCoins * coinRatio) / 100
      });
      // Re-fetch messages to update the table
      await getAuctionDetails();
      setShowBankDetails(false);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="mt-4 px-4">
      <div className="flex items-center gap-4 border-b-2 border-black px-2 py-1">
        <div className="text-xl font-bold">Live Nob Chat Settlements</div>
        <div className="mb-2 mt-4 flex w-full justify-between">
          <div className="flex space-x-2">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700">Status</label>
              <Select onValueChange={handleStatusChange} value={status}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="initiated">Initiated</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700">From</label>
              <Input
                type="date"
                value={fromDate}
                disabled={showBankDetails}
                onChange={handleFromDateChange}
                className="w-[150px] border-gray-300 shadow-sm sm:text-sm"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700">To</label>
              <Input
                type="date"
                value={toDate}
                disabled={showBankDetails}
                onChange={handleToDateChange}
                className="w-[150px] border-gray-300 shadow-sm sm:text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {auction && (
        <div className="rounded-lg pt-4 md:p-6 w-full">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex flex-row items-center md:flex-row">
              <div className="aspect-1">
                <img
                  src={auction.imageURL || painting}
                  alt="Painting"
                  className="mr-4 w-24 h-24 object-fill md:h-36 md:w-36"
                />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  {auction.Title} by {auction.HostName}
                </h2>
                <p>{auction.description}</p>
              </div>
            </div>
            {allChatsPending && !showBankDetails && (
              <button
                className="rounded border-2 border-black px-4 py-2 font-semibold text-black"
                onClick={handleInitiatePayout}
              >
                Initiate Payout
              </button>
            )}
            { !showBankDetails &&  allChatsCompleted || allChatsInitiated && (
              <div className="rounded border-2 border-black px-4 py-2 font-semibold text-black">
                {allChatsCompleted ? 'Completed' : 'Initiated'}
              </div>
            )}
          </div>
          <div className="mb-6">
            <p className="font-bold">
              Closed: {new Date(auction.EndDate).toDateString()}{" "}
              {new Date(auction.EndTime).getUTCHours()}:
              {new Date(auction.EndTime).getUTCMinutes()}
            </p>
            <p>Auction ID: {auction.AuctionId}</p>
          </div>
          {!showBankDetails ? (
            <>
              <div className="overflow-x-auto w-full h-full">
                <table className="bg-white w-full min-w-full">
                  <thead className="border-y-2 border-black font-semibold">
                    <tr>
                      <th className="px-4 py-2">Chat ID</th>
                      <th className="px-4 py-2">Username</th>
                      <th className="px-4 py-2">Message</th>
                      <th className="px-4 py-2 text-center">
                        Coins <br /> [Total: {tallyCoins}]
                      </th>
                      <th className="px-4 py-2 text-center">
                        Coins Worth <br /> [Total: Rs.{tallyCoins * coinRatio}/-]
                      </th>
                      <th className="px-4 py-2 text-center">
                        Payout <br /> after Commissions <br /> [Total: Rs.
                        {tallyCoins * coinRatio - (30 * tallyCoins * coinRatio) / 100}/-]
                      </th>
                    </tr>
                  </thead>
                  <tbody className="font-[500]">
                    {paginatedChats.length > 0 ? (
                      paginatedChats.map((chat) => (
                        <ChatRow key={chat.id} chat={chat} coinRatio={coinRatio} />
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center">
                          No Messages to Show
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <Pagination
                data={filteredChats}
                setPaginatedData={setPaginatedChats}
                itemsPerPage={5}
                maxVisiblePages={5}
              />
              {allChatsInitiated && (        
                <button
                  className="p-2 border rounded shadow hover:bg-gray-800 hover:text-white px-10 "
                  onClick={handleComplete}
                >
                  Complete
                </button>
              )}
            </>
          ) : (
          bankDetails ? (
            bankDetails.response.data.account_exists ? (
            <div className="mb-6 flex items-center justify-between w-full">
              <div className="flex flex-row items-center md:flex-row w-full">
                <div className="border-2 p-10 m-10 rounded-lg mx-auto">
                  <h3 className="text-sm text-gray-500 mb-4">Bank Details</h3>
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex flex-row items-center md:flex-row">
                      <div className="mt-4 flex flex-col space-y-4">     
                        <div className="flex items-center space-x-4">
                          <label className="text-sm font-bold text-gray-700 w-32">IFSC</label>
                          <input
                            type="text"
                            value={bankDetails.ifsc}
                            disabled
                            className="inline-block w-44 rounded-md border-gray-300 shadow-sm sm:text-sm"
                          />
                        </div>
                        <div className="flex items-center space-x-4">
                          <label className="text-sm font-bold text-gray-700 w-32">Account Number</label>
                          <input
                            type="text"
                            value={bankDetails.account_number}
                            disabled
                            className="inline-block w-44 rounded-md border-gray-300 shadow-sm sm:text-sm"
                          />
                        </div>
                        <div className="flex items-center space-x-4">
                          <label className="text-sm font-bold text-gray-700 w-32s">Account Name</label>
                          <input
                            type="text"
                            value={bankDetails.response.data.name_at_bank}
                            disabled
                            className="inline-block w-44 rounded-md border-gray-300 shadow-sm sm:text-sm"
                          />
                        </div>
                      </div>
                      <div className="rounded border-2 border-black ml-2 px-4 py-2 font-semibold text-black">
                        <div className="text-sm font-medium text-gray-700">
                          Amount
                        </div>
                        Rs. {payoutAmount}/-
                      </div>
                    </div>
                  </div>              
                  <button
                    className="p-2 border rounded shadow hover:bg-gray-800 hover:text-white px-10 "
                    onClick={handleSettle}
                  >
                    Settle Rs. {payoutAmount}/-
                  </button>
                </div>
              </div>
            </div>
            ) : (
              <div className="mt-4 w-full text-center text-gray-500">KYC Remarks: {bankDetails.remarks}. Contact user.</div>
            )
          ) : (
            <div className="mt-4 w-full text-center text-gray-500">KYC not found for this user.</div>
          )
        )}
        </div>
      )}
    </div>
  );
};

export default AdminChatSettlementLive;
