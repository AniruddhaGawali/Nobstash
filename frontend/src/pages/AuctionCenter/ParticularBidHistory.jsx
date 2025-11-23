import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
import Carousel from "@/components/ui/carousel";

const ParticularBidHistory = () => {
  const { id } = useParams();
  const { auth } = useAuth();
  const [bidInfo, setBidInfo] = useState([]);
  const [auctionInfo, setAuctionInfo] = useState(null);
  const [status, setStatus] = useState("");
  const [totalAllotedQuantity, setTotalAllotedQuantity] = useState(0);
  const [totalFunds, setTotalFunds] = useState(0);
  const [userInfo, setUserInfo] = useState(null);
  const [bidderdata, setBidderdata] = useState(null);
  const navigate = useNavigate();
  const [images, setImages] = useState([]);

  const calculateTotalAllotedQuantity = (bidInfo) => {
    return bidInfo.reduce((total, bid) => total + bid.AllotedQuantity, 0);
  };

  const calculateTotalFunds = (bidInfo) => {
    return bidInfo.reduce(
      (total, bid) => total + bid.AllotedQuantity * bid.bidAmount,
      0,
    );
  };

  function convertToIST(dateString) {
    const date = new Date(dateString);
    const istDate = new Date(date.getTime());
    const day = String(istDate.getDate()).padStart(2, "0");
    const month = String(istDate.getMonth() + 1).padStart(2, "0");
    const year = istDate.getFullYear();
    const hours = String(istDate.getHours()).padStart(2, "0");
    const minutes = String(istDate.getMinutes()).padStart(2, "0");
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  }

  const getBidInfo = async () => {
    try {
      const res = await axiosInstance.get(
        `/bids/getAllbidsofUserandAuction/${id}`,
      );
      setBidInfo(res.data);
      setTotalAllotedQuantity(calculateTotalAllotedQuantity(res.data));
      setTotalFunds(calculateTotalFunds(res.data));
    } catch (error) {
      alert("Error in getting bid info");
    }
  };

  const getAuctionInfo = async () => {
    try {
      const res = await axiosInstance.get(`/auctions/${id}`);
      setAuctionInfo(res.data);
      // console.log(res.data);
    } catch (error) {
      alert("Error in getting auction details");
    }
  };

  const getUserInfo = async () => {
    try {
      const res = await axiosInstance.get(`/user/getUser/${auth.user.id}`);
      setUserInfo(res.data);
    } catch (error) {
      alert("Error in getting user info");
    }
  };
  const isUsername = async () => {
    try {
      await axiosInstance
        .get(`/bidder/getUsernameornot/${auctionInfo._id}/${auth.user.id}`)
        .then((res) => {
          setBidderdata(res.data);
        });
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    isUsername();
  }, [auctionInfo]);

  const isAuctionLive = () => {
    const now = new Date();
    const startDate = new Date(auctionInfo?.StartDate);
    const endDate = new Date(auctionInfo?.EndDate);
    if (now > endDate) {
      return "Closed";
    } else if (now >= startDate && now <= endDate) {
      return "Live";
    } else {
      return "Not Started";
    }
  };
  useEffect(() => {
    getAuctionInfo();
    getBidInfo();
    getUserInfo();
  }, []);

  useEffect(() => {
    if (auctionInfo) {
      setStatus(isAuctionLive());
    }
  }, [auctionInfo]);

  return (
    <div className="flex min-h-[80vh] p-2 md:px-4">
      <div className="w-full rounded-lg bg-white px-2">
        {auctionInfo && (
          <>
            <div className="mb-4 border-b border-black py-2 text-lg">
              <p className="">
                Auction ID:<strong> {auctionInfo.AuctionId}</strong>
              </p>
            </div>
            
            <div className="mb-4 flex justify-between">
              <div className="items-top flex w-full">
                <div className="mr-3 w-5/12 items-center lg:w-2/12">
                  {" "}
                  <Carousel images={auctionInfo.imageURL} />
                </div>

                <div className="mr-3 gap-1 md:gap-2">
                  <div>
                    <h2 className=" ">
                      <span
                        className="text-md cursor-pointer font-bold md:text-lg"
                        onClick={() =>
                          navigate(`/home-bidding/${auctionInfo._id}`)
                        }
                      >
                        {auctionInfo.Title}
                      </span>{" "}
                      by{" "}
                      <span
                        className="text-md cursor-pointer font-bold md:text-lg"
                        onClick={() =>
                          navigate(`/profile/${auctionInfo?.HostName}`)
                        }
                      >
                        {auctionInfo.HostName}
                      </span>
                    </h2>
                    <p className="text-sm text-gray-600 md:text-lg">
                      {auctionInfo.description}
                    </p>
                  </div>
                  <p className="mt-4 text-sm md:text-lg">
                    Auction Type:<strong> {auctionInfo.visibility==="public" ? "Public Auction": (auctionInfo.visibility==="private" ? "Private Auction": (auctionInfo.visibility==="restricted" ? "Restricted Public Auction":"Offline Record"))}</strong>
                  </p>
                  <p className="text-sm md:text-lg">
                    Reserve Price:
                    <strong> Rs. {auctionInfo.reserved_price}/-</strong>
                  </p>
                  <p className="text-sm md:text-lg">
                    Quantity:<strong> {auctionInfo.Quantity}</strong>
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="mr-5 hidden rounded border border-black bg-black px-8 py-1 font-bold text-white md:inline-block">
                  {auctionInfo?.Status}
                </span>
                {auctionInfo?.Status.length > 0 && (
                  <span
                    className="mr-5 hidden cursor-pointer rounded hover:bg-zinc-100 border border-black bg-white px-10 py-1 font-bold md:inline-block"
                    onClick={() => navigate(`/home-bidding/${auctionInfo._id}`)}
                  >
                    View
                  </span>
                )}
                {auctionInfo?.Provenance && (
                    <div
                      className="rounded-lg border border-gray-200 p-1 w-full text-center text-sm font-semibold shadow-md md:text-base"
                      onClick={() =>
                        window.open(auctionInfo?.Provenance, "_blank")
                      }
                    >
                      Provenance
                    </div>
                )}
                {auctionInfo?.Condition && (
                    <div
                      className="rounded-lg border border-gray-200 p-1 w-full text-center text-sm font-semibold shadow-md md:text-base"
                      onClick={() =>
                        window.open(auctionInfo?.Condition, "_blank")
                      }
                    >
                      Condition(s)
                    </div>
                )}
              </div>
            </div>
            <div className="items-left flex flex-col">
              <div className="mb-4 flex-col flex-wrap md:w-[75%]">
                <div className="text-md mr-2 md:text-lg">
                  <span className="font-normal md:text-lg">
                    Serviceable Locations:{" "}
                  </span>
                  <span className="w-full font-semibold md:px-3">
                    {auctionInfo.Location.length === 36 ? (
                      <>All over India</>
                    ) : (
                      <>{auctionInfo.Location.map((a) => a.value).join(", ")}</>
                    )}
                  </span>
                </div>
                <div className="mt-3">
                  <span className="text-md font-normal">Message by Host: </span>
                </div>
                <span className="text-md break-words font-semibold">
                  {auctionInfo.MessagetoBidders}
                </span>
                <div className="mt-3">
                  <span className="text-md mt-5 font-normal">
                    Delivery Address :{" "}
                  </span>
                </div>
                <span className="text-md font-semibold">
                  {bidderdata?.Address} {bidderdata?.Pincode}
                </span>
                <div className="mt-3">
                  <span className="text-md font-normal">Contact : </span>
                </div>
                <span className="text-md font-semibold">
                  {bidderdata?.MobileNo}, {bidderdata?.Email}
                </span>
              </div>
              <div className="flex gap-3 text-sm md:w-[25%] md:text-lg">
                <div className="ml-2 w-full flex-col justify-center gap-2 md:flex flex md:hidden">
                  {auctionInfo?.Provenance && (
                    <div
                      className="rounded-lg border border-gray-200 p-1 text-center text-sm font-semibold shadow-md md:text-base"
                      onClick={() =>
                        window.open(auctionInfo?.Provenance, "_blank")
                      }
                    >
                      Provenance
                    </div>
                  )}
                  {auctionInfo?.Condition && (
                    <div
                      className="rounded-lg border border-gray-200 p-1 text-center text-sm font-semibold shadow-md md:text-base"
                      onClick={() =>
                        window.open(auctionInfo?.Condition, "_blank")
                      }
                    >
                      Condition(s)
                    </div>
                  )}
                </div>
                <div className="flex md:hidden">
                  <span className="mr-5 rounded border border-black bg-black px-5 py-1 h-fit text-center font-bold text-white md:inline-block">
                    {auctionInfo?.Status}
                  </span>
                  {auctionInfo?.Status.length > 0 && (
                    <span
                      className="mr-5 cursor-pointer rounded border hover:bg-zinc-100 border-black bg-white h-fit px-5 py-1 text-center font-bold md:inline-block"
                      onClick={() =>
                        navigate(`/home-bidding/${auctionInfo._id}`)
                      }
                    >
                      View
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-2 border-t border-black py-2 pl-2 text-lg">
              {bidderdata?.BidderId === "random" ? (
                <p className="">
                  <div>
                  Bidder Registration ID:{" "}
                  <span className="font-bold">
                    {bidderdata?.BidderRegistrationId}
                  </span>{" "}
                  </div>
                  <div>
                  Bidder Profile Visibility:{" "}
                  <span className="font-bold">
                    Anonymous
                  </span>{" "}
                  </div>
                </p>
              ) : (
                <p>
                  <div>
                  Bidder Registration ID:{" "}
                  <span className="font-bold">
                    {bidderdata?.BidderRegistrationId}
                  </span>{" "}
                  </div>
                  <div>
                  Profile Visibility:{" "}
                  <span className="font-bold">
                    Public 
                  </span>{" "}
                  </div>
                </p>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="mb-10 w-full bg-white">
                <thead className="border-y border-gray-300">
                  <tr>
                    <th className="px-4 py-2">Bid Number</th>
                    <th className="px-4 py-2">Bid Quantity</th>
                    <th className="px-4 py-2">Bid Price</th>
                    <th className="px-4 py-2 text-center">Bid Status</th>
                    <th className="px-4 py-2">
                      Allotted Quantity
                      <span className="block text-sm font-thin">
                        [Total: {totalAllotedQuantity}]
                      </span>
                    </th>
                    {(auctionInfo?.visibility ==="offline") && (
                    <th className="px-4 py-2">
                      Bid Value
                      <span className="block text-sm font-thin">
                        [Total: Rs {totalFunds}/-]
                      </span>
                    </th>)}
                    {(auctionInfo?.visibility === "public" || auctionInfo?.visibility === "private" || auctionInfo?.visibility === "restricted") && (
                      <th className="px-4 py-2">
                      <div className="flex flex-col">
                        Funds Used
                        <span className="text-sm font-thin">
                          [Total: Rs {totalFunds}/-]
                        </span>
                      </div>
                    </th>)}
                  </tr>
                </thead>
                <tbody className="font-medium">
                  {bidInfo.length > 0 ? (
                    bidInfo.map((b) => (
                      <tr key={b.BidId}>
                        <td className="px-4 py-2 text-center">
                          <div className="flex flex-col">
                            {b.BidId}
                            <span className="text-sm font-thin">
                              {convertToIST(b.createdAt)}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-2 text-center">{b.Quantity}</td>
                        <td className="px-4 py-2 text-center">
                          ₹ {b.bidAmount}/-
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span
                            className={`rounded border border-black px-2 py-1 ${
                              b.Status === "successful"
                                ? "bg-black text-white"
                                : b.Status === "unsuccessful"
                                  ? "bg-white text-black"
                                  : b.Status === "Partially successful"
                                    ? "bg-gray-200 text-black" : b.Status === "canceled"
                                    ? "bg-red-300 text-black"
                                    : "bg-white text-black"
                            }`}
                          >
                            {b.Status === "successful"
                              ? "successful"
                              : b.Status === "unsuccessful"
                                ? "unsuccessful"
                                : b.Status === "Partially successful"
                                  ? "Partially Successful"
                                  : b.Status === "canceled"
                                  ? "cancelled" : ""}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-center">
                          {b.AllotedQuantity}
                        </td>
                        <td className="px-4 py-2 text-center">
                          <p>₹ {b.AllotedQuantity * b.bidAmount}/-</p>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-4 text-center">
                        No bids
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ParticularBidHistory;
