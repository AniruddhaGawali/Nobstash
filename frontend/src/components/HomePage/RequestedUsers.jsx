import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const RequestedUsers = () => {
  const { auth } = useAuth();
  const userId = auth.user.id;
  const { id } = useParams();
  const [auction, setAuction] = useState(null);
  const [ruser, setRuser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isallowedUsers, setisallowedUsers] = useState(false);
  const navigate = useNavigate();
  const getAuctionDetails = async () => {
    try {
      const res = await axiosInstance.get(`/auctions/${id}`);
      setAuction(res.data);
      setisallowedUsers(res.data.allowedUsers.includes(auth.user.id));
      if (auth.user.id === res.data.HostId || auth.user.isAdmin === true) {
        setisallowedUsers(true);
      }
      setLoading(false);
    } catch (error) {
      console.error(error);
      toast.error("Error in getting auction details");
      setLoading(false);
    }
  };
  useEffect(() => {
    if (auction) {
      if (isallowedUsers || auction.visibility === "public") {
        navigate(`/home-bidding/${id}`);
      }
    }
  }, [auction]);
  useEffect(() => {
    getAuctionDetails();
  }, []);

  useEffect(() => {
    if (auction) {
      const foundUser = auction.requestedUsers.find(
        (user) => user.userId === userId,
      );
      setRuser(foundUser);
    }
  }, [auction, userId]);

  const sendRequest = async () => {
    try {
      await axiosInstance.post(`/auctions/sendRequest/${auction._id}`);
      toast.success("Request sent successfully");
      // Update the state directly to avoid extra API call
      setAuction((prevAuction) => ({
        ...prevAuction,
        requestedUsers: [
          ...prevAuction.requestedUsers,
          { userId, status: "requested" },
        ],
      }));
    } catch (error) {
      console.log(error);
      toast.error("Failed to send request");
    }
  };

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="flex w-full max-w-md flex-col items-center justify-between rounded-lg border bg-white px-4 py-4 shadow-lg sm:w-[75%] md:w-[50%] lg:w-[40%]">
        <div className="flex w-full justify-between border-b-[1.2px] border-gray-300 py-2">
          <p className="text-sm font-medium text-gray-900 sm:text-base md:text-lg lg:text-xl">
            Auction ID: {auction?.AuctionId}
          </p>
          <p className="text-sm text-gray-500 sm:text-base md:text-lg lg:text-xl">
            by @{auction?.HostName}
          </p>
        </div>
        <div className="flex w-full items-center justify-between gap-2 py-3">
          <div className="flex items-center gap-2">
            <img
              src={auth.user.profileImage}
              alt="Profile"
              className="h-8 w-8 rounded-full sm:h-10 sm:w-10"
            />
            <p className="text-sm font-medium text-gray-900 sm:text-base md:text-lg lg:text-xl">
              @{auth.user.userName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              className={`rounded-lg px-3 py-1 text-xs font-medium sm:px-4 sm:py-2 sm:text-sm ${!ruser ? "bg-black text-gray-200" : "bg-gray-200 text-gray-700"}`}
              onClick={() => {
                if (!ruser) {
                  sendRequest();
                }
              }}
              disabled={!!ruser} // Disable button if request has been sent
            >
              {!ruser ? "Request to view" : `${ruser.status}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestedUsers;
