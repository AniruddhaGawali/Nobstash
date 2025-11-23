import useAuth from "@/redux/dispatch/useAuth";
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Settlements from "@/components/AuctionCenter/Settlements";
import SuccessFullBids from "./SuccessFullBids";
import LiveChatAuctionHistory from "@/components/AuctionCenter/LiveChatAuctionHistory";
import PrivateChatCard from "@/components/SettleMents/PrivateChatCard";
import SNobChat from "./SNobChat";
import SBr from "./SBr";
import NotAuthenticated from "@/components/NotAuthenticated";

const COMPONENTS = {
  SAuction: Settlements,
  SBid: SuccessFullBids,
  SLiveNobChat: LiveChatAuctionHistory,
  SNobChat: PrivateChatCard,
  Registrations: SBr,
};

const SettleMents = () => {
  const location = useLocation();
  const [activeComponent, setActiveComponent] = useState("SAuction");
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (location.state?.activeComponent) {
      setActiveComponent(location.state.activeComponent);
    }
  }, [location.state]);

  const renderComponent = () => {
    const Component = COMPONENTS[activeComponent] || Settlements;
    return <Component />;
  };

  if (!isAuthenticated) {
    return <NotAuthenticated />;
  }

  return (
    <div className="mx-4">
      <div className="">
        <div className="max-w-6/12 mt-2 border-b border-black p-2 text-xl font-bold">
          Settlements
        </div>
        <div className="mt-5 flex flex-row flex-wrap justify-start gap-4 border-b border-gray-300 pb-3">
          {Object.keys(COMPONENTS).map((key) => (
            <button
              key={key}
              onClick={() => setActiveComponent(key)}
              className={`rounded-lg border border-black p-3 font-bold sm:p-4 md:p-5 lg:p-5 ${
                activeComponent === key
                  ? "bg-black text-white"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              {key.replace(/^S/, "").replace(/([A-Z])/g, " $1")}
            </button>
          ))}
        </div>
      </div>
      <div className="mb-6 mt-5">{renderComponent()}</div>
    </div>
  );
};

export default SettleMents;
