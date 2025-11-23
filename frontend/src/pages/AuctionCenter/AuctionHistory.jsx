import React, { useState, useEffect } from "react";
import axiosInstance from "@/api/axios";
import { useParams, useNavigate } from "react-router-dom";
import Carousel from "@/components/ui/carousel";
import UploadAuctionAdImageDialog from "@/components/ui/uploadAuctionAdImageDialog";
import useAuth from "@/redux/dispatch/useAuth";
import AuctionUsers from "@/pages/AuctionCenter/AuctionUsers";
import { IoShareSocialOutline } from "react-icons/io5";
import { searchUserStartWith, getUserDetails } from "@/api/userApi";
import { updateEmdUsers } from "@/api/auctionsApi";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import UserCard from "@/components/HomePage/UserCard";
import { IoClose } from "react-icons/io5";
import { toast } from "sonner";

const AuctionHistory = () => {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [auction, setAuction] = useState(null);
  const [status, setStatus] = useState("Pending");
  const [isChatEnabled, setIsChatEnabled] = useState(false);
  const [isAdsEnabled, setIsAdsEnabled] = useState(true);
  const [NobFees, setNobfees] = useState(null);
  const [AnonymousFees, setAnonymousFees] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState("");
  const [errors, setErrors] = useState({});
  const [images, setImages] = useState([]);
  const [isCustomAdBanner, setIsCustomAdBanner] = useState(false);
  const [auctionAdBanner, setAuctionAdBanner] = useState({ name: "", url: "" });
  const [customAdUrl, setCustomAdUrl] = useState("");
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [isUnauthorized, setIsUnauthorized] = useState(false);
  const [isPublic, setIsPublic] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isResticted, setIsRestricted] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [noAdsCharge, setNoAdsCharge] = useState(null);
  const [customAdsCharge, setCustomAdsCharge] = useState(null);
  const [disableChatCharge, setDisableChatCharge] = useState(null);
  const [commissionCharge, setCommissionCharge] = useState(null);
  const [totalNobCoins, setTotalNobCoins] = useState(0);
  const [availableCoins, setAvailableCoins] = useState(0);
  const [emd, setEmd] = useState(false);
  // Additional fields' states
  const [emdPercent, setEmdPercent] = useState(20); // Fixed at 20%
  const [emdAmount, setEmdAmount] = useState(0); // Calculated based on reserved price
  const [emdPrivilege, setEmdPrivilege] = useState(""); // Initially empty
  const [emdBalance, setEmdBalance] = useState(1); // Default 1 day
  const [emdNotice, setEmdNotice] = useState(""); // Notice textarea
  const [emdKyc, setEmdKyc] = useState(false); // EMD KYC condition

  // Calculate EMD Amount based on reserved price
  const calculateEmdAmount = (price) => {
    return price * 0.2;
  };

  // Handle EMD selection
  const handleEmdSelection = (value) => {
    setEmd(value);
    if (value) {
      setEmdAmount(calculateEmdAmount(auction.reserved_price));
    } else {
      // Reset states if EMD is not selected
      setEmdAmount(0);
      setEmdPrivilege("");
      setEmdBalance(20);
      setEmdNotice("");
      setEmdKyc(false);
    }
  };

  const getAuctionDetails = async () => {
    try {
      const res = await axiosInstance.get(`/auctions/${id}`);
      if (res.data.HostId !== auth.user.id) {
        setIsUnauthorized(true); // Set unauthorized state
        return;
      }
      setAuction(res.data);
      setImages(res.data.imageURL);
      setStatus(res.data.Status);

      if (res.data.StartDate) {
        // Convert backend StartDate to local time zone
        const startDateTimeObj = new Date(res.data.StartDate);
        const localDate = startDateTimeObj.toLocaleDateString("en-CA"); // "en-CA" is for "YYYY-MM-DD" format
        const localTime = startDateTimeObj.toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        }); // "en-GB" is for "HH:mm" format
        setStartDate(localDate);
        setStartTime(localTime);
      }

      setDuration(res.data.AuctionDuration);
      setNobfees(res.data.NobFees);
      setAnonymousFees(res.data.AnonymousFees);
      setIsChatEnabled(res.data.NobChat === "Enable");
      setIsAdsEnabled(res.data.Ads === "Yes");
      setAuctionAdBanner({
        name: res.data.auctionAdBanner?.name || "",
        url: res.data.auctionAdBanner?.url || "",
      });
      // Check if auctionAdBanner exists and has a name property
      setIsCustomAdBanner(
        res.data.auctionAdBanner && res.data.auctionAdBanner.name !== "",
      );

      setCustomAdUrl(res.data.customAdUrl);

      // New state updates
      if (res.data.visibility === "public") {
        setIsPublic(true);
      } else if (res.data.visibility === "private") {
        setIsPrivate(true);
      }else if (res.data.visibility === "restricted") {
        setIsRestricted(true);
      }else {
        setIsOffline(true);
      }

      setEmd(res.data.emd);

      if (res.data.emd) {
        setEmd(true);
        setEmdPercent(res.data.emdPercent);
        setEmdAmount(res.data.emdAmount);
        setEmdPrivilege(res.data.emdPrivilege);
        setEmdBalance(res.data.emdBalance);
        setEmdNotice(res.data.emdNotice);
        setEmdKyc(res.data.emdKyc);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Error fetching auction details");
    }
  };

  const getCharge = async (type, setCharge) => {
    try {
      const res = await axiosInstance.get(`/charge/find/${type}`);
      setCharge(res.data.charge);
    } catch (error) {
      console.error(`Error fetching charge for ${type}:`, error);
      toast.error(error.response?.data?.message || `Error fetching ${type} charge`);
    }
  };

  const fetchBalance = async () => {
    try {
      const response = await axiosInstance.post("wallet/balance", {});
      setAvailableCoins(response.data.balance);
    } catch (error) {
      console.error("Error fetching balance:", error);
      toast.error(error.response?.data?.message || "Error fetching balance");
    }
  };

  useEffect(() => {
    getAuctionDetails();
    fetchBalance();
    getCharge('Auction no ads', setNoAdsCharge);
    getCharge('Auction custom ads', setCustomAdsCharge);
    getCharge('Auction disable chat', setDisableChatCharge);
  }, []);

  useEffect(() => {}, [errors]);

  useEffect(() => {
    let totalCoins = 0;
    if (isCustomAdBanner) totalCoins += customAdsCharge;
    else if (!isAdsEnabled) totalCoins += noAdsCharge;

    if (!isChatEnabled) totalCoins += disableChatCharge;
    setTotalNobCoins(totalCoins);
  }, [
    isAdsEnabled,
    isCustomAdBanner,
    isChatEnabled,
    noAdsCharge,
    customAdsCharge,
    disableChatCharge,
  ]);

  const handleChatsToggle = () => {
    if (!isDisabled || isChatEnabled) {
      setIsChatEnabled(!isChatEnabled);
    }
  };

  const handleAdsToggle = () => {
    if (!isDisabled || isAdsEnabled || isCustomAdBanner) {
      setIsAdsEnabled(!isAdsEnabled);
      if (isCustomAdBanner) setIsCustomAdBanner(false);
    }
  };

  const handleCustomAdToggle = () => {
    if (!isDisabled || isCustomAdBanner) {
      setIsCustomAdBanner(!isCustomAdBanner);
      if (isAdsEnabled) setIsAdsEnabled(false);
    }
  };

  const setBanner = (name, url) => {
    setAuctionAdBanner({ name, url });
  };

  const handlePostClick = async () => {
    const validationErrors = validateFields();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    } else {
      setErrors({});
    }

    const [hours, minutes] = startTime.split(":");
    const startDateTime = new Date(startDate);
    startDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    const endDateTime = new Date(startDateTime);
    endDateTime.setHours(endDateTime.getHours() + parseInt(duration));

    const formattedStartDate = startDateTime.toISOString();
    const formattedEndTime = endDateTime.toISOString();

    const adsValue = isAdsEnabled ? "Yes" : isCustomAdBanner ? "Custom" : "No";
    const nobChatValue = isChatEnabled ? "Enable" : "Disable";

    try {
      console.table({
        _id: id,
        Status: "Hosted",
        StartDate: formattedStartDate,
        StartTime: formattedStartDate,
        EndDate: formattedEndTime,
        EndTime: formattedEndTime,
        NobFees: NobFees,
        AnonymousFees: AnonymousFees,
        AuctionDuration: parseInt(duration),
        Ads: adsValue,
        auctionAdBanner: auctionAdBanner.url,
        NobChat: nobChatValue,
        customAdUrl: customAdUrl,
        PostingFees: totalNobCoins,
        // emdDetails
        emd: emd,
        emdPercent: emdPercent,
        emdAmount: emdAmount,
        emdPrivilege: emdPrivilege,
        emdBalance: emdBalance,
        emdNotice: emdNotice,
        emdKyc: emdKyc,
        scheduleDT: new Date()
      });
      const res = await axiosInstance.post("/auctions/updateAuction", {
        _id: id,
        Status: "Hosted",
        StartDate: formattedStartDate,
        StartTime: formattedStartDate,
        EndDate: formattedEndTime,
        EndTime: formattedEndTime,
        NobFees: NobFees,
        AnonymousFees: AnonymousFees,
        AuctionDuration: parseInt(duration),
        Ads: adsValue,
        auctionAdBanner: auctionAdBanner,
        customAdUrl: customAdUrl,
        NobChat: nobChatValue,
        PostingFees: totalNobCoins,
        scheduleDT: new Date(),
        // emdDetails
        emd: emd,
        emdPercent: emdPercent,
        emdAmount: emdAmount,
        emdPrivilege: emdPrivilege,
        emdBalance: emdBalance,
        emdNotice: emdNotice,
        emdKyc: emdKyc,
        // charges
        noAdsCharge: noAdsCharge,
        customAdsCharge: customAdsCharge,
        disableChatCharge: disableChatCharge,
        commission: commissionCharge,
        scheduleDT: new Date()
      });
      getAuctionDetails();
      navigate(`/home-bidding/${auction._id}`); // Navigate only after response is received
    } catch (error) {
      console.error("Error updating auction:", error);
      toast.error(error.response?.data?.message || error.response?.data || "Error posting auction");
    }
  };

  const getAnalytics = async () => {
    try {
      await axiosInstance.get(`/analytics/${auction._id}`).then((res) => {
        console.log("succesfully fetched analytics");
      });
    } catch (error) {
      console.log(error);
      alert("error in fetching analytics");
    }
  };
  const copyUrlToClipboard = () => {
    const url = window.location.href;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        toast.success("Link Copied");
      })
      .catch((err) => {
        console.error("Failed to copy: ", err);
      });
  };
  const share = async () => {
    try {
      await axiosInstance.post(`/analytics/share/${auction._id}`).then((res) => {
        console.log("succesfully shared");
      });
      getAnalytics();
    } catch (error) {
      console.log(error);
      alert("error in share");
    }
  };
  const handleDateChange = (e) => {
    setStartDate(e.target.value);
  };

  const handleTimeChange = (e) => {
    setStartTime(e.target.value);
  };

  const handleDurationChange = (e) => {
    setDuration(e.target.value);
  };

  const validateFields = () => {
    const errors = {};
    const now = new Date();

    if (!startDate || !startTime) {
      errors.dateTime = "Please select both date and time.";
    } else {
      const [hours, minutes] = startTime.split(":");
      const startDateTime = new Date(startDate);
      startDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      if (startDateTime < now) {
        errors.dateTime = "The selected date and time cannot be in the past.";
      }
    }

    if (NobFees < 0) {
      errors.NobFees = "Value cannot be negative.";
    }

    if (!NobFees) {
      errors.NobFees =
        "Please enter number of Nob Coins for public visibility.";
    }

    if (AnonymousFees < 0) {
      errors.AnonymousFees = "Value cannot be negative.";
    }

    if (!AnonymousFees) {
      errors.AnonymousFees =
        "Please enter number of Nob Coins for anonymous bidding.";
    }

    if (!duration) {
      errors.duration = "Please select a duration.";
    }

    if (!isPublic) {
      if (emdPercent < 0) {
        errors.emdPercent = "EMD Percentage cannot be negative.";
      }
      if (emdPercent > 100) {
        errors.emdPercent = "EMD Percentage cannot be greater than 100.";
      }
      if (emdPercent % 5 !== 0) {
        errors.emdPercent = "EMD Percentage should be a multiple of 5.";
      }
    }

    if (emd) {
      if (emdBalance <= 0) {
        errors.emdBalance = "Balance period should be greater than 0.";
      }
    }

    return errors;
  };

  const isDisabled = [
    "Hosted",
    "Live",
    "Hold",
    "Closed",
    "Rejected",
    "Revoke",
  ].includes(status);
  const showPostButton = status === "Schedule";
  const showStatusButton = [
    "Hosted",
    "Live",
    "Rejected",
    "Revoke",
    "Hold",
    "Closed",
  ].includes(status);
  const showInsightsButton = [
    "Hold",
    "Closed",
    "Revoke",
    "Hosted",
    "Live",
  ].includes(status);

  const handleWheel = (e) => {
    e.preventDefault();
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
    }
  };

  const isPostDisabled =
    !startDate ||
    !startTime ||
    !duration ||
    NobFees === null ||
    AnonymousFees === null ||
    (!isPublic && emdPercent === null) ||
    (isCustomAdBanner &&
    (auctionAdBanner.name === "" || auctionAdBanner.url === "")) ||
    (emd && (emdPrivilege === "" || emdNotice === ""));

    useEffect(() => {
      console.log("Emd:",emd);
    }, [emd]);
  return (
    <div>
      {isUnauthorized ? (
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
        <div>
          <div className="mx-4 border-b border-black p-3 text-base sm:text-lg flex justify-between">
           <div> Auction ID : <span className="font-bold">{auction?.AuctionId}</span></div>
           <div><IoShareSocialOutline
                      className="h-8 w-8 cursor-pointer"
                      onClick={() => {
                        copyUrlToClipboard();
                        share();
                      }}
                    /></div>
          </div>

          <div className="px-5">
            <div className="mt-4 flex w-full flex-row items-center gap-2 sm:items-start">
              <div className="sm:5/12 w-5/12 lg:w-2/12">
                <Carousel images={images} />
              </div>

              <div className="sm:7/12 ml-2 w-7/12">
                <div className="break-words font-bold sm:text-xl">
                  {auction?.Title}
                </div>
                <div className="text-xs font-normal text-gray-500 sm:text-sm md:text-base">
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
                  Commision:{" "}
                  <span className="font-bold">{auction?.commission}%</span>
                </div>
              </div>

              <div className="hidden w-3/12 flex-col gap-2 md:flex">
                {showPostButton && (
                  <button
                    className={`w-full rounded-lg ${isPostDisabled ? "cursor-not-allowed bg-gray-400" : "bg-black"} p-2 text-white`}
                    onClick={handlePostClick}
                    disabled={isPostDisabled}
                  >
                    {totalNobCoins > 0 ? (
                      <>
                        <span>Use </span>
                        <span className="text-xl font-bold">
                          {totalNobCoins}
                        </span>
                        <span> Nob Coins and Post Auction</span>
                      </>
                    ) : (
                      <span>Post</span>
                    )}
                  </button>
                )}
                {errors.dateTime && (
                  <div className="text-center text-red-600">
                    {errors.dateTime}
                  </div>
                )}
                {errors.NobFees && (
                  <div className="text-center text-red-600">
                    {errors.NobFees}
                  </div>
                )}
                {errors.AnonymousFees && (
                  <div className="text-center text-red-600">
                    {errors.AnonymousFees}
                  </div>
                )}
                {errors.duration && (
                  <div className="text-center text-red-600">
                    {errors.duration}
                  </div>
                )}
                {errors.emdPercent && (
                  <div className="text-center text-red-600">
                    {errors.emdPercent}
                  </div>
                )}
                {isPostDisabled && (
                  <div className="text-center text-red-600">
                    Please fill all fields.
                  </div>
                )}
                {totalNobCoins > 0 && !showInsightsButton &&(
                  <>
                    <div className="text-center">Nob Coins balance: <span className="text-center text-lg font-bold">{availableCoins} N</span></div>
                    <div className="text-center">
                      <Button
                          className="mb-2  w-fit rounded-lg px-4 font-semibold shadow-md"
                          variant="outline"
                          onClick={() => navigate("/wallet")}
                        >
                          Buy Nob Coins
                      </Button>
                    </div>
                  </>
                )}
                {showStatusButton && (
                  <button className="w-full cursor-not-allowed rounded-lg border bg-black p-2 text-white">
                    {status}
                  </button>
                )}
                {showInsightsButton && (
                  <button
                    className="w-full rounded-lg border bg-white p-2 text-black"
                    onClick={() =>
                      navigate(`/auction-analytics/${auction._id}`)
                    }
                  >
                    Insights
                  </button>
                )}
                {showInsightsButton && (
                  <button
                    className="w-full rounded-lg border bg-white p-2 text-sm text-black md:text-base"
                    onClick={() => navigate(`/settlements-center`)}
                  >
                    Settlements
                  </button>
                )}
                {showInsightsButton && (
                  <button
                    className="w-full rounded-lg border bg-white p-2 text-sm text-black md:text-base"
                    onClick={() =>
                      navigate(`/auction-registrations/${auction._id}`)
                    }
                  >
                    Registrations
                  </button>
                )}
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
              <div className="ml-4 flex w-7/12 flex-col justify-center gap-4">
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
                  disabled={isDisabled}
                />
                <input
                  type="text"
                  className={`mt-1 w-full cursor-not-allowed rounded-md bg-gray-200 bg-opacity-30 p-1 text-sm font-semibold sm:mt-0 md:p-1 md:text-base`}
                  value={auction?.MessagetoBidders}
                  disabled={isDisabled}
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

            {/* New Auction Type Row */}
            <div className="ml-3 mt-4 flex w-full flex-col gap-4 md:flex-row md:items-center">
              <div className="w-2/12 text-sm font-medium md:text-base">
                Auction Type:
              </div>
              <div className="-ml-2 flex w-7/12 flex-wrap gap-2 md:flex-nowrap">
                <button
                  className={`rounded-lg border p-2 text-sm font-semibold ${isPublic ? "bg-black text-white" : "bg-gray-100 border text-black"} cursor-not-allowed`}
                  disabled={true} // Disable the button
                >
                  Public
                </button>
                <button
                  className={`rounded-lg border p-2 text-sm font-semibold ${isPrivate ? "bg-black text-white" : "bg-gray-100 border text-black"} cursor-not-allowed`}
                  disabled={true} // Disable the button
                >
                  Private
                </button>
                <button
                  className={`rounded-lg border p-2 text-sm font-semibold ${isResticted ? "bg-black text-white" : "bg-gray-100 border text-black"} cursor-not-allowed`}
                  disabled={true} // Disable the button
                >
                  Restricted
                </button>
                <button
                  className={`rounded-lg border p-2 text-sm font-semibold ${isOffline ? "bg-black text-white" : "bg-gray-100 border text-black"} cursor-not-allowed`}
                  disabled={true} // Disable the button
                >
                  Offline Record
                </button>
              </div>
            </div>

            <div className="mt-6 flex justify-between md:hidden">
              <div className="flex w-6/12 flex-col gap-2">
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

              <div className="flex w-5/12 flex-col gap-2">
                {showPostButton && (
                  <button
                    className={`w-full rounded-lg ${isPostDisabled ? "cursor-not-allowed bg-gray-400" : "bg-black"} p-2 text-white`}
                    onClick={handlePostClick}
                    disabled={isPostDisabled}
                  >
                    {totalNobCoins > 0 ? (
                      <>
                        <span>Use </span>
                        <span className="text-xl font-bold">
                          {totalNobCoins}
                        </span>
                        <span> Nob Coins and Post Auction</span>
                      </>
                    ) : (
                      <span>Post</span>
                    )}
                  </button>
                )}
                {errors.dateTime && (
                  <div className="text-center text-xs text-red-600">
                    {errors.dateTime}
                  </div>
                )}
                {errors.NobFees && (
                  <div className="text-center text-xs text-red-600">
                    {errors.NobFees}
                  </div>
                )}
                {errors.AnonymousFees && (
                  <div className="text-center text-xs text-red-600">
                    {errors.AnonymousFees}
                  </div>
                )}
                {errors.duration && (
                  <div className="text-center text-xs text-red-600">
                    {errors.duration}
                  </div>
                )}
                {errors.emdPercent && (
                  <div className="text-center text-xs text-red-600">
                    {errors.emdPercent}
                  </div>
                )}
                {isPostDisabled && (
                  <div className="text-center text-xs text-red-600">
                    Please fill all fields.
                  </div>
                )}
                {totalNobCoins > 0 && !showInsightsButton && (
                  <>
                    <div className="text-center">Nob Coins balance: <span className="text-center text-lg font-bold">{availableCoins} N</span></div>
                    <div className="text-center">
                      <Button
                          className="mb-2  w-fit rounded-lg px-4 font-semibold shadow-md"
                          variant="outline"
                          onClick={() => navigate("/wallet")}
                        >
                          Buy Nob Coins
                      </Button>
                    </div>
                  </>
                )}
                {showStatusButton && (
                  <button className="w-full cursor-not-allowed rounded-lg border bg-black p-2 text-sm text-white md:text-base">
                    {status}
                  </button>
                )}
                {showInsightsButton && (
                  <button
                    className="w-full rounded-lg border bg-white p-2 text-sm text-black md:text-base"
                    onClick={() =>
                      navigate(`/auction-analytics/${auction._id}`)
                    }
                  >
                    Insights
                  </button>
                )}
                {showInsightsButton && (
                  <button
                    className="w-full rounded-lg border bg-white p-2 text-sm text-black md:text-base"
                    onClick={() => navigate(`/settlements-center`)}
                  >
                    Settlements
                  </button>
                )}
                {showInsightsButton && (
                  <button
                    className="w-full rounded-lg border bg-white p-2 text-sm text-black md:text-base"
                    onClick={() =>
                      navigate(`/auction-registrations/${auction._id}`)
                    }
                  >
                    Registrations
                  </button>
                )}
              </div>
            </div>
          </div>

          {auction?.emdRequested === "Approved" && (
            <div className="mx-4 mt-4 border-t border-gray-300 p-2 py-4">
            <div className="mt-4">
              <div className="flex items-center gap-4">
                <div className="text-sm md:text-base font-medium">
                  Set Dynamic Earnest Money Deposit (EMD):
                </div>
                <div className="flex gap-4">
                  <button
                    className={`rounded-lg border px-6 py-2 text-sm font-semibold md:text-base ${
                      isDisabled
                        ? emd
                          ? "cursor-not-allowed bg-black text-white"
                          : "cursor-not-allowed bg-gray-200 text-gray-500"
                        : emd
                          ? "bg-black text-white"
                          : "bg-white text-black"
                    } `}
                    onClick={() => handleEmdSelection(true)}
                    disabled={isDisabled}
                  >
                    Yes
                  </button>

                  <button
                    className={`rounded-lg border px-6 py-2 text-sm font-semibold md:text-base ${
                      isDisabled
                        ? emd
                          ? "cursor-not-allowed bg-gray-200 text-gray-500"
                          : "cursor-not-allowed bg-black text-white"
                        : !emd
                          ? "bg-black text-white"
                          : "bg-white text-black"
                    } `}
                    onClick={() => handleEmdSelection(false)}
                    disabled={isDisabled}
                  >
                    No
                  </button>
                </div>
              </div>

              {emd && (
                <div className="mt-6 space-y-4">
                  <div className="flex items-center gap-4">
                    <label className="text-sm font-medium md:text-base">
                      Dynamic EMD %:
                    </label>
                    <input
                      type="text"
                      className="w-20 rounded border bg-gray-200 p-2 text-center text-sm md:text-base"
                      value={emdPercent}
                      disabled
                    />
                    <label className="ml-4 text-sm font-medium md:text-base">
                      Dynamic EMD Amount:
                    </label>
                    <input
                      type="text"
                      className="w-28 rounded border bg-gray-200 p-2 text-center text-sm md:text-base"
                      value={emdAmount.toFixed(2)}
                      disabled
                    />
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="text-sm md:text-base font-medium">
                      Dynamic EMD privilege enable (applies) to:
                    </label>
                    <select
                      className="w-52 rounded border p-2 text-sm md:text-base"
                      value={emdPrivilege}
                      onChange={(e) => setEmdPrivilege(e.target.value)}
                      disabled={isDisabled}
                    >
                      <option value="">Select privilege</option>
                      <option value="all">All users</option>
                      <option value="selected">Selected users</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="text-sm font-medium md:text-base">
                      Balance amount payment period:
                    </label>
                    <input
                      type="number"
                      className="w-20 rounded border p-2 text-center text-sm md:text-base"
                      value={emdBalance}
                      disabled={isDisabled}
                      onChange={(e) => setEmdBalance(e.target.value)}
                      onFocus={(e) =>
                        e.target.addEventListener(
                          "wheel",
                          function (e) {
                            e.preventDefault();
                          },
                          { passive: false },
                        )
                      }
                      onWheel={handleWheel}
                      onKeyDown={handleKeyDown}
                    />
                    <span className="text-sm font-medium md:text-base">
                      days
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium md:text-base">
                      Display Notice to bidders:
                    </label>
                    <textarea
                      className="rounded border p-2 text-sm md:text-base"
                      rows="4"
                      maxLength="500"
                      value={emdNotice}
                      disabled={isDisabled}
                      onChange={(e) => setEmdNotice(e.target.value)}
                      placeholder="Balance amount payment terms and EMD guidelines"
                    ></textarea>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="font-bold md:text-lg">
                      Bidding Condition
                    </div>
                    <div className="flex items-center gap-2 text-sm md:text-base">
                      <input
                        type="checkbox"
                        className={`custom-checkbox text-sm md:text-base ${
                          isDisabled ? "cursor-not-allowed bg-gray-200" : ""
                        } ${emdKyc ? "bg-black text-white" : ""}`}
                        checked={emdKyc === true}
                        onChange={() => setEmdKyc(true)}
                      />
                      <label className="font-medium">
                        Dynamic EMD privileged user must be a “KYC Verified” user to bid
                        in your auction
                      </label>
                    </div>
                    <div className="flex items-center gap-2 text-sm md:text-base">
                      <input
                        type="checkbox"
                        className={`custom-checkbox text-sm md:text-base ${
                          isDisabled ? "cursor-not-allowed bg-gray-200" : ""
                        } ${!emdKyc ? "bg-black text-white" : ""}`}
                        checked={emdKyc === false}
                        onChange={() => setEmdKyc(false)}
                      />
                      <label className="text-sm font-medium md:text-base">
                        Dynamic EMD privileged user need not be a “KYC Verified” user to
                        bid in your auction
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div> )}

          <div className="mx-4 mt-4 border-t border-gray-300 p-2 py-4">
            <span className="border-b-2 border-black text-base font-bold">
              Schedule
            </span>

            <div className="mt-4">
              <div className="flex flex-wrap gap-4">
                <div>
                  <span className="text-sm font-medium md:text-base">
                    Date:{" "}
                  </span>
                  <input
                    type="date"
                    className={`rounded-md border ${
                      isDisabled
                        ? "cursor-not-allowed bg-gray-200 bg-opacity-30"
                        : "bg-white"
                    } px-2 text-sm font-semibold md:text-base`}
                    onChange={handleDateChange}
                    value={startDate}
                    disabled={isDisabled}
                  />
                </div>
                <div>
                  <span className="text-sm font-medium md:text-base">
                    Time:{" "}
                  </span>
                  <input
                    type="time"
                    className={`rounded-md border ${
                      isDisabled
                        ? "cursor-not-allowed bg-gray-200 bg-opacity-30"
                        : "bg-white"
                    } px-2 text-sm font-semibold md:text-base`}
                    onChange={handleTimeChange}
                    value={startTime}
                    disabled={isDisabled}
                  />
                </div>
                <div className="flex">
                  <span className="text-sm font-medium md:text-base">
                    Auction Duration:
                  </span>
                  <select
                    name=""
                    id=""
                    className={`ml-2 w-40 rounded-md border ${
                      isDisabled
                        ? "cursor-not-allowed bg-gray-200 bg-opacity-30"
                        : "bg-white"
                    } px-2 text-sm font-semibold md:text-base`}
                    onChange={handleDurationChange}
                    disabled={isDisabled}
                    value={duration}
                  >
                    <option value="">Select Duration</option>
                    <option value="2">2 Hours</option>
                    <option value="4">4 Hours</option>
                    <option value="8">8 Hours</option>
                    <option value="12">12 Hours</option>
                    <option value="24">24 Hours</option>
                    <option value="48">48 Hours</option>{" "}
                    {/* New option for 48 Hours */}
                    <option value="168">1 Week</option>{" "}
                    {/* New option for 1 Week */}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-4 mt-4 border-t border-gray-300 p-2 py-4">
            <span className="border-b-2 border-black text-base font-bold">
              Auction Room Privileges
            </span>

            <div className="mt-3">
              <div className="text-sm font-bold md:text-base">
                Profile Visibility of Bidders
              </div>
              <span className="text-sm font-normal">
                {" "}
                Nob Coins are collected from Bidder for their profile visibility
                on Top Bidders list.
              </span>
              <div className="justiy-normal flex flex-col gap-3 px-5 py-2">
                <div className="flex gap-2">
                  <div className="w-4/12 text-sm font-medium md:text-base">
                    Public
                  </div>
                  <input
                    onChange={(e) => setNobfees(e.target.value)}
                    type="number"
                    placeholder="enter number of Nob Coins to be collected from bidder"
                    value={NobFees}
                    onWheel={handleWheel}
                    onKeyDown={handleKeyDown}
                    onFocus={(e) =>
                      e.target.addEventListener(
                        "wheel",
                        function (e) {
                          e.preventDefault();
                        },
                        { passive: false },
                      )
                    }
                    className={`w-9/12 rounded-md border px-2 py-1 text-sm font-medium md:text-base ${
                      isDisabled && status !== "Schedule"
                        ? "cursor-not-allowed bg-gray-200 bg-opacity-30"
                        : "bg-white text-black"
                    } `}
                    disabled={isDisabled && status !== "Schedule"}
                  />
                </div>
                <div className="flex gap-2">
                  <div className="w-4/12 text-sm font-medium md:text-base">
                    Anonymous
                  </div>
                  <input
                    onChange={(e) => setAnonymousFees(e.target.value)}
                    type="number"
                    placeholder="enter number of Nob Coins to be collected from bidder"
                    value={AnonymousFees}
                    onWheel={handleWheel}
                    onKeyDown={handleKeyDown}
                    onFocus={(e) =>
                      e.target.addEventListener(
                        "wheel",
                        function (e) {
                          e.preventDefault();
                        },
                        { passive: false },
                      )
                    }
                    className={`w-9/12 rounded-md border px-2 py-1 text-sm font-medium md:text-base ${
                      isDisabled && status !== "Schedule"
                        ? "cursor-not-allowed bg-gray-200 bg-opacity-30"
                        : "bg-white text-black"
                    } `}
                    disabled={isDisabled && status !== "Schedule"}
                  />
                </div>
              </div>
            </div>

            <div className="mt-3">
              <div className="text-sm font-bold md:text-base">
                Display Ads in Auction Room
              </div>
              <div className="mt-4 flex flex-col gap-3 px-4">
                <label className="flex items-center text-sm font-medium md:text-base">
                  <input
                    type="checkbox"
                    checked={isAdsEnabled}
                    onChange={() => !isDisabled && handleAdsToggle()}
                    className={`custom-checkbox mr-2 text-sm md:text-base ${
                      isDisabled ? "cursor-not-allowed bg-gray-200" : ""
                    } ${isAdsEnabled ? "bg-black text-white" : ""}`}
                  />
                  Yes {"  "}
                </label>
                <label className="mb-1 flex items-center text-sm font-semibold md:text-base">
                  <input
                    type="checkbox"
                    checked={!isAdsEnabled && !isCustomAdBanner}
                    onChange={() => !isDisabled && handleAdsToggle()}
                    className={`custom-checkbox mr-2 text-sm md:text-base ${
                      isDisabled ? "cursor-not-allowed bg-gray-200" : ""
                    } ${!isAdsEnabled && !isCustomAdBanner ? "bg-black text-white" : ""}`}
                  />
                  <span className="font-normal">
                    No [ <strong>{noAdsCharge} </strong>Nob Coins ]
                  </span>
                </label>
                <label className="mb-1 flex items-center text-sm font-semibold md:text-base">
                  <input
                    type="checkbox"
                    checked={isCustomAdBanner}
                    onChange={() => !isDisabled && handleCustomAdToggle()}
                    className={`custom-checkbox mr-2 text-sm md:text-base ${
                      isDisabled ? "cursor-not-allowed bg-gray-200" : ""
                    } ${isCustomAdBanner ? "bg-black text-white" : ""}`}
                  />
                  <span className="font-normal">
                    Custom Ad Banner [ <strong>{customAdsCharge} </strong>Nob
                    Coins ]
                  </span>
                </label>
                {isCustomAdBanner && !isDisabled && (
                  <div>
                    <button
                      className="my-1 w-fit rounded-md border border-black px-4 py-2 font-semibold text-black"
                      onClick={() => setShowUploadDialog(true)}
                      disabled={isDisabled}
                    >
                      Upload Ad Banner
                    </button>
                    {auctionAdBanner.name && (
                      <div className="mt-2 flex items-center">
                        <span className="text-sm text-gray-700">
                          {auctionAdBanner.name}
                        </span>
                        {!isDisabled && (
                          <button
                            className="ml-2 font-bold text-red-500"
                            onClick={() =>
                              setAuctionAdBanner({ name: "", url: "" })
                            }
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    )}
                    <div className="mt-3">
                      <label className="block text-sm font-medium text-gray-700 md:text-base">
                        Click on Ad, redirects to website (optional)
                      </label>
                      <input
                        type="text"
                        value={customAdUrl}
                        onChange={(e) => setCustomAdUrl(e.target.value)}
                        className="mt-3 block w-full rounded-sm border border-gray-300 p-2 shadow-sm sm:text-sm"
                        placeholder="Enter URL"
                      />
                    </div>
                  </div>
                )}
                {isCustomAdBanner && isDisabled && (
                  <span className="text-sm text-gray-700">
                    <span className="font-bold">File Uploaded:</span>{" "}
                    {auctionAdBanner.name}
                  </span>
                )}
                {customAdUrl !== "" && isDisabled && isCustomAdBanner &&(
                  <span className="text-sm text-gray-700">
                    <span className="font-bold">URL added:</span>
                    {customAdUrl}
                  </span>
                )}
              </div>
              {showUploadDialog && (
                <UploadAuctionAdImageDialog
                  title="Upload Ad Banner with aspect ratio 4:1"
                  setOpen={setShowUploadDialog}
                  setBanner={setBanner}
                />
              )}
            </div>

            <div className="mt-3">
              <div className="text-sm font-bold md:text-base">
                Live Nob Chat
              </div>
              <div className="mt-4 flex flex-col gap-3 px-4">
                <label className="flex items-center text-sm font-medium md:text-base">
                  <input
                    type="checkbox"
                    checked={isChatEnabled}
                    onChange={() => !isDisabled && handleChatsToggle()}
                    className={`custom-checkbox mr-2 text-sm md:text-base ${
                      isDisabled ? "cursor-not-allowed bg-gray-200" : ""
                    } ${isChatEnabled ? "bg-black text-white" : ""}`}
                  />
                  Enable
                </label>
                <label className="mb-1 flex items-center text-sm font-medium md:text-base">
                  <input
                    type="checkbox"
                    checked={!isChatEnabled}
                    onChange={() => !isDisabled && handleChatsToggle()}
                    className={`custom-checkbox mr-2 text-sm md:text-base ${
                      isDisabled ? "cursor-not-allowed bg-gray-200" : ""
                    } ${!isChatEnabled ? "bg-black text-white" : ""}}`}
                  />
                  <span className="font-normal">
                    Disable [ <strong>{disableChatCharge} </strong>Nob Coins ]
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Users */}

          {auction?.visibility ==="private" && (
            <div className="mx-4 mt-4 border-t border-gray-300 p-2 py-4">
              <AuctionUsers auction={auction} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AuctionHistory;