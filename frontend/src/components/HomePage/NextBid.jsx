import React, { useEffect, useState } from "react";

const NextBid = ({ time, topBidders, price, qty, rprice }) => {
  const [remainingTime, setremainingTime] = useState(time);
  const [nextBid, setNextBid] = useState(price);
  // console.log(price);
  function getRelevantBid(highestBids, auctionQty) {
    if (highestBids.length === 0) {
      return rprice;
    }
    let totalQuantity = 0;
    for (let i = 0; i < auctionQty; i++) {
      totalQuantity += highestBids[i]?.Quantity;
      if (totalQuantity >= auctionQty) {
        return highestBids[i]?.bidAmount;
      }
    }
    return highestBids[highestBids.length - 1]?.bidAmount;
  }
  const calculateNextBid2 = (topBidders, qty, price) => {
    return getRelevantBid(topBidders, qty);
  };
  const calculateNextBid = (topBidders, qty, price) => {
    const t = getRelevantBid(topBidders, qty);
    return Math.floor(t + (t * 10) / 100);
  };
  function getRemainingTime(time) {
    const currentTimeUTC = new Date();
    const targetDate = new Date(time);
    // const istOffset = 5.5 * 60 * 60 * 1000;
    const currentDate = new Date(currentTimeUTC.getTime());
    const remtime = targetDate.getTime() - currentDate.getTime();
    return remtime;
  }
  useEffect(() => {
    const timerId = setInterval(() => {
      const currentTimeRemaining = getRemainingTime(time);
      setremainingTime(currentTimeRemaining);

      if (currentTimeRemaining < 1 * 60 * 60 * 1000) {
        setNextBid(calculateNextBid(topBidders, qty, price));
      } else {
        setNextBid(calculateNextBid2(topBidders, qty, price));
      }
    }, 1000);

    // Cleanup interval on component unmount
    return () => clearInterval(timerId);
  }, [time, topBidders]);
  return (
    <div className="mt-4 w-fit  border px-3 py-1 rounded-lg  text-gray-900 font-normal text-sm">
      Next Bid should be greater than{" "}
      <span className="font-black text-lg  ml-1"> Rs.{nextBid}/-</span>
    </div>
  );
};

export default NextBid;
