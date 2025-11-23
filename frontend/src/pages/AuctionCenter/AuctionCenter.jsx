import React, { useState, useEffect } from "react";
import HostAuction from "../../components/AuctionCenter/HostAuction";
import AuctionHistory from "../../components/AuctionCenter/AuctionHistory";
import BiddingHistory from "../../components/AuctionCenter/BiddingHistory";
import NotAuthenticated from "@/components/NotAuthenticated";
import { Button } from "@/components/ui/button";
import Notice from "@/components/ui/Notice";
import { useLocation } from "react-router-dom";
import useAuth from "@/redux/dispatch/useAuth";

const AuctionCenter = () => {
  const location = useLocation();
  const [activeComponent, setActiveComponent] = useState("HostAuction");
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (location.state && location.state.activeComponent) {
      setActiveComponent(location.state.activeComponent);
    }
  }, [location.state]);

  const renderComponent = () => {
    switch (activeComponent) {
      case "HostAuction":
        return <HostAuction />;
      case "AuctionHistory":
        return <AuctionHistory />;
      case "BiddingHistory":
        return <BiddingHistory />;
      default:
        return <HostAuction />;
    }
  };

  if (!isAuthenticated) {
    return <NotAuthenticated />;
  }

  return (
    <div className="flex min-h-full flex-col md:flex-row">
      <div className="w-full p-3 pt-1 sm:p-2 md:w-4/6">
        <div className="max-w-4xl">
          <div className="border-b border-black p-2 mx-3 text-xl font-bold">
            Auction Center
          </div>
          <div className="mt-2 w-full flex justify-between gap-2 border-b border-gray-300 px-3 pb-2">
            <button
              onClick={() => setActiveComponent("HostAuction")}
              className={`rounded-lg truncate justify-center flex w-full border border-black py-4 text-xs font-semibold px-3  sm:text-sm  md:text-base lg:text-lg ${
                activeComponent === "HostAuction"
                  ? "bg-black text-white"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              Host Auction
            </button>
            <button
              onClick={() => setActiveComponent("AuctionHistory")}
              className={`rounded-lg truncate justify-center flex w-full border border-black py-4 text-xs font-semibold px-3 sm:text-sm  md:text-base lg:text-lg ${
                activeComponent === "AuctionHistory"
                  ? "bg-black text-white"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              Auction History
            </button>
            <button
              onClick={() => setActiveComponent("BiddingHistory")}
              className={`rounded-lg truncate flex justify-center w-full border border-black text-xs py-4  font-semibold px-3 sm:text-sm  md:text-base lg:text-lg ${
                activeComponent === "BiddingHistory"
                  ? "bg-black text-white"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              Bidding History
            </button>
          </div>
        </div>
        <div className="mb-6 mt-5">{renderComponent()}</div>
      </div>

      <Notice />
    </div>
  );
};

export default AuctionCenter;
