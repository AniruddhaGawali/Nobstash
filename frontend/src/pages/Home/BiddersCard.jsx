import { useNavigate } from "react-router-dom";
import clipText from "@/lib/getClipText";
import { RiAuctionFill, RiAuctionLine, RiCloseFill } from "react-icons/ri";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { IoClose } from "react-icons/io5";
import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";


const BiddersCard = ({ b, uid, aid }) => {
  const navigate = useNavigate();
  const [auctionQty, setAuctionQty] = useState(0); 

  const getAuctionDetails = async () => {
    try {
      const res = await axiosInstance.get(`/auctions/${aid}`);
      setAuctionQty(res.data.Quantity);
    } catch (error) {
      console.log(error);
      // alert("Error in getting auction details");
    }
  };

  useEffect(() => {
    getAuctionDetails();
  }, []);
  

  function timeAgo(createdAt) {
    var createdDate = new Date(createdAt);
    var currentDate = new Date();
    var difference = currentDate.getTime() - createdDate.getTime();
    var seconds = Math.floor(difference / 1000);
    var minutes = Math.floor(seconds / 60);
    var hours = Math.floor(minutes / 60);
    var days = Math.floor(hours / 24);
    var weeks = Math.floor(days / 7);
    var months = Math.floor(days / 30);
    var years = Math.floor(days / 365);
    if (years > 0) {
      return `${years} year${years > 1 ? "s" : ""} ago`;
    } else if (months > 0) {
      return `${months} month${months > 1 ? "s" : ""} ago`;
    } else if (weeks > 0) {
      return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
    } else if (days > 0) {
      return `${days} day${days > 1 ? "s" : ""} ago`;
    } else if (hours > 0) {
      return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    } else if (minutes > 0) {
      return `${minutes} min${minutes > 1 ? "s" : ""} ago`;
    } else {
      return `${seconds} sec${seconds > 1 ? "s" : ""} ago`;
    }
  }
  const t = timeAgo(b.createdAt);
  return (
    <div
      className={`mt-0.5  flex flex-row items-center text-gray justify-between px-1  ${b.Status === "successful" ? "rounded-sm text-black" : ""} ${b.Status === "unsuccessful" ? "rounded-sm  text-black" : ""} ${b.Status === "Partially successful" ? "rounded-sm text-black" : ""} ${uid === b.userID._id ? "rounded-sm bg-gray-200  text-gray-800" : ""} `}
    >
      <div className="flex w-20 flex-col items-start pb-1 pl-0.5 pt-0.5">
        {b?.BidderId === "random" ? (
          <div className={` ${b.Status !== "unsuccessful" ? "font-bold" : "font-medium"}`}>{b?.BidderRegistrationId}  </div>
        ) : (
          <div
            className={`cursor-pointer ${b.Status !== "unsuccessful" ? "font-bold" : "font-medium"}`}
            onClick={() => {
              navigate(`/profile/${b.userName}`);
            }}
          >
            
            {auctionQty !== 1 ? (b.userName.length > 8 ? `${b.userName.substring(0, 8)}...` : b.userName):(b.userName.length > 15 ? `${b.userName.substring(0, 15)}...` : b.userName)}
          </div>
        )}

        <div className="text-[0.7rem]">{b?.auctionType !== "offline" && t}</div>
      </div>
      {auctionQty !==1 && (
      <div className="flex flex-col items-center text-center">
        <div className={` ${b.Status !== "unsuccessful" ? "font-bold" : "font-medium"}`}>{b.Quantity} </div>
        <div className="text-[0.7rem]">Quantity </div>
      </div>)}
      <div>{b.Status === "successful" ? <RiAuctionFill className="text-lg" /> : ""}{b.Status === "Partially successful" ? <RiAuctionLine className="text-lg" /> : ""}{b.Status === "canceled" ? <RiCloseFill className="text-lg " /> : ""}</div>
      <div className="flex flex-col items-center pr-0.5">
        <div className={` ${b.Status !== "unsuccessful" ? "font-bold" : "font-medium"}`}>Rs. {b.bidAmount}/-</div>
        <div className="text-[0.6rem]">{uid === b.userID._id ? b.BidId : ""}</div>
      </div>
      {b?.auctionType === "offline" && (
      <div className="flex flex-col items-center text-center">
        <Button
          className="-mr-1 m-2"
          size="icon"
        >
          <IoClose size={24} />
        </Button>
      </div>)}
    </div>
  );
};

export default BiddersCard;
