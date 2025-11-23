import React, { useEffect, useState } from "react";
import painting from "../../assets/painting.jpg";
import DataRow from "./DataRow";
import clipText from "@/lib/getClipText";
import { Link, useNavigate, useParams } from "react-router-dom";
import Carousel from "@/components/ui/carousel";
const AuctionCard = ({ auction, status, BidInfo }) => {
  const navigate = useNavigate();
  const [totalAllotedQuantity, settotalAllotedQuantity] = useState(0);
  const [totalBidPrice, settotalBidPrice] = useState(0);
  const [totalBidValue, settotalBidvalue] = useState(0);
  const [totalPayout, settotalPayout] = useState(0);
  const calculateTotalAllotedQuantity = (bidInfo) => {
    let totalQuantity = 0;
    for (const bids of bidInfo) {
      totalQuantity += bids.AllotedQuantity;
    }
    return totalQuantity;
  };
  const calculateTotalPayout = (bidInfo) => {
    let totalvalue = 0;
    for (const bids of bidInfo) {
      totalvalue += ((bids.bidAmount * bids.AllotedQuantity)-((bids.bidAmount * bids.AllotedQuantity)*(auction?.commission)/100));
    }
    return totalvalue;
  };
  const calculateTotalBidPrice = (bidInfo) => {
    let totalprice = 0;
    for (const bids of bidInfo) {
      totalprice += bids.bidAmount;
    }
    return totalprice;
  };
  const calculateTotalBidValue = (bidInfo) => {
    let totalvalue = 0;
    for (const bids of bidInfo) {
      totalvalue += bids.bidAmount * bids.AllotedQuantity;
    }
    return totalvalue;
  };
  useEffect(() => {
    settotalAllotedQuantity(calculateTotalAllotedQuantity(BidInfo));
    settotalBidPrice(calculateTotalBidPrice(BidInfo));
    settotalBidvalue(calculateTotalBidValue(BidInfo));
    settotalPayout(calculateTotalPayout(BidInfo));
  }, [BidInfo]);
  return (
    <div className="rounded-lg pt-4 md:p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="items-top flex flex-row gap-4 md:flex-row">
          <div className="flex w-2/12 items-center" >
            <Carousel images={auction.imageURL} />
          </div>
          <div>
            <div className="break-words text-lg font-bold md:text-xl">
              {auction.Title}
            </div>
            <div className="break-words text-xs text-gray-500 md:text-sm">
                {auction.description}
            </div>
          </div>
        </div>
        
      </div>
      <div>
          <button className="hidden rounded border border-black mb-4 px-4 py-2 font-semibold text-black md:flex">
            {auction?.Status}
          </button>
      </div>
      <div className="mb-6">
        <p>
          Closed :{" "}
          <span className="font-bold">
            {new Date(auction?.EndDate).toDateString()} ,{" "}
            {new Date(auction?.EndDate).toLocaleTimeString()}
          </span>
        </p>
        <p>
          Auction ID: <span className="font-bold">{auction?.AuctionId}</span>
        </p>
        <p className="">
            Auction Type:<strong> {auction?.visibility==="public" ? "Public Auction": (auction?.visibility==="private" ? "Private Auction": (auction?.visibility==="restricted" ? "Restricted Public Auction":"Offline Record"))}</strong>
        </p>
        {(auction?.visibility === "public" || auction?.visibility === "private" || auction?.visibility === "restricted") && (auction?.Status=== "Closed") &&(
        <p>
          Commission Rate:{" "}
          <span className="font-bold">{auction?.commission}%</span>
        </p>)}
      </div>
      {(auction?.visibility === "public" || auction?.visibility === "private" || auction?.visibility === "restricted") &&(
      <div className="mb-2 text-sm text-gray-500">
        After closing of auction, you can change the shipment status by clicking
        on status of each successful bid. You cannot update the status, once you
        change the status to "Delivered", please update the status of the order
        accordingly. Click on Bidder ID to get Delivery Address, for any quries
        contact us.
      </div>)}
      <div className="w-full overflow-x-auto">
        <table className="w-full bg-white">
          <thead className="border-y border-gray-300 font-semibold">
            <tr className="w-full items-center justify-center text-center">
              <th className="w-40 px-4 py-2">Bid Number</th>
              <th className="flex flex-col px-4 py-2">
                Allotted Quantity
                <div className="text-sm font-thin">
                  [Total: {totalAllotedQuantity}]
                </div>
              </th>

              
              <th className=" px-4 py-2">
                Bid Price
                
              </th>
              {((auction?.visibility === "public" || auction?.visibility === "private" || auction?.visibility === "restricted") && (auction?.visibility !== "offline") ) ? (
              <th className="w-32 px-4 py-2">Status</th>) : ("")}
              <th className="w-40 px-4 py-2">Bidder Details</th>
              <th className=" px-2 py-2 text-center">
                Bid Value
                <div className="text-sm font-thin ">
                  [Total: Rs.{totalBidValue}/-]
                </div>
              </th>
              {(auction?.visibility === "public" || auction?.visibility === "private" || auction?.visibility === "restricted") && (
              <th className="px-2 py-2 text-center">
                Payout after Commissions
                <div className="text-sm font-thin">
                  [Total: Rs.{totalPayout}/-]
                </div>
              </th>)}
            </tr>
          </thead>
          <tbody className="font-[500]">
            {BidInfo?.length > 0 ? (
              <>
                {BidInfo.map((b) => (
                  <DataRow b={b} />
                ))}
              </>
            ) : (
              <span className="">No Winning Bids</span>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuctionCard;
