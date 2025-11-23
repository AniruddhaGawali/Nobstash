import AuctionCard from "@/components/SettleMents/AuctionCard";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";

const SAuction = ({ a }) => {
  const [status, setstatus] = useState("");
  const [BidInfo, setBidInfo] = useState([]);
  const getBidInfo = async () => {
    try {
      await axiosInstance
        .get(`/bids/getsuccesfullbids/${a._id}`)
        .then((res) => {
          setBidInfo(res.data);
        });
    } catch (error) {
      alert("Error in getting BidInfo");
    }
  };


  const isAuctionLive = () => {
    const now = new Date();
    const startDate = new Date(a?.StartDate);
    const startTime = new Date(a?.StartTime);
    const startDateTime = new Date(
      startDate.getUTCFullYear(),
      startDate.getUTCMonth(),
      startDate.getUTCDate(),
      startTime.getUTCHours(),
      startTime.getUTCMinutes(),
      startTime.getUTCSeconds(),
    );
    const endDate = new Date(a?.EndDate);
    const endTime = new Date(a?.EndTime);
    const endDateTime = new Date(
      endDate.getUTCFullYear(),
      endDate.getUTCMonth(),
      endDate.getUTCDate(),
      endTime.getUTCHours(),
      endTime.getUTCMinutes(),
      endTime.getUTCSeconds(),
    );
    if (now > endDateTime) {
      return "Closed";
    } else if (now >= startDateTime && now <= endDateTime) {
      return "Live";
    } else {
      return "Not Started";
    }
  };
  useEffect(() => {
    getBidInfo();
    // getAuctionDetails();
  }, []);
  useEffect(() => {
    setstatus(isAuctionLive());
  }, [a]);
  return (
    <div className="mx-10">
      <AuctionCard auction={a} status={status} BidInfo={BidInfo} />
    </div>
  );
};

export default SAuction;
