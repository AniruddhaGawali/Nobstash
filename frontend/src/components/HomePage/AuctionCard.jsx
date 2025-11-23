/* eslint-disable react-hooks/exhaustive-deps */
import useAuth from "@/redux/dispatch/useAuth";
import { useEffect, useState, memo } from "react";
import { useNavigate } from "react-router";
import {
  createAuctionNotification,
  removeAuctionNotification,
  isNotifiedAuction as isNotifiedApi,
} from "@/api/notificationApi";

import { Button } from "../ui/button";
import clipText from "@/lib/getClipText";

// Timer component
const Timer = memo(({ startDate, endDate }) => {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const distance = startDate > now ? startDate - now : endDate - now;
      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);
      setTimeLeft(
        `${days > 0 ? `${days}d ` : ""} ${hours > 0 ? `${hours}h ` : ""} ${
          minutes > 0 ? `${minutes}m ` : ""
        } ${seconds}s`,
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [startDate, endDate]);

  if (new Date() < startDate) {
    return (
      <div className="bg-gray-200 p-2 text-center">
        <h3 className="text-lg text-gray-500 md:text-xl xl:text-2xl">
          Starts in <span className="font-bold">{timeLeft}</span>
        </h3>
      </div>
    );
  } else if (new Date() > startDate && new Date() < endDate) {
    return (
      <div className="bg-gray-200 p-2 text-center">
        <h3 className="text-lg md:text-xl xl:text-2xl">
          Ends in <span className="font-bold">{timeLeft}</span>
        </h3>
      </div>
    );
  } else {
    return (
      <div className="bg-gray-200 p-2 text-center">
        <h3 className="text-lg font-bold md:text-xl xl:text-2xl">Closed</h3>
      </div>
    );
  }
});

const AuctionCard = ({ auction, showTimer = false }) => {
  const { auth, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [isRegistered, setIsRegistered] = useState(false);
  const [isNotified, setIsNotified] = useState(null);

  const startDate = new Date(auction.StartDate);
  const endDate = new Date(auction.EndDate);

  const getIsNotified = async () => {
    if (isAuthenticated && auth.user && auction.Status === "Hosted") {
      const notified = await isNotifiedApi(auction._id);
      setIsNotified(notified);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      if (auction.Users.includes(auth.user.id)) {
        setIsRegistered(true);
      }
    } else {
      setIsRegistered(false);
    }
  }, [auth.user, auction.Users]);

  useEffect(() => {
    getIsNotified();
  }, [auth.user]);

  const handleNameClick = () => {
    console.log(auction.HostName);
    navigate(`/profile/${auction.HostName}`);
  };

  const handleBidClick = () => {
    if (auth.user) {
      navigate(`/home-bidding/${auction._id}`);
    }
  };

  const handleRegisterClick = () => {
    if (auth.user) {
      navigate(`/auction-register/${auction._id}`);
    } else {
      navigate(`/login`);
    }
  };

  const handleViewClick = () => {
    if (auth.user) {
      navigate(`/home-bidding/${auction._id}`);
    } else {
      navigate(`/login`);
    }
  };

  const handleNotifyClick = async () => {
    if (auth.user) {
      try {
        const notify = await createAuctionNotification(auction._id);
        setIsNotified(notify);
      } catch (e) {
        console.log(e);
        setIsNotified(null);
      }
    }
  };

  const handleUnNotifyClick = async () => {
    if (auth.user && isNotified) {
      try {
        await removeAuctionNotification(isNotified._id);
        setIsNotified(null);
      } catch (e) {
        console.log(e);
      }
    }
  };

  return (
    <div
      className="flex w-full flex-col justify-items-stretch overflow-hidden rounded-lg border bg-white shadow-lg"
      key={auction._id}
    >
      {showTimer && <Timer startDate={startDate} endDate={endDate} />}

      <div
        onClick={handleViewClick}
        className="relative grid h-full cursor-pointer grid-cols-2 justify-between gap-4 p-2"
      >
        <div className="aspect-square mt-2 h-52 w-52 justify-self-center overflow-hidden rounded-lg border max-[425px]:h-44 max-[425px]:w-44 sm:h-56 sm:w-56 md:h-44 md:w-44 lg:h-56 lg:w-56">
          <img
            src={auction.imageURL}
            alt={auction.Title}
            className="h-full w-full rounded-lg object-cover"
          />
        </div>
        <div className="mt-2 flex h-full flex-col justify-between gap-1 px-1">
          <div>
            <h3 className="text-base sm:text-lg md:text-xl">
              <span className="flex break-words font-bold md:hidden">
                {clipText(auction.Title, 20)}
              </span>
              <span className="hidden break-words font-bold md:flex">
                {clipText(auction.Title, 30)}
              </span>{" "}
              by{" "}
              <span
                className="relative z-10 cursor-pointer break-words font-bold hover:underline"
                onClick={handleNameClick}
              >
                {auction.HostName}
              </span>
            </h3>
            <p className="hidden break-words text-sm text-gray-500 lg:block">
              {clipText(auction.description, 300)}
            </p>
            <p className="block break-words text-sm text-gray-500 lg:hidden">
              {clipText(auction.description, 100)}
            </p>
          </div>
          <div className="flex flex-col gap-2 text-sm sm:text-base">
            <p>
              Reserve Price:{" "}
              <span className="font-bold">
                Rs.{Number(auction.reserved_price).toLocaleString("en-IN")}
              </span>
            </p>
            {auction.current_price > 0 && (
              <p>
                Highest Price:{" "}
                <span className="font-bold">
                  Rs.{Number(auction.current_price).toLocaleString("en-IN")}
                </span>
              </p>
            )}
            <div className="text-sm md:text-base">
              Auction Type:{" "}
              <span className="font-bold">{auction.visibility==="public" ? "Public Auction": (auction.visibility==="private" ? "Private Auction": (auction.visibility==="restricted" ? "Restricted Public Auction":"Offline Record"))}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-between gap-5 px-2 py-2">
        {auction.Status !== "Closed" && (
          <>
            {isAuthenticated ? (
              <>
                {startDate < new Date() ? (
                  <>
                    {isRegistered ? (
                      <Button className="h-12 w-full" onClick={handleBidClick}>
                        Bid
                      </Button>
                    ) : (
                      <Button
                        className="h-12 w-full"
                        onClick={handleRegisterClick}
                      >
                        Register
                      </Button>
                    )}
                  </>
                ) : (
                  <>
                    <Button
                      className="h-12 w-full"
                      variant={isNotified != null ? "" : ""}
                      onClick={
                        isNotified
                          ? isRegistered
                            ? handleViewClick
                            : handleRegisterClick
                          : handleNotifyClick
                      }
                    >
                      {isNotified
                        ? isRegistered
                          ? "Registered"
                          : "Register"
                        : "Notify"}
                    </Button>
                  </>
                )}
              </>
            ) : (
              <Button
                className="h-12 w-full"
                onClick={() => navigate("/login")}
              >
                Login to Register
              </Button>
            )}
          </>
        )}

        {isAuthenticated ? (
          <Button
            className="h-12 w-full"
            variant="outline"
            onClick={handleViewClick}
          >
            View
          </Button>
        ) : (
          <Button
            className="h-12 w-full"
            variant="outline"
            onClick={() => navigate("/login")}
          >
            Login to View
          </Button>
        )}
      </div>
    </div>
  );
};

export default AuctionCard;
