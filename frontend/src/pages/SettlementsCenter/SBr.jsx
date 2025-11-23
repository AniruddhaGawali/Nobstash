import React, { useEffect, useState } from "react";
import painting from "../../assets/painting.jpg";
import useAuth from "@/redux/dispatch/useAuth";
import axiosInstance from "@/api/axios";
import { useNavigate } from "react-router-dom";
import ParticularBr from "./ParticularBr";
const SBr = () => {
  const [show, setshow] = useState(false);
  const [Auctions, setAuctions] = useState([]);
  const [auction, setauction] = useState(null);
  const { auth } = useAuth();
  const HostId = auth.user.id;
  const navigate = useNavigate();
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
        <ParticularBr a={auction} />
      ) : (
        <div className="">
          {Auctions.length !== 0 ? (
            <>
              {Auctions.map((a) => {
                return (
                  <div
                    key={a._id}
                    className="my-4 flex min-h-[300px] w-full max-w-2xl cursor-pointer flex-col overflow-hidden rounded-lg border bg-white p-4 font-sans shadow-md md:flex-row" // Added min-h-[300px] for consistent height
                    onClick={() =>  {
                      setshow(true);
                      setauction(a);
                    }}
                  >
                    <div className="flex justify-center">
                      <img
                        src={a.imageURL}
                        alt=""
                        className="h-60 w-60 cursor-pointer rounded-lg border object-fill md:h-auto md:w-60"
                    
                      />
                    </div>
                    <div className="mt-4 flex flex-1 flex-col justify-top md:ml-4 md:mt-0">
                      <div className="flex-1">
                        <h2 className="text-lg font-semibold">
                          <span className="font-bold">{a.Title}</span>
                        </h2>
                        <p className="text-gray-600">{a.description}</p>

                        <div className="mt-5">
                          Auction ID: <span className="font-bold"> {a.AuctionId}</span>
                        </div>
                      </div>
                      <button className="mt-4 rounded border border-black bg-white px-4 py-2 shadow hover:bg-gray-800 hover:text-white">
                        {a.Status}
                      </button>
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <>Host auctions</>
          )}
        </div>
      )}
    </>
  );
};

export default SBr;
