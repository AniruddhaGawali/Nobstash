import React, { useState, useEffect } from "react";

import NotAuthenticated from "@/components/NotAuthenticated";

import { useLocation } from "react-router-dom";
import useAuth from "@/redux/dispatch/useAuth";
import Create from "./Create";
import Manage from "./Manage";
import Insights from "./Insights";

const AffiliationCenter = () => {
  const location = useLocation();
  const [activeComponent, setActiveComponent] = useState("Create");
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (location.state && location.state.activeComponent) {
      setActiveComponent(location.state.activeComponent);
    }
  }, [location.state]);

  const renderComponent = () => {
    switch (activeComponent) {
      case "Create":
        return <Create />;
      case "Manage":
        return <Manage />;
      case "Insights":
        return <Insights />;
      default:
        return <Create />;
    }
  };

  if (!isAuthenticated) {
    return <NotAuthenticated />;
  }

  return (
    <div className="flex min-h-full flex-col md:flex-row">
      <div className="w-full border-primary p-3 pt-10 sm:p-8">
        <div className="">
          <div className="border-b-2 border-black p-2 text-xl font-bold">
            Affiliation Center
          </div>
          <div className="mt-5 flex justify-evenly gap-4 border-b-2 border-black pb-3 md:justify-start md:gap-10">
            <button
              onClick={() => setActiveComponent("Create")}
              className={`rounded-lg border-2 border-black px-2 py-2 text-xs font-bold sm:px-6 sm:py-3 sm:text-lg ${
                activeComponent === "Create"
                  ? "bg-black text-white"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              Create
            </button>
            <button
              onClick={() => setActiveComponent("Manage")}
              className={`rounded-lg border-2 border-black px-2 py-2 text-xs font-bold sm:px-6 sm:py-3 sm:text-lg ${
                activeComponent === "Manage"
                  ? "bg-black text-white"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              Manage
            </button>
            <button
              onClick={() => setActiveComponent("Insights")}
              className={`rounded-lg border-2 border-black px-2 py-2 text-xs font-bold sm:px-6 sm:py-3 sm:text-lg ${
                activeComponent === "Insights"
                  ? "bg-black text-white"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              Insights
            </button>
          </div>
        </div>
        <div className="mb-6 mt-5">{renderComponent()}</div>
      </div>
    </div>
  );
};

export default AffiliationCenter;
