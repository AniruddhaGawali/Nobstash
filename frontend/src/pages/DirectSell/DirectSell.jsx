import React, { useState, useEffect } from "react";
import NotAuthenticated from "@/components/NotAuthenticated";
import Notice from "@/components/ui/Notice";
import { useLocation } from "react-router-dom";
import useAuth from "@/redux/dispatch/useAuth";
import AddProduct from './../../components/DirectSell/AddProduct';
import ManageProduct from "@/components/DirectSell/ManageProduct";
import Inventory from "@/components/DirectSell/Inventory";
import OrdersPage from "@/components/DirectSell/OrdersPage";

const DirectSell = () => {
  const location = useLocation();
  const [activeComponent, setActiveComponent] = useState("AddProduct");
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (location.state && location.state.activeComponent) {
      setActiveComponent(location.state.activeComponent);
    }
  }, [location.state]);

  const renderComponent = () => {
    switch (activeComponent) {
      case "AddProduct":
        return <AddProduct />;
      case "Manage":
        return <ManageProduct />;
      case "Inventory":
        return <Inventory />;
     case "Orders":
        return <OrdersPage />;
      default:
        return <AddProduct />;
    }
  };

  if (!isAuthenticated) {
    return <NotAuthenticated />;
  }

  return (
    <div className="flex min-h-full flex-col md:flex-row">
      <div className="w-full border-r border-primary p-3 pt-4 sm:p-8 md:w-4/6">
        <div className="max-w-4xl">
          <div className="border-b-2 border-black p-2 text-xl font-bold">
            Direct Sell
          </div>
          <div className="mt-5 flex justify-evenly gap-4 border-b-2 border-black pb-3">
            <button
              onClick={() => setActiveComponent("AddProduct")}
              className={`w-full max-w-xs flex-1 rounded-lg border-2 border-black px-4 py-2 text-xs font-bold sm:px-6 sm:py-3 sm:text-sm  md:text-base lg:text-lg ${
                activeComponent === "AddProduct"
                  ? "bg-black text-white"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              Add Product
            </button>
            <button
              onClick={() => setActiveComponent("Manage")}
              className={`w-full max-w-xs flex-1 rounded-lg border-2 border-black px-4 py-2 text-xs font-bold sm:px-6 sm:py-3 sm:text-sm  md:text-base lg:text-lg ${
                activeComponent === "Manage"
                  ? "bg-black text-white"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              Manage
            </button>
            <button
              onClick={() => setActiveComponent("Inventory")}
              className={`w-full max-w-xs flex-1 rounded-lg border-2 border-black px-4 py-2 text-xs font-bold sm:px-6 sm:py-3 sm:text-sm  md:text-base lg:text-lg ${
                activeComponent === "Inventory"
                  ? "bg-black text-white"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              Inventory
            </button>
            <button
              onClick={() => setActiveComponent("Orders")}
              className={`w-full max-w-xs flex-1 rounded-lg border-2 border-black px-4 py-2 text-xs font-bold sm:px-6 sm:py-3sm:text-sm  md:text-base lg:text-lg ${
                activeComponent === "Orders"
                  ? "bg-black text-white"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              Orders
            </button>
          </div>
        </div>
        <div className="mb-6 mt-5">{renderComponent()}</div>
      </div>
      <Notice />
    </div>
    
  );
};

export default DirectSell;