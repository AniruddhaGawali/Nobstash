import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const DataRow = ({ b }) => {
  const [showOptions, setShowOptions] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(b.DeliveryStatus);
  const [showAddress, setShowAddress] = useState(false);
  const status = ["Order Placed", "Shipped", "Delivered"];
  const [isMounted, setIsMounted] = useState(false);
  const [auctionCommission, setCommission] = useState();
  const [auctionStatus, setStatus] = useState();
  const [auctionType, setType] = useState();

  const updateBid = async () => {
    try {
      await axiosInstance.post(`/bids/updateBid/${b._id}`, {
        status: selectedStatus,
      });
      toast.success("Bid status updated successfully");
    } catch (error) {
      alert("Error in updating Bid");
    }
  };

  const getAuctionCommision = async () => {
    try {
      const res = await axiosInstance.get(`/auctions/${b.auctionID}`);
      setCommission(res.data.commission);
    } catch (error) {
      console.error(error);
      // alert("Error in getting auction details");
    }
  };

  const getAuctionStatus = async () => {
    try {
      const res = await axiosInstance.get(`/auctions/${b.auctionID}`);
      setStatus(res.data.Status);
    } catch (error) {
      console.error(error);
      // alert("Error in getting auction details");
    }
  };
  const getAuctionType = async () => {
    try {
      const res = await axiosInstance.get(`/auctions/${b.auctionID}`);
      setType(res.data.visibility);
    } catch (error) {
      console.error(error);
      // alert("Error in getting auction details");
    }
  };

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

  const filteredStatus = status.filter(
    (s) => s.toLowerCase() !== selectedStatus.toLowerCase(),
  );

  useEffect(() => {
    setIsMounted(true);
    getAuctionCommision();
    getAuctionStatus();
    getAuctionType();
  }, []);

  useEffect(() => {
    if (isMounted) {
      updateBid();
    }
  }, [selectedStatus]);
  return (
    <tr className="items-center justify-center text-sm font-medium">
      <td className="items-center justify-center px-4 py-2 text-center">
        <div className="flex flex-col">
          {b?.BidId}
          {(auctionType === "public" || auctionType === "private" || auctionType === "restricted") && (
          <span className="items-center justify-center text-xs font-thin">
            {convertToIST(b.createdAt)}
          </span>)}
        </div>
      </td>
      <td className="px-2 py-2 text-center">{b.AllotedQuantity}</td>
      <td className="items-center justify-center px-2 py-2 text-center">
        Rs.{b.bidAmount}/-
      </td>
      {(auctionType === "public" || auctionType === "private" || auctionType === "restricted") && (auctionType !== "offline")&& (
      <td className="px-2 py-2 text-center">
        {auctionStatus === "Closed" ? (
          b.DeliveryStatus === "Delivered" ? (
            <div className="rounded-lg border border-black p-2">
              <div className="flex cursor-pointer justify-center gap-2 rounded-lg">
                {selectedStatus}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-black p-2">
              <div
                className="flex cursor-pointer justify-center gap-2 rounded-lg"
                onClick={() => setShowOptions(!showOptions)}
              >
                {selectedStatus} +
              </div>
              {showOptions && (
                <div className="mt-2 flex flex-col justify-center gap-1 border-t border-black py-2">
                  {filteredStatus.map((s) => (
                    <div
                      className="cursor-pointer font-medium"
                      key={s}
                      onClick={() => {
                        setSelectedStatus(s);
                        setShowOptions(!showOptions);
                      }}
                    >
                      {s}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        ) : (
          ""
        )}
      </td>)}
      {(auctionType === "offline")&& ("")}
      <td className="justify-between py-2  text-sm">
        <div className="justify-between rounded-lg border border-black p-2">
          <div
            className="flex cursor-pointer justify-center rounded-lg"
            onClick={() => setShowAddress(!showAddress)}
          >
            <p>{b.BidderId === "random" ? b.BidderRegistrationId : b.userName} +</p>
          </div>
          {showAddress && (
            <div className="mt-2 justify-start border-t border-black bg-white p-2">
              <div>RegID: {b.BidderRegistrationId} </div>
              <strong>Delivery Address</strong>
              <div>{b.Address}, {b.State}, {b.Pincode}</div>
              <div>username:{b.userName}</div>
              <div>Mobile_No:{b.MobileNo}</div>
              <div>Email:{b.Email}</div>
            </div>
          )}
        </div>
      </td>
      <td className="px-4 py-2 text-center">
        Rs.{b.bidAmount * b.AllotedQuantity}/-
      </td>
      {(auctionType === "public" || auctionType === "private" || auctionType === "restricted") && (
      <td className="flex flex-col justify-center px-4 py-10 text-center">
        <p>
          Rs.
          {b.bidAmount * b.AllotedQuantity -
            (auctionCommission * b.bidAmount * b.AllotedQuantity) / 100}
          /-
        </p>

        <p className="text-xs text-gray-600">[{b.BidsPayoutStatus}]</p>
      </td>)}
    </tr>
  );
};

export default DataRow;
