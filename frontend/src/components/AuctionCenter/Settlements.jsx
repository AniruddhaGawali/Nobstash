import React, { useEffect, useState } from "react";
import useAuth from "@/redux/dispatch/useAuth";
import axiosInstance from "@/api/axios";
import { useNavigate, Link } from "react-router-dom";
import SAuction from "@/pages/SettlementsCenter/SAuction";

const Settlements = () => {
  const [show, setshow] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  const [Auctions, setAuctions] = useState([]);
  const [auction, setauction] = useState(null);
  const [selectedImageURL, setSelectedImageURL] = useState("");
  const { auth } = useAuth();
  const HostId = auth.user.id;
  const navigate = useNavigate();
  const isAuctionEnded = (auction) => {
    const now = new Date();
    const endDate = new Date(auction?.EndDate);
    return now > endDate;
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

  return (
    <>
      {show ? (
        <SAuction a={auction} />
      ) : (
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
                      if (true) {
                        setshow(true);
                        setauction(a);
                      }
                    }}
                  >
                    <div className="flex justify-center">
                      <img
                        src={a.imageURL}
                        alt="Oil Painting"
                        className="h-60 w-60 cursor-pointer rounded-lg border object-fill md:h-auto md:w-60"
                        onClick={() => handleImageClick(a.imageURL)}
                      />
                    </div>

                    <div className="mt-4 flex flex-1 flex-col justify-between md:ml-4 md:mt-0">
                      <div className="flex-1">
                        <h2 className="text-lg font-semibold">
                          <span className="font-bold">{a.Title}</span>
                        </h2>
                        <p className="text-gray-600">{a.description}</p>

                        <div className="mt-5">
                          Auction ID:{" "}
                          <span className="font-bold">{a.AuctionId}</span>
                        </div>
                        <div className="text-sm md:text-base">
                        Auction Type:{" "}
                        <span className="font-bold">{a.visibility==="public" ? "Public Auction": (a.visibility==="private" ? "Private Auction": (a.visibility==="restricted" ? "Restricted Public Auction":"Offline Record"))}</span>
                        </div>
                      </div>
                      <button className="mt-4 rounded border border-black bg-white px-4 py-2 shadow hover:bg-gray-800 hover:text-white">
                        {a.Status}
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
            <>Host Auctions</>
          )}
        </div>
      )}
    </>
  );
};

export default Settlements;
