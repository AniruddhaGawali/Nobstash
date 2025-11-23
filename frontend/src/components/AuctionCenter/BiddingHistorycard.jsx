import axiosInstance from "@/api/axios";
import clipText from "@/lib/getClipText";
import useAuth from "@/redux/dispatch/useAuth";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const BiddingHistorycard = ({ a, status, userInfo }) => {
  const navigate = useNavigate();
  const [BidderIdtype, setBIdderidtype] = useState(null);
  const { auth } = useAuth();
  const isUsername = async () => {
    try {
      await axiosInstance
        .get(`/bidder/getUsernameornot/${a._id}/${auth.user.id}`)
        .then((res) => {
          setBIdderidtype(res.data);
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
      className="mb-3  flex min-h-[200px]  justify-between cursor-pointer flex-col  overflow-hidden rounded-lg border border-gray-200 bg-white py-2 font-sans shadow-md "
      onClick={() => navigate(`/center/bids/${a._id}`)}
    >
      <div
        key={a._id}
        className="flex w-full flex-row items-top justify-center gap-2 overflow-hidden rounded-lg bg-white p-2 font-sans md:my-4  md:px-4"
      >
        <img
          src={a.imageURL}
          alt=""
          className="h-36 w-36 cursor-pointer rounded-lg border object-fill md:h-40 md:w-40"
        />
        <div className="flex flex-1 flex-col justify-between items-top md:ml-8 md:mt-0">
          <div className="flex">
            <div className="flex-1">
              <h2 className="text-lg md:text-xl">
                <span className="break-words font-bold">{a.Title}</span> by{" "}
                <span>{a.HostName}</span>
              </h2>
              <p className="break-words text-xs text-gray-500 md:text-sm">
                {clipText(a.description, 30)}
              </p>
              <div className="mt-5 text-sm md:text-base">
                <p>
                  Auction ID: <span className="font-bold">{a.AuctionId}</span>
                </p>
              </div>
              <div className="text-sm md:text-base">
                Auction Type:{" "}
                <span className="font-bold">{a.visibility==="public" ? "Public Auction": (a.visibility==="private" ? "Private Auction": (a.visibility==="restricted" ? "Restricted Public Auction":"Offline Record"))}</span>
              </div>
              <div className="mt-2 text-sm md:text-base">
                {BidderIdtype?.BidderId === "random" ? (
                  <p>
                    <div>
                      Bidder Registration ID:{" "}
                      <span className="font-bold ">
                        {BidderIdtype?.BidderRegistrationId}
                      </span>{" "}
                    </div>
                    <div>
                      Bidder Profile Visibility:{" "}
                      <span className="font-bold">
                        Anonymous
                      </span>{" "}
                    </div>
                  </p>
                ) : (
                  <p>
                    <div>
                      Bidder Registration ID:{" "}
                      <span className="font-bold ">
                        {BidderIdtype?.BidderRegistrationId}
                      </span>{" "}
                    </div>
                    <div>
                      Profile Visibility:{" "}
                      <span className="font-bold">
                        Public
                      </span>{" "}
                    </div>
                  </p>
                )}
              </div>
            </div>
            <div className="hidden flex-col justify-start md:flex">
              <button className="w-full rounded-lg border border-gray-200 bg-black px-10  py-2 text-sm  text-white md:text-base lg:text-lg">
                {a.Status}
              </button>

              <button
                className="mt-4 w-full rounded-lg border border-gray-200 bg-white px-10 py-2 text-sm  text-black md:text-base lg:text-lg"
                onClick={() => navigate(`/center/bids/${a._id}`)}
              >
                View
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex w-full flex-1 gap-4 px-2 md:hidden">
        <button className="w-[50%] rounded-lg border-2 border-gray-200 bg-black px-4 py-2 font-bold text-white">
          {a.Status}
        </button>

        <button
          className="w-[50%] rounded-lg border-2 border-gray-200 bg-white px-4 py-2 font-bold text-black"
          onClick={() => navigate(`/center/bids/${a._id}`)}
        >
          View
        </button>
      </div>
      {(a.Status === "Hold" ||
        a.Status === "Revoked" ||
        a.Status === "Rejected") && (
          <div className="mt-2 flex w-full  border-t border-gray-300 py-2 p-1 md:mt-0">
          <div className="w-full text-start font-medium text-gray px-2 ">Remarks
        <div >
          <div className="w-full text-wrap rounded bg-gray-100  text-black text-md font-medium px-2 py-2">
            {a.Remarks}
          </div>
        </div></div></div>
      )}
    </div>
  );
};

export default BiddingHistorycard;
