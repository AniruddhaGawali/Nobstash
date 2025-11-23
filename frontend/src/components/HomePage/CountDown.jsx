import getDate from "@/lib/getDate";
import React, { useEffect, useState } from "react";

const CountDown = ({ auction,key}) => {
  const [timeLeft, setTimeLeft] = useState("");
  const startDate = new Date(auction?.StartDate);
  const endDate = new Date(auction?.EndDate);
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const distance = startDate > now ? startDate - now : endDate - now;
      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);
      setTimeLeft(
        `${days > 0 ? `${days}d ` : ""} ${hours > 0 ? `${hours}h ` : ""} ${
          minutes > 0 ? `${minutes}m ` : ""
        } ${seconds}s`,
      );
    }, 1000);
    return () => clearInterval(interval);
  }, [key]);
  return (
    <span className="rounded-t-md text-lg font-bold text-black">
      {new Date() < startDate ? (
        <div className="p-2 text-center">
          <h3 className="text-lg text-gray-500 md:text-xl xl:text-2xl">
            Start in <span className="font-bold">{timeLeft}</span>
          </h3>
        </div>
      ) : new Date() > startDate && new Date() < endDate ? (
        <div className="p-2 text-center">
          <h3 className="text-lg md:text-xl xl:text-2xl">
            End in <span className="font-bold">{timeLeft}</span>
          </h3>
        </div>
      ) : (
        <div className="p-0 text-center text-white">{auction.Status}</div>
      )}
    </span>
  );
};

export default CountDown;
