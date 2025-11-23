import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import NotAuthenticated from "@/components/NotAuthenticated";
import { MdOutlineQuestionMark } from "react-icons/md";
import { toast, Toaster } from "sonner";
import Carousel from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";

const AuctionRegister = () => {
  const { id: auctionID } = useParams();
  const { auth, isAuthenticated } = useAuth();
  const [userId, setUserId] = useState("");
  const [iStates, setIStates] = useState([]);
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [address, setAddress] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [hostName, setHostName] = useState("");
  const [randomBidderID, setRandomBidderID] = useState(false);
  const [sameAsUserName, setSameAsUserName] = useState(false);
  const [agreement, setAgreement] = useState(false);
  const [auctionDetails, setAuctionDetails] = useState(null);
  const [userName, setUserName] = useState("");
  const [buttonDisplay, setButtonDisplay] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [tooltip, setTooltip] = useState(null);
  const [existing, setexisting] = useState([]);
  const [images, setImages] = useState([]);
  const [blockedUsers, setblockedUsers] = useState(null);
  const [userisAllowed, setuserIsallowed] = useState(false);
  const [availableCoins, setAvailableCoins] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    if (auth.user) {
      setUserId(auth.user.id);
      setUserName(auth.user.userName);
    }
  }, [auth]);
  useEffect(() => {
    getHostBlockedusersDetails();
  }, [auctionDetails]);
  const getAuctionDetails = async () => {
    try {
      const res = await axiosInstance.get(`/auctions/${auctionID}`);
      setAuctionDetails(res.data);
      setHostName(res.data.HostName);
      if (!res.data.Users.includes(userId)) {
        setButtonDisplay(true);
      }
      // Extract and set the states from auctionDetails.Location
      const states = res.data.Location.map((loc) => ({
        value: loc.value,
        label: loc.label,
      }));
      setIStates(states);
      setuserIsallowed(res.data.allowedUsers.includes(auth.user.id));
      if (auth.user.id === res.data.HostId) {
        setuserIsallowed(true);
      }
    } catch (error) {
      console.log(error);
      toast.failure(error.response.data);
      // alert("Error in getting auction details");
    }
  };
  const getExistingBIdder = async () => {
    try {
      await axiosInstance
        .get(`/bidder/getExistingBidder/${auctionID}`)
        .then((res) => {
          setexisting(res.data);
          if (res.data.length != 0) {
            setState(res.data[0].State);
            setPincode(res.data[0].Pincode);
            setAddress(res.data[0].Address);
            setMobileNumber(res.data[0].MobileNo);
            setEmail(res.data[0].Email);
            setAgreement(true);
            if (res.data[0].BidderId === "random") {
              setRandomBidderID(true);
            } else {
              setSameAsUserName(true);
            }
          }
        });
    } catch (error) {
      console.log(error);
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
    if (auctionDetails) {
      if (auctionDetails.visibility === "private") {
        if (!userisAllowed) {
          navigate(`/home-bidding/notallowed/${auctionID}`);
        }
      }
    }
  }, [auctionDetails]);

  const formSubmit = async () => {
    try {
      let b_id,bidder_Emd,emd_Percent;
      if (sameAsUserName) {
        b_id = "username";
      } else if (randomBidderID) {
        b_id = "random";
      }
      if (auctionDetails?.emdPrivilege==="all"){ bidder_Emd= true}else{bidder_Emd= false}
      if (auctionDetails?.emdPrivilege==="all"){ emd_Percent= auctionDetails?.emdPercent}else{emd_Percent=100}
      const data = {
        uid: userId,
        username: userName,
        state: state,
        pincode: pincode,
        address: address,
        mobilenumber: mobileNumber,
        email: email,
        bidderid: b_id,
        nobFees: auctionDetails?.NobFees,
        anonymousFees: auctionDetails?.AnonymousFees,
        bidderEmd: bidder_Emd,
        emdPercent: emd_Percent,
        auctionType: auctionDetails?.visibility,
      };
      const res = await axiosInstance.post(`/bids/register/${auctionID}`, {
        data,
      });
      console.log(res);
      setIsLoading(false); // Stop loading
      navigate(`/home-bidding/${auctionDetails._id}`); // Navigate only after response is received
    } catch (error) {
      console.log(error);
      setIsLoading(false); // Stop loading in case of error
      // alert("Error in registering bid");
      toast.error(error.response.data);
    }
  };

  useEffect(() => {
    getAuctionDetails();
    getExistingBIdder();
    fetchBalance();
  }, []);

  useEffect(() => {
    const validateForm = () => {
      return (
        state &&
        pincode &&
        address &&
        mobileNumber &&
        email &&
        (randomBidderID || sameAsUserName) &&
        agreement
      );
    };
    setIsFormValid(validateForm());
  }, [
    state,
    pincode,
    address,
    mobileNumber,
    email,
    randomBidderID,
    sameAsUserName,
    agreement,
  ]);

  const validateForm = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const newErrors = {};

    if (pincode.length !== 6) {
      newErrors.pincode = "Pincode must be 6 digits";
    }
    if (mobileNumber.length !== 10) {
      newErrors.mobileNumber = "Mobile number must be 10 digits";
    }
    if (!emailRegex.test(email)) {
      newErrors.email = "Invalid email address";
    }
    if (!randomBidderID && !sameAsUserName) {
      newErrors.bidderID = "Please select one";
    }
    if (!agreement) {
      newErrors.agreement = "Please agree to the terms and conditions";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      if (checkifuserinblockList(blockedUsers, auth.user.id)) {
        toast.error("Host has blocked you");
        return;
      }
      setIsLoading(true); // Start loading
      formSubmit();
    } else {
    }
  };

  const handleRandomBidderIDChange = (e) => {
    setRandomBidderID(e.target.checked);
    if (e.target.checked) {
      setSameAsUserName(false);
    }
  };

  const handleSameAsUserNameChange = (e) => {
    setSameAsUserName(e.target.checked);
    if (e.target.checked) {
      setRandomBidderID(false);
    }
  };

  const handleQuestionClick = (text) => {
    setTooltip(text);
  };
  const closeTooltip = () => {
    setTooltip(null);
  };

  if (!isAuthenticated) {
    return <NotAuthenticated />;
  }

  const handleWheel = (e) => {
    e.preventDefault();
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
    }
  };
  const getHostBlockedusersDetails = async () => {
    try {
      await axiosInstance
        .get(`/user/getHostBlockuserDetails/${auctionDetails?.HostId}`)
        .then((res) => {
          // console.log(res.data);
          setblockedUsers(res.data);
        });
    } catch (error) {
      console.log(error);
    }
  };
  const checkifuserinblockList = (Users, id) => {
    return Users.includes(id);
  };

  return (
    <div className="p-4 sm:px-8 md:px-16">
      {/* Heading */}
      <div className="w-full pb-2">
        {auctionDetails && (
          <>
            <div className="mb-2 border-b border-black py-2 text-lg font-medium">
              <p className="ml-6">
                Auction ID: <strong>{auctionDetails.AuctionId}</strong>
              </p>
            </div>
            <div className="mb-4 flex flex-col justify-between md:flex-row">
              <div className="items-top mt-4 flex w-full flex-row items-center justify-start gap-2 sm:items-start">
                <div className="sm:5/12 mr-3 w-5/12 lg:w-2/12">
                  {" "}
                  <Carousel images={auctionDetails.imageURL} />
                </div>

                <div className="items-top flex flex-col gap-1 md:gap-2">
                  <div>
                    <h2 className="break-words text-lg font-bold md:text-2xl">
                      {auctionDetails.Title}
                    </h2>
                    <p className="break-words text-sm text-gray-600 md:text-lg">
                      {auctionDetails.description}
                    </p>
                  </div>

                  <p className="text-sm md:text-lg">
                    Auction Type:<strong> {auctionDetails.visibility==="public" ? "Public Auction": (auctionDetails.visibility==="private" ? "Private Auction": (auctionDetails.visibility==="restricted" ? "Restricted Public Auction":"Offline Record"))}</strong>
                  </p>
                  <p className="text-sm md:text-lg">
                    Reserve Price:
                    <strong> Rs. {auctionDetails.reserved_price}/-</strong>
                  </p>
                  <p className="text-sm md:text-lg">
                    Quantity: <strong> {auctionDetails.Quantity}</strong>
                  </p>
                </div>
              </div>
            </div>
            <div className="items-left flex flex-col md:flex-1 md:flex-row md:gap-8">
              <div className="mb-4 flex-wrap md:flex md:w-[75%]">
                <div className="mb-2 mr-2 w-full text-sm md:text-lg">
                  <span className="font-normal md:text-lg">
                    Serviceable Locations:{" "}
                  </span>
                  <span className="py-1 font-bold md:px-3">
                    {auctionDetails.Location.length === 36
                      ? "All Over India"
                      : auctionDetails.Location.map((a) => a.value).join(", ")}
                  </span>
                </div>
              </div>
              <div className="flex w-full items-center gap-3 pb-2 text-sm md:w-[25%] md:pb-0 md:text-lg">
                <div className="ml-2 flex w-full flex-col justify-center gap-2">
                  {auctionDetails?.Provenance && (
                    <div
                      className="cursor-pointer rounded-lg border border-gray-200 p-1 text-center text-sm font-semibold shadow-md md:text-base"
                      onClick={() =>
                        window.open(auctionDetails?.Provenance, "_blank")
                      }
                    >
                      Provenance
                    </div>
                  )}
                  {auctionDetails?.Condition && (
                    <div
                      className="cursor-pointer rounded-lg border border-gray-200 p-1 text-center text-sm font-semibold shadow-md md:text-base"
                      onClick={() =>
                        window.open(auctionDetails?.Condition, "_blank")
                      }
                    >
                      Condition(s)
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="mt-4">
        {/* Auction ID */}

        {/* Delivery Address */}
        <div className="mt-4 text-lg font-bold">Delivery / Billing / Registration Address</div>
        <div className="mt-4 text-xs font-normal">
          make sure your delivery location is in serviceable locations
        </div>

        {/* State */}
        <div className="mb-2 mt-2 flex flex-col items-center md:ml-8 md:flex-row">
          <label className="block w-full font-medium md:w-2/12">State</label>
          <div className="mt-2 w-full md:w-6/12">
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-400 p-1"
              required
              readOnly={existing.length}
            >
              <option value="">Select State</option>
              {iStates.map((state) => (
                <option key={state.value} value={state.value}>
                  {state.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Pincode */}
        <div className="mb-2 flex flex-col items-center md:ml-8 md:flex-row">
          <label className="block w-full font-medium md:w-2/12">Pincode</label>
          <input
            type="number"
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
            min="1"
            value={pincode}
            onChange={(e) => {
              setPincode(e.target.value);
            }}
            placeholder="Pincode"
            className="mt-2 w-full rounded-md border border-gray-300 p-1 px-2 md:w-6/12"
            required
            readOnly={existing.length}
          />
        </div>
        {errors.pincode && (
          <div className="ml-4 font-bold text-red-500 sm:ml-8">
            {errors.pincode}
          </div>
        )}

        {/* Address */}
        <div className="mb-2 flex flex-col items-center md:ml-8 md:flex-row">
          <label className="block w-full font-medium md:w-2/12">Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Complete Address, include your name"
            className="mt-2 w-full rounded-md border border-gray-300 p-1 px-2 md:w-6/12"
            required
            readOnly={existing.length}
          />
        </div>

        {/* Mobile Number */}
        <div className="mb-2 flex flex-col items-center md:ml-8 md:flex-row">
          <label className="block w-full font-medium md:w-2/12">
            Mobile Number
          </label>
          <input
            type="number"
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
            min={1}
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            placeholder="Mobile Number"
            className="mt-2 w-full rounded-md border border-gray-300 p-1 px-2 md:w-6/12"
            required
            readOnly={existing.length}
          />
        </div>
        {errors.mobileNumber && (
          <div className="ml-4 font-bold text-red-500 sm:ml-8">
            {errors.mobileNumber}
          </div>
        )}

        {/* Email */}
        <div className="mb-2 flex flex-col items-center md:ml-8 md:flex-row">
          <label className="block w-full font-medium md:w-2/12">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className={`mt-2 w-full rounded-md border border-gray-300 p-1 px-2 md:w-6/12`}
            required
            readOnly={existing.length}
          />
        </div>

        {errors.email && (
          <div className="ml-4 font-bold text-red-500 sm:ml-8">
            {errors.email}
          </div>
        )}

        {/* Bidder ID */}
        <div className="mt-4 flex items-center gap-4">
          <div className="text-lg font-bold">Profile Visibility</div>
          {randomBidderID || sameAsUserName ? null : (
            <span className="text-sm font-normal text-gray-500"></span>
          )}
        </div>
        <span className="text-sm font-normal text-gray-500">
          Set your visibitity in bidding page, top bidder list. If you set
          profile visibility as public, everyone can view your username in top
          bidders list.
        </span>
        <div className="mb-4 flex flex-col items-center md:ml-8 md:flex-row">
          <div className="mt-2 w-full md:w-6/12">
            <div className="mb-2 flex items-center">
              <input
                type="checkbox"
                className="custom-checkbox mr-2"
                checked={randomBidderID}
                onChange={handleRandomBidderIDChange}
              />
              <span className="font-normal">
                Anonymous [ <strong>{auctionDetails?.AnonymousFees} </strong>Nob
                Coins ]
              </span>
              <MdOutlineQuestionMark
                className="ml-2 cursor-pointer text-gray-500"
                onClick={() =>
                  handleQuestionClick(
                    "Nobody can view your profile from Bidding Page",
                  )
                }
              />
            </div>
            <div className="mt-2 flex items-center">
              <input
                type="checkbox"
                className="custom-checkbox mr-2"
                checked={sameAsUserName}
                onChange={handleSameAsUserNameChange}
              />
              <span className="font-normal">
                Public [ <strong>{auctionDetails?.NobFees} </strong>Nob Coins
                ]
              </span>
              <MdOutlineQuestionMark
                className="ml-2 cursor-pointer text-gray-500"
                onClick={() =>
                  handleQuestionClick(
                    "Anyone can view your profile from Bidding Page",
                  )
                }
              />
            </div>
          </div>
        </div>
        <div className="mb-2 border-b border-black py-2 text-lg font-medium"></div>
        {/* Agreement */}
        <div className="items-top mb-4 mt-3 flex flex-col md:ml-8 md:flex-row">
          <div className="mt-2 w-full md:w-6/12">
            <div className="flex items-center">
              <input
                type="checkbox"
                className="custom-checkbox mr-2"
                checked={agreement}
                onChange={(e) => setAgreement(e.target.checked)}
              />
              <span className="pl-2 font-normal">
                I agree{" "}
                <a
                  href={"/#/terms-and-policies"}
                  className="border-b border-black font-medium"
                >
                  Terms of Service & Conditions
                </a>{" "}
                and{" "}
                <a
                  href={"/#/terms-and-policies"}
                  className="border-b border-black font-medium"
                >
                  Privacy Policies
                </a>
              </span>
            </div>
          </div>
        </div>

        {/* Message from Seller */}
        <div className="mb-4 flex flex-col items-center md:ml-8 md:flex-row">
          <label className="block w-full font-medium md:w-2/12">
            Message from Host
          </label>
          <input
            type="text"
            placeholder="display message given by seller/host (*not an input field)"
            disabled
            value={auctionDetails?.MessagetoBidders}
            className="mt-2 w-full cursor-not-allowed rounded-md border border-gray-300 bg-gray-100 p-1 px-2 font-semibold text-black opacity-50 md:w-6/12"
          />
        </div>

        {/* Register Button */}

        {buttonDisplay ? (
          <button
            onClick={() => existing.length == 0 && handleSubmit()}
            className={`mt-2 flex h-14 w-full items-center text-center justify-center rounded-md p-1 font-bold md:ml-9 md:inline-block md:w-fit md:px-6 ${
              isFormValid && !isLoading
                ? "cursor-pointer bg-black text-white"
                : "cursor-not-allowed bg-gray-300 text-black"
            }`}
            disabled={!isFormValid || isLoading}
          >
            {existing.length > 0 ? (
              <>Already Registered</>
            ) : (
              <>
                {isLoading
                  ? "Registering..."
                  : `${sameAsUserName ? `Use ${auctionDetails?.NobFees} Nob Coin(s) and Register` : `Use ${auctionDetails?.AnonymousFees} Nob Coin(s) and Register`}`}
              </>
            )}
          </button>
        ) : (
          <div
            className="mt-2 hidden h-14 w-full cursor-pointer items-center justify-center rounded-md bg-black p-2 font-bold text-white md:flex md:w-2/12"
            onClick={() => navigate("/")}
          >
            Already Registered (Start Bidding)
          </div>
        )}

        {isFormValid ? null : (
          <div className="ml-4 font-bold text-red-500 sm:ml-8">
            Please fill all the fields
          </div>
        )}

        {(
          <>
            <div className="text-center my-2 md:ml-9">Nob Coins balance: <span className="text-center text-lg font-bold">{availableCoins} N</span></div>
            <div className="text-center my-2 md:ml-9">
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
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="max-w-md rounded bg-white p-6 shadow-lg">
            <div className="flex justify-end">
              <button
                onClick={closeTooltip}
                className="text-gray-500 transition duration-150 text-xl ease-in-out hover:text-gray-900"
              >
                &times;
              </button>
            </div>
            <p className="text-gray-700">{tooltip}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuctionRegister;