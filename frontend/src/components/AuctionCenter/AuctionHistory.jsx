import React, { useEffect, useState } from "react";
import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
import { useNavigate } from "react-router-dom";
import Carousel from "@/components/ui/carousel";
import {fetchKYCStatusAndType } from "@/api/kycApi";

const AuctionHistory = () => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [auctions, setAuctions] = useState([]);
  const [selectedImageURL, setSelectedImageURL] = useState("");
  const { auth } = useAuth();
  const hostId = auth.user.id;
  const navigate = useNavigate();
  const [kycStatus, setKycStatus] = useState("");

  const handleImageClick = (imageURL) => {
    setSelectedImageURL(imageURL);
    setModalOpen(true);
  };

  const handleCardClick = (auction) => {
    if (auction.Status !== "Pending" && auction.Status !== "Rejected") {
      navigate(`/auction-history/${auction._id}`);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const clipTitle = (title, limit) => {
    if (title.length > limit) {
      return `${title.substring(0, limit)}...`;
    }
    return title;
  };

  const getAuctionHistory = async () => {
    try {
      const response = await axiosInstance.get(`/auctions/history/${hostId}`);
      const sortedAuctions = response.data.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      );
      setAuctions(sortedAuctions);
    } catch (error) {
      console.log(error);
      // alert("Error getting Auctions");
    }
  };

  const getKycStatus = async () => {
    try {
      const kycData = await fetchKYCStatusAndType(auth.user.id);
        setKycStatus(kycData?.kycStatus);

    }catch (error) {
      console.log(error);
    
  }}

  useEffect(() => {
    getAuctionHistory();
    getKycStatus();
  }, []);

  const renderButton = (Status, auctionId) => {
    let buttonText = "";
    let buttonStyle = "bg-black text-white text-sm md:text-base lg:text-lg";
    let isDisabled = true;
    let onClickHandler = () => {};

    switch (Status) {
      case "Pending":
        buttonText = "Approval Pending";
        buttonStyle = "bg-white text-black border-black";
        break;
      case "Schedule":
        buttonText = "Schedule";
        buttonStyle = "bg-black text-white";
        isDisabled = false;
        onClickHandler = () => navigate(`/auction-history/${auctionId}`);
        break;
      case "Rejected":
        buttonText = "Rejected";
        break;
      case "Hosted":
        buttonText = "Hosted";
        break;
      case "Live":
        buttonText = "Live";
        break;
      case "Hold":
        buttonText = "Hold";
        break;
      case "Closed":
        buttonText = "Closed";
        break;
      case "Revoked":
        buttonText = "Revoked";
        break;
      default:
        buttonText = "Unknown";
    }

    return (
      <button
        className={`w-6/12 rounded-lg border p-2 md:w-full md:p-2 lg:w-full lg:p-2 ${buttonStyle}`}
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
      {auctions.length !== 0 ? (
        <>
          {auctions.map((a) => (
            <div className="m-2" key={a._id}>
              <div
                className={`flex w-full flex-col flex-row rounded-t-md border rounder-lg shadow-md border-gray-200 p-2 py-4 md:flex-row`}
              >
                {/* Image and content div */}
                <div className="flex flex-col md:w-2/3 lg:w-3/4">
                  <div className="flex flex-row">
                    {/* Left */}
                    <div className="flex w-5/12 items-center" >
                      <Carousel images={a?.imageURL} />
                    </div>
                    {/* Right */}
                    <div
                      className={`ml-6 flex w-8/12 flex-col ${
                        a.Status === "Pending" || a.Status === "Rejected"
                          ? "cursor-default"
                          : "cursor-pointer"
                      }`}
                      onClick={() => handleCardClick(a)}
                    >
                      <div className="break-words text-lg font-bold md:text-xl">
                        {clipTitle(a.Title, 18)}
                      </div>
                      <div className="break-words text-xs text-gray-500 md:text-sm">
                        {clipTitle(a.description, 30)}
                      </div>
                      <div className="mt-3 text-sm md:text-base">
                        Category:{" "}
                        <span className="font-bold">{a.Category}</span>
                      </div>
                      <div className="text-sm md:text-base">
                        Reserve Price:{" "}
                        <span className="font-bold">{a.reserved_price}</span>
                      </div>
                      <div className="text-sm md:text-base">
                        Quantity:{" "}
                        <span className="font-bold">{a.Quantity}</span>
                      </div>
                      <div className="text-sm md:text-base">
                        Auction Type:{" "}
                        <span className="font-bold">{a.visibility==="public" ? "Public Auction": (a.visibility==="private" ? "Private Auction": (a.visibility==="restricted" ? "Restricted Public Auction":"Offline Record"))}</span>
                      </div>
                      {["Pending","Rejected"].includes(
                      a.Status,
                      ) && (
                      <div className="text-sm md:text-base">
                        Service Locations:{" "}
                        <span className="font-bold">
                          <input
                            type="text"
                            className={`mt-1 w-full cursor-not-allowed rounded-md bg-gray-200 bg-opacity-30 p-1 text-sm font-semibold sm:mt-0 md:p-1 md:text-base`}
                            value={
                              a?.Location.length === 36
                              ? "All Over India"
                              : a?.Location.map(
                              (location) => location.value,
                              ).join(", ")
                              }
                          />
                      <div className="text-sm md:text-base font-normal">
                        Message:{" "}
                        <span className="font-bold">
                          <input
                            type="text"
                            className={`mt-1 w-full cursor-not-allowed rounded-md bg-gray-200 bg-opacity-30 p-1 text-sm font-semibold sm:mt-0 md:p-1 md:text-base`}
                            value={a?.MessagetoBidders}
                          />
                        </span>
                      </div>
                        </span>
                      </div>)}
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div
                  className={`mt-6 flex flex-row justify-evenly items-center gap-2 md:ml-4 md:mt-0 md:w-1/4 md:flex-col md:justify-start ${
                    a.Status === "Pending" || a.Status === "Rejected"
                      ? "cursor-default"
                      : "cursor-pointer"
                  }`}
                  onClick={() => handleCardClick(a)}
                >
                  {renderButton(a.Status, a._id)}
                  {["Hosted", "Live", "Hold", "Closed", "Revoked"].includes(
                    a.Status,
                  ) && (
                    <button
                      className="w-6/12 rounded-lg border bg-white p-2 text-sm text-black md:w-full md:p-2 md:text-base lg:w-full lg:p-2 lg:text-lg"
                      onClick={() => navigate(`/auction-history/${a._id}`)}
                    >
                      View
                    </button>
                  )}
                  { ["Pending","Rejected"].includes(
                    a.Status,
                  ) && (
                  (a?.Provenance?.length>0 && (
                    <div
                      className="cursor-pointer rounded-lg border bg-white h-fit p-2 text-center text-sm text-black md:w-full md:p-2 md:text-base lg:w-full lg:p-2 lg:text-lg"
                      onClick={() => window.open(a.Provenance, "_blank")}
                    >
                      Provenance
                    </div>
                  ))
                  
                  )}
                  { ["Pending","Rejected"].includes(
                    a.Status,
                  ) && (
                    (a?.Condition?.length>0 && (
                      <div
                        className="cursor-pointer rounded-lg border bg-white h-fit p-2 text-sm text-center text-black md:w-full md:p-2 md:text-base lg:w-full lg:p-2 lg:text-lg"
                        onClick={() => window.open(a.Conidtion, "_blank")}
                      >
                        Condition(s)
                      </div>
                    ))
                  
                  
                  )}
                </div>
              </div>

              {(a.Status === "Hold" ||
                a.Status === "Revoked" ||
                a.Status === "Rejected") && (
                <div className="-mt-1 flex items-center rounded-b-md  p-2 py-4 shadow-md">
                  <div>Reason:</div>
                  <input
                    type="text"
                    className="ml-4 w-full rounded-md overflow-x-auto border-gray-600 bg-gray-100 p-1 px-2 py-2 text-sm font-medium text-black"
                    value={a.Remarks}
                    disabled
                  />
                </div>
              )}
              { (kycStatus!=="VERIFIED") && ((a.Status === "Pending") || (a.Status === "Rejected")) && (
                <div className="-mt-1 flex items-center rounded-b-md  p-2 py-4 shadow-md">
                  <div> Note: Get a KYC Verified profile to Host Auctions. Go to Profile -{">"} Settings -{">"} KYC</div>
                </div>
              )}
            </div>
          ))}

          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
              <div className="relative h-4/5 w-4/5 md:h-3/5 md:w-3/5">
                <button
                  className="absolute right-4 top-4 text-4xl font-bold text-white"
                  onClick={handleCloseModal}
                >
                  &times;
                </button>
                <img
                  src={selectedImageURL}
                  alt="Auction Image"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          )}
        </>
      ) : (
        <div>Host Auctions</div>
      )}
    </div>
  );
};

export default AuctionHistory;
