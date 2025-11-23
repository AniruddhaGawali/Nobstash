import axiosInstance from "@/api/axios";
import BarGraph from "@/components/Graph/BarGraph";
import Carousel from "@/components/ui/carousel";
import useAuth from "@/redux/dispatch/useAuth";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const ParticularAuctionAnalytics = () => {
  const [auction, setauction] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [noofbids, setnoofbids] = useState(0);
  const [isunauthorised, setIsunauthorised] = useState(false);
  const { id } = useParams();
  const { auth } = useAuth();
  const navigate = useNavigate();
  //   console.log(id);
  const getAuctionDetails = async () => {
    try {
      await axiosInstance.get(`/auctions/${id}`).then((res) => {
        if (res.data.HostId !== auth.user.id) {
          setIsunauthorised(true); // Set unauthorized state
          return;
        }
        setauction(res.data);
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  const getAnalytics = async () => {
    try {
      await axiosInstance.get(`/analytics/${id}`).then((res) => {
        setAnalytics(res.data);
      });
    } catch (error) {
      console.log(error);
    }
  };
  const getnoofbids = async () => {
    try {
      await axiosInstance.get(`/bids/getBidsofauction/${id}`).then((res) => {
        setnoofbids(res.data);
      });
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    getAuctionDetails();
  }, []);
  useEffect(() => {
    if (auction) {
      getAnalytics();
      getnoofbids();
    }
  }, [auction]);
  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      {isunauthorised ? (
        <div
          className="flex h-full w-full items-center justify-center"
          style={{ height: "calc(100vh - 100px)" }}
        >
          <div className="unauthorized-page w-full max-w-md rounded-lg bg-white p-10 text-center shadow-lg">
            <h1 className="mb-6 text-3xl font-bold text-red-600">
              Access Denied
            </h1>
            <button
              className="rounded-md bg-black px-6 py-2 text-white transition duration-300 hover:bg-gray-800"
              onClick={() => navigate("/")}
            >
              Go to Home
            </button>
          </div>
        </div>
      ) : (
        <div className="flex min-h-screen px-2 py-2">
          <div className="w-full rounded-lg bg-white px-2 py-2 text-xs md:px-4 md:py-2 md:text-base">
            <div className="mx-4 border-b border-black p-3 text-base sm:text-lg">
              Auction ID :{" "}
              <span className="font-bold">{auction?.AuctionId}</span>
            </div>

            <div className="px-5">
              <div className="mt-4 flex w-full flex-row items-center gap-2 sm:items-start">
                <div className="sm:5/12 w-5/12 lg:w-2/12">
                  <Carousel images={auction?.imageURL} />
                </div>

                <div className="sm:7/12 ml-2 w-7/12">
                  <div className="break-words font-bold sm:text-xl">
                    {auction?.Title}
                  </div>
                  <div className="text-xs font-bold text-gray-500 sm:text-sm md:text-base">
                    <div className="break-words">{auction?.description}</div>
                  </div>
                  <div className="mt-3 text-sm sm:mt-5 sm:text-base md:text-base">
                    Category:{" "}
                    <span className="font-bold">{auction?.Category}</span>
                  </div>
                  <div className="mt-1 text-sm sm:mt-2 sm:text-base md:text-base">
                    Reserve Price:{" "}
                    <span className="font-bold">{auction?.reserved_price}</span>
                  </div>
                  <div className="mt-1 text-sm sm:mt-2 sm:text-base md:text-base">
                    Quantity:{" "}
                    <span className="font-bold">{auction?.Quantity}</span>
                  </div>
                  <div className="mt-1 text-sm sm:mt-2 sm:text-base md:text-base">
                    Commission:{" "}
                    <span className="font-bold">{auction?.commission}%</span>
                  </div>
                  <div className="mt-1 text-sm sm:mt-2 sm:text-base md:text-base">
                    Auction Type:{" "}
                    <span className="font-bold">{auction.visibility==="public" ? "Public Auction": (auction.visibility==="private" ? "Private Auction": (auction.visibility==="restricted" ? "Restricted Public Auction":"Offline Record"))}</span>
                  </div>
                </div>

                <div className="hidden w-3/12 flex-col gap-2 md:flex">
                  <button className="w-full cursor-not-allowed rounded-lg border bg-black p-2 text-white">
                    {auction?.Status}
                  </button>
                  <button
                    className="w-full rounded-lg border bg-white p-2 text-black"
                    onClick={() => navigate(`/home-bidding/${auction._id}`)}
                  >
                    View Auction
                  </button>
                </div>
              </div>

              <div className="mt-4 flex w-full justify-normal">
                <div className="ml-3 flex w-2/12 flex-col justify-center gap-4">
                  <div className="text-sm font-medium md:p-1 md:text-base">
                    Servicable Locations
                  </div>
                  <div className="text-sm font-medium md:p-1 md:text-base">
                    Message
                  </div>
                </div>
                <div className="ml-4 flex w-6/12 flex-col justify-center gap-4">
                  <input
                    type="text"
                    className={`mt-1 w-full cursor-not-allowed rounded-md bg-gray-200 bg-opacity-30 p-1 text-sm font-semibold sm:mt-0 md:p-1 md:text-base`}
                    value={
                      auction?.Location.length === 36
                        ? "All Over India"
                        : auction?.Location.map(
                            (location) => location.value,
                          ).join(", ")
                    }
                    disabled={true}
                  />
                  <input
                    type="text"
                    className={`mt-1 w-full cursor-not-allowed rounded-md bg-gray-200 bg-opacity-30 p-1 text-sm font-semibold sm:mt-0 md:p-1 md:text-base`}
                    value={auction?.MessagetoBidders}
                    disabled={true}
                  />
                </div>
                <div className="ml-2 hidden w-3/12 flex-col justify-center gap-2 md:flex">
                  {auction?.Provenance && (
                    <div
                      className="cursor-pointer rounded-lg border border-gray-200 p-1 text-center text-sm font-semibold shadow-md md:text-base"
                      onClick={() => window.open(auction.Provenance, "_blank")}
                    >
                      Provenance
                    </div>
                  )}
                  {auction?.Condition && (
                    <div
                      className="cursor-pointer rounded-lg border border-gray-200 p-1 text-center text-sm font-semibold shadow-md md:text-base"
                      onClick={() => window.open(auction.Condition, "_blank")}
                    >
                      Condition(s)
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-4 flex w-6/12 flex-col gap-2 md:hidden">
                {auction?.Provenance && (
                  <div
                    className="cursor-pointer rounded-lg border border-gray-200 p-2 text-center text-sm font-semibold shadow-md md:text-base"
                    onClick={() => window.open(auction.Provenance, "_blank")}
                  >
                    Provenance
                  </div>
                )}
                {auction?.Condition && (
                  <div
                    className="cursor-pointer rounded-lg border border-gray-200 p-2 text-center text-sm font-semibold shadow-md md:text-base"
                    onClick={() => window.open(auction.Condition, "_blank")}
                  >
                    Condition(s)
                  </div>
                )}
              </div>
              <div className="mt-4 flex flex-col justify-between border-t pt-4 md:flex-row">
                <div className="mb-2 w-full rounded-md bg-white p-2 text-center shadow-md md:mb-0 md:w-1/3">
                  <span className="block text-base font-medium md:text-lg">
                    Total Visits: {analytics?.viewsCount?.length || 0}
                  </span>
                </div>
                <div className="mx-0 mb-2 w-full rounded-md bg-white p-2 text-center shadow-md md:mx-2 md:mb-0 md:w-1/3">
                  <span className="block text-base font-medium md:text-lg">
                    Total Shares: {analytics?.shareCount?.length || 0}
                  </span>
                </div>
                <div className="mx-0 mb-2 w-full rounded-md bg-white p-2 text-center shadow-md md:mx-2 md:mb-0 md:w-1/3">
                  <span className="block text-base font-medium md:text-lg">
                    Total Likes: {analytics?.likes?.length || 0}
                  </span>
                </div>
                <div className="mx-0 mb-2 w-full rounded-md bg-white p-2 text-center shadow-md md:mx-2 md:mb-0 md:w-1/3">
                  <span className="block text-base font-medium md:text-lg">
                    Total Bids: {noofbids || 0}
                  </span>
                </div>
                <div className="w-full rounded-md bg-white p-2 text-center shadow-md md:mb-0 md:w-1/3">
                  <span className="block text-base font-medium md:text-lg">
                    Total Live Chats: {auction?.message?.length || 0}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <div className="mb-4 flex items-center md:flex-row">
                  <label className="w-full gap-2 text-xs font-semibold md:w-28 md:text-lg">
                    From Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-2 w-full rounded border border-gray-300 p-2 md:mt-0 md:w-48"
                  />
                  <label className="mt-2 w-full text-base font-semibold md:ml-4 md:mt-0 md:w-28 md:text-lg">
                    To Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-2 w-full rounded border border-gray-300 p-2 md:mt-0 md:w-48"
                  />
                </div>
              </div>
              <BarGraph
                data={analytics?.viewsCount}
                startDate={startDate}
                endDate={endDate}
                timezone="Asia/Kolkata"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ParticularAuctionAnalytics;
