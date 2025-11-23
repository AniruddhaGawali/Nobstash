import LiveChatCard from "@/components/SettleMents/LiveChatCard";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axiosInstance from "@/api/axios";

const SLiveNobChat = () => {
  const { id } = useParams();
  const [auction, setAuction] = useState(null);
  const [status, setstatus] = useState("");

  const getAuctionDetails = async () => {
    try {
      const res = await axiosInstance.get(`/auctions/${id}`);
      setAuction(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const isAuctionLive = () => {
    const now = new Date();
    const startDateTime = new Date(auction?.StartDate);
    const endDateTime = new Date(auction?.EndDate);
    if (now > endDateTime) {
      return "Closed";
    } else if (now >= startDateTime && now <= endDateTime) {
      return "Live";
    } else {
      return "Not Started";
    }
  };

  useEffect(() => {
    setstatus(isAuctionLive());
  }, [auction]);

  return (
    <div className="mx-10">
      <LiveChatCard auction={auction} status={status} />
    </div>
  );
};

export default SLiveNobChat;
