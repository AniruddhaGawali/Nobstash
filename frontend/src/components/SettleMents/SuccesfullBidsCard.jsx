import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const BidsCard = ({ a, auctionEnded, userInfo }) => {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const [BidderIdtype, setBIdderidtype] = useState(null);
  const isUsername = async () => {
    try {
      await axiosInstance
        .get(`/bidder/getUsernameornot/${a._id}/${auth.user.id}`)
        .then((res) => {
          setBIdderidtype(res.data.BidderId);
        });
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    isUsername();
  }, []);
  return (
    <div
      key={a?._id}
      className="my-4 flex min-h-[300px] w-full max-w-2xl cursor-pointer flex-col overflow-hidden rounded-lg border bg-white p-4 font-sans shadow-md md:flex-row"
    >
      <div className="flex justify-center">
        <img
          src={a?.imageURL}
          alt=""
          className="h-60 w-60 cursor-pointer rounded-lg border object-fill md:h-auto md:w-60"
        />
      </div>
      <div className="mt-4 flex flex-1 flex-col justify-between md:ml-4 md:mt-0">
        <div className="flex-1">
          {" "}
          <h2 className="cursor-pointer text-lg ">
            <span className="font-bold">{a?.Title}</span> by {a?.HostName}
          </h2>
          <p className="text-gray-600">{a?.description}</p>          
          <div className="mt-5">
            Auction ID: <span className="font-bold"> {a?.AuctionId}</span>
          </div>
          <div className="text-sm md:text-base">
              Auction Type:{" "}
              <span className="font-bold">{a.visibility==="public" ? "Public Auction": (a.visibility==="private" ? "Private Auction": (a.visibility==="restricted" ? "Restricted Public Auction":"Offline Record"))}</span>
            </div>
        </div>
        {a?.Status !== "Closed" && <span className="text-gray-500 text-sm">you can access bid settlements after the auction is closed</span>}
        <button className="mt-4 cursor-pointer rounded-lg border border-black bg-white px-4 py-2 font-bold">
          {a?.Status}
        </button>
      </div>
    </div>
  );
};

export default BidsCard;
