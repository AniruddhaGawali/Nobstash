import React, { useEffect, useState } from "react";
import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
import { useNavigate } from "react-router-dom";
import Carousel from "@/components/ui/carousel";
import { fetchOrdersBySellerId } from "@/api/directSellApi";

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const { auth } = useAuth();
  const sellerId = auth.user.id;
  const navigate = useNavigate();

  const handleCardClick = (order) => {
    if (order?.status !== "Pending") {
      navigate(`/direct-sell/manageinventory/${order?._id}`);
    }
  };

  const clipTitle = (title, limit) => {
    if (title.length > limit) {
      return `${title.substring(0, limit)}...`;
    }
    return title;
  };

  const getOrdersBySellerId = async () => {
    try {
      const response = await fetchOrdersBySellerId(auth.user.id);
      console.log("Orders Page:",response)
      const sortedOrders = response.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(sortedOrders); 
      console.log("Orders:",sortedOrders)     
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getOrdersBySellerId();
  }, []);

  const renderButton = (status, orderId) => {
    let buttonText = "";
    let buttonStyle = "bg-black text-white text-sm md:text-base lg:text-lg";
    let isDisabled = true;
    let onClickHandler = () => {};

    switch (status) {
      case "Pending":
        buttonText = "Approval Pending";
        buttonStyle = "bg-white text-black border-black";
        break;
      case "Unlist":
        buttonText = "Unlisted";
        buttonStyle = "bg-black text-white";
        isDisabled = false;
        onClickHandler = () => navigate(`/direct-sell/manageinventory/${orderId}`);
        break;
      case "Listed":
        buttonText = "Listed";
        break;
      case "Rejected":
        buttonText = "Rejected";
        break;
      case "Revoked":
        buttonText = "Revoked";
        break;
      default:
        buttonText = "Unknown";
    }

    return (
      <button
        className={`w-6/12 rounded-lg border-2 p-2 md:w-full md:p-2 lg:w-full lg:p-2 ${buttonStyle}`}
        style={{ cursor: isDisabled ? "not-allowed" : "pointer" }}
        disabled={isDisabled}
        onClick={onClickHandler}
      >
        {buttonText}
      </button>
    );
  };

  return (
    <div className="">
      {orders?.length !== 0 ? (
        <>
          {orders.map((order) => (
            <div className="mb-4 rounded-t-md border-2 border-gray-200 p-2 py-2 " key={order?._id}>
              <div className="mb-4 font-bold border-b-2 border-black px-1 py-1 w-fit text-lg">Order ID: {" "}
                {order?.orderID}</div>
              <div
                className={`flex w-full flex-col md:flex-row`}
              >
                
                {/* Image and content div */}
                <div className="flex flex-col md:w-2/3 lg:w-3/4">
                  <div className="flex flex-row">
                    {/* Left */}
                    <div className="flex w-5/12 items-center">
                      <Carousel images={order?.product?.imageURL} />
                    </div>
                    {/* Right */}
                    <div
                      className={`ml-6 flex w-8/12 flex-col ${
                        order.status === "Pending" 
                          ? "cursor-default"
                          : "cursor-pointer"
                      }`}
                      onClick={() => handleCardClick(order)}
                    >
                      <div className="text-lg font-bold  md:text-lg">
                        Product Id: {order?.product?.productId}
                      </div>
                      <div className="text-xs font-bold text-[#454545] md:text-sm">
                        {clipTitle(order?.product?.productService, 18)}
                      </div>
                      <div className="text-lg font-bold md:text-xl">
                        {clipTitle(order?.product?.brand, 30)}
                      </div>
                      <div className="mt-3 text-base md:text-lg">
                        Category:{" "}
                        <span className="font-bold">{order?.product?.category}</span>
                      </div>
                      <div className="text-base md:text-lg mt-2 font-bold">
                        M.R.P:{" "}
                        <span>Rs.{order?.product?.mrp}/-</span>
                      </div>
                      <div className="flex items-center text-base md:text-lg mt-2">
                        <div className="w-fit">Model: </div>
                        <div className="ml-2 px-2 border-gray-200 border-2 bg-gray-100 text-gray-500 rounded-md w-9/12">{order?.product?.modelNumber}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div
                  className={`mt-6 flex flex-row justify-evenly gap-4 md:ml-4 md:mt-0 md:w-1/4 md:flex-col md:justify-start ${
                    order.status === "Pending" 
                      ? "cursor-default"
                      : "cursor-pointer"
                  }`}
                  onClick={() => handleCardClick(order)}
                >
                  {renderButton(order.status, order._id)}
                  {["Pending", "Approved", "Shipped", "Delivered", "Cancelled"].includes(order.status) && (
                    <button
                      className="w-6/12 rounded-lg border-2 bg-white p-2 text-sm text-black md:w-full md:p-2 md:text-base lg:w-full lg:p-2 lg:text-lg"
                      onClick={() => navigate(`/direct-sell/manageinventory/${order._id}`)}
                    >
                      View
                    </button>
                  )}
                </div>
              </div>

              {(order.status === "Canelled" ) && (
                <div className="-mt-2 flex items-center rounded-b-md border-x-2 border-b-2 border-gray-200 p-2 py-4 shadow-md">
                  <div>Reason:</div>
                  <input
                    type="text"
                    className="ml-4 w-full rounded-md border-gray-600 bg-gray-200 p-1 px-2 text-sm font-medium text-gray-500"
                    value={order.remarks}
                    disabled
                  />
                </div>
              )}
            </div>
          ))}
        </>
      ) : (
        <div>No orders here</div>
      )}
    </div>
  );
};

export default OrdersPage;