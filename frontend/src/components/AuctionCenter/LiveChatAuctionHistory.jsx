import React, { useEffect, useState } from "react";
import useAuth from "@/redux/dispatch/useAuth";
import axiosInstance from "@/api/axios";
import LiveChatCard from "@/components/SettleMents/LiveChatCard";
import { useNavigate, Link } from "react-router-dom";

const LiveChatAuctionHistory = () => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [Auctions, setAuctions] = useState([]);
  const [auction, setAuction] = useState(null);
  const [selectedImageURL, setSelectedImageURL] = useState("");
  const [showTable, setShowTable] = useState(false);
  const [status, setstatus] = useState("");

  const { auth } = useAuth();
  const HostId = auth.user.id;
  const navigate = useNavigate();

  const isAuctionEnded = (auction) => {
    const now = new Date();
    const endDateTime = new Date(auction?.EndDate);
    return now > endDateTime;
  };

  const handleImageClick = (imageURL) => {
    setSelectedImageURL(imageURL);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const getAuctionHistory = async () => {
    try {
      await axiosInstance.get(`/auctions/user/${HostId}`).then((res) => {
        setAuctions(res.data);
      });
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getAuctionHistory();
  }, []);

  const isAuctionLive = () => {
    const now = new Date();
    const startDateTime = new Date(auction?.StartDate);
    const endDateTime = new Date(auction?.EndDate);
    if (now > endDateTime) {
      return "Closed";
    } else if (now >= startDateTime && now <= endDateTime) {
      return "Live";
    } else {
      return "Not Started";
    }
  };

  useEffect(() => {
    setstatus(isAuctionLive());
  }, [auction]);

  return (<>
  {showTable?
    <div className="">
      <LiveChatCard auction={auction} status={status} />
    </div>
    :
    <div className="">
      {Auctions.length !== 0 ? (
        <>
          {Auctions.map((a) => {
            const auctionEnded = isAuctionEnded(a);
            return (
              <div
                key={a._id}
                className="my-4 flex min-h-[300px] w-full max-w-2xl cursor-pointer flex-col overflow-hidden rounded-lg border bg-white p-4 font-sans shadow-md md:flex-row" // Added min-h-[300px] for consistent height
                onClick={() => {
                  setShowTable(true);
                  setAuction(a);
                }}
              >
                <img
                  src={a.imageURL}
                  alt="Oil Painting"
                  className="h-60 w-full cursor-pointer rounded-lg border object-fill md:h-auto md:w-60"
                  onClick={() => handleImageClick(a.imageURL)}
                />
                <div className="mt-4 flex flex-1 flex-col justify-between md:ml-4 md:mt-0">
                  <div className="flex-1">
                    <h2 className="text-lg font-semibold">
                      <span className="font-bold">{a.Title}</span>
                    </h2>
                    <p className="text-gray-600">{a.description}</p>
                    <div className="mt-5">
                      Auction ID: <span className="font-bold"> {a.AuctionId}</span>
                    </div>
                  </div>
                  <button className="mt-4 border-black bg-white px-4 py-2 border rounded shadow hover:bg-gray-800 hover:text-white">
                    {a.message.length} Messages found
                  </button>
                </div>
              </div>
            );
          })}
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
              <div className="relative h-4/5 w-4/5 md:h-3/5 md:w-3/5">
                <button
                  className="absolute right-11 top-0 text-4xl font-bold text-white"
                  onClick={handleCloseModal}
                >
                  &times;
                </button>
                <img
                  src={selectedImageURL}
                  alt="Oil Painting"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          )}
        </>
      ) : (
        <>No auctions here</>
      )}
    </div>
    }
  </>
  );
};

export default LiveChatAuctionHistory;
