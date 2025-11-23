import React, { useEffect, useState } from "react";
import useAuth from "@/redux/dispatch/useAuth";
import axiosInstance from "@/api/axios";
import { useNavigate, Link } from "react-router-dom";
import BiddingHistorycard from "./BiddingHistorycard";

const BiddingHistory = () => {
  const { auth } = useAuth();
  const [auctions, setAuctions] = useState([]);
  const [userInfo, setUserInfo] = useState(null);
  const navigate = useNavigate();

  const getBidInfo = async () => {
    try {
      const res = await axiosInstance.get(
        `/bids/getAuctionofBidder/${auth.user.id}`,
      );
      setAuctions(res.data);
    } catch (error) {
      alert("Error in getting BidInfo");
    }
  };

  const getUserInfo = async () => {
    try {
      const res = await axiosInstance.get(`/user/getUser/${auth.user.id}`);
      setUserInfo(res.data);
      //console.log(res.data);
    } catch (error) {}
  };

  const isAuctionLive = (StartDate, StartTime, EndDate, EndTime) => {
    const now = new Date();
    const startDate = new Date(StartDate);
    const endDate = new Date(EndDate);

    if (now > endDate) {
      return "Closed";
    } else if (now >= startDate && now <= endDate) {
      return "Live";
    } else {
      return "Not Started";
    }
  };

  useEffect(() => {
    getBidInfo();
    getUserInfo();
  }, []);

  return (
    <div className="justify-center">
      {auctions.length !== 0 ? (
        auctions.map((a) => {
          const status = isAuctionLive(
            a.StartDate,
            a.StartTime,
            a.EndDate,
            a.EndTime,
          );
          return ( <div className="justify-center"><BiddingHistorycard a={a} status={status} userInfo={userInfo} /></div>
          );
        })
      ) : (
        <>No bids placed</>
      )}
    </div>
  );
};

export default BiddingHistory;
