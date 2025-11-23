import React, { useEffect, useState } from "react";
import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
import { useNavigate } from "react-router-dom";
import Carousel from "@/components/ui/carousel";
import { fetchAllProducts, fetchProductsByHostId, fetchProductById } from "@/api/directSellApi";

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const { auth } = useAuth();
  const hostId = auth.user.id;
  const navigate = useNavigate();

  const handleCardClick = (product) => {
    if (product.status !== "Pending" && product.status !== "Rejected") {
      navigate(`/direct-sell/manageinventory/${product._id}`);
    }
  };

  const clipTitle = (title, limit) => {
    if (title.length > limit) {
      return `${title.substring(0, limit)}...`;
    }
    return title;
  };

  const getProductsByHostId = async () => {
    try {
      const response = await fetchProductsByHostId(hostId);
      const filteredProducts = response.filter(product => 
        product.status === "Unlist" || product.status === "Listed"
      );
      const sortedProducts = filteredProducts.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      );
      setProducts(sortedProducts);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getProductsByHostId();
  }, []);

  const renderButton = (status, productId) => {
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
        onClickHandler = () => navigate(`/direct-sell/manageinventory/${productId}`);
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
      {products.length !== 0 ? (
        <>
          {products.map((p) => (
            <div className="mb-4 rounded-t-md border-2 border-gray-200 p-2 py-2 " key={p._id}>
              <div className="mb-4 font-bold border-b-2 border-black px-1 py-1 w-fit text-lg">Product ID: {" "}
                {p.productId}</div>
              <div
                className={`flex w-full flex-col md:flex-row`}
              >
                
                {/* Image and content div */}
                <div className="flex flex-col md:w-2/3 lg:w-3/4">
                  <div className="flex flex-row">
                    {/* Left */}
                    <div className="flex w-5/12 items-center">
                      <Carousel images={p?.imageURL} />
                    </div>
                    {/* Right */}
                    <div
                      className={`ml-6 flex w-8/12 flex-col ${
                        p.status === "Pending" || p.status === "Rejected"
                          ? "cursor-default"
                          : "cursor-pointer"
                      }`}
                      onClick={() => handleCardClick(p)}
                    >
                      <div className="text-xs font-bold text-[#454545] md:text-sm">
                        {clipTitle(p.productService, 18)}
                      </div>
                      <div className="text-lg font-bold md:text-xl">
                        {clipTitle(p.brand, 30)}
                      </div>
                      <div className="mt-3 text-base md:text-lg">
                        Category:{" "}
                        <span className="font-bold">{p.category}</span>
                      </div>
                      <div className="text-base md:text-lg mt-2 font-bold">
                        M.R.P:{" "}
                        <span>Rs.{p.mrp}/-</span>
                      </div>
                      <div className="flex items-center text-base md:text-lg mt-2">
                        <div className="w-fit">Model: </div>
                        <div className="ml-2 px-2 border-gray-200 border-2 bg-gray-100 text-gray-500 rounded-md w-9/12">{p.modelNumber}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div
                  className={`mt-6 flex flex-row justify-evenly gap-4 md:ml-4 md:mt-0 md:w-1/4 md:flex-col md:justify-start ${
                    p.status === "Pending" || p.status === "Rejected"
                      ? "cursor-default"
                      : "cursor-pointer"
                  }`}
                  onClick={() => handleCardClick(p)}
                >
                  {renderButton(p.status, p._id)}
                  {["Listed", "Unlist", "Revoked"].includes(p.status) && (
                    <button
                      className="w-6/12 rounded-lg border-2 bg-white p-2 text-sm text-black md:w-full md:p-2 md:text-base lg:w-full lg:p-2 lg:text-lg"
                      onClick={() => navigate(`/direct-sell/manageinventory/${p._id}`)}
                    >
                      View
                    </button>
                  )}
                </div>
              </div>

              {(p.status === "Revoked" || p.status == "Rejected") && (
                <div className="-mt-2 flex items-center rounded-b-md border-x-2 border-b-2 border-gray-200 p-2 py-4 shadow-md">
                  <div>Reason:</div>
                  <input
                    type="text"
                    className="ml-4 w-full rounded-md border-gray-600 bg-gray-200 p-1 px-2 text-sm font-medium text-gray-500"
                    value={p.remarks}
                    disabled
                  />
                </div>
              )}
            </div>
          ))}
        </>
      ) : (
        <div>No products here</div>
      )}
    </div>
  );
};

export default Inventory;