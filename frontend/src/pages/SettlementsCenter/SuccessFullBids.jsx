import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
import React, { useEffect, useState } from "react";
import painting from "../../assets/painting.jpg";
import { Link, useNavigate } from "react-router-dom";
import BidsCard from "@/components/SettleMents/SuccesfullBidsCard";
import SBid from "./SBid";
const SuccessFullBids = () => {
  const { auth } = useAuth();
  const HostId = auth.user.id;
  const [isModalOpen, setModalOpen] = useState(false);
  const [auctions, setAuctions] = useState([]);
  const [auction, setauction] = useState(null);
  const [userInfo, settuserInfo] = useState(null);
  const navigate = useNavigate();
  const [show, setshow] = useState(false);
  const isAuctionEnded = (auction) => {
    const now = new Date();
    const endDate = new Date(auction?.EndDate);
    return now > endDate;
  };
  const handleImageClick = () => {
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const getBidInfo = async () => {
    try {
      await axiosInstance
        .get(`/auctions/getauctionofBids/${auth.user.id}`)
        .then((res) => {
          setAuctions(res.data);
        });
    } catch (error) {
      alert("Error in getting BidInfo");
    }
  };
  const getUserInfo = async () => {
    try {
      await axiosInstance.get(`/user/getUser/${auth.user.id}`).then((res) => {
        settuserInfo(res.data);
      });
    } catch (error) {
      alert("error in getting user info");
    }
  };

  useEffect(() => {
    getBidInfo();
    getUserInfo();
  }, []);

  return (
    <>
      {show ? (
        <SBid a={auction} />
      ) : (
        <div className="">
          {auctions.length !== 0 ? (
            <>
              {auctions.map((a) => {
                const auctionEnded = isAuctionEnded(a);
                return (
                  <div
                    onClick={() => {
                      if (auctionEnded) {
                        setshow(true);
                        setauction(a);
                      }
                    }}
                  >
                    <BidsCard
                      a={a}
                      auctionEnded={auctionEnded}
                      userInfo={userInfo}
                    />
                  </div>
                );
              })}
            </>
          ) : (
            <>NO Succesfull Bids</>
          )}
        </div>
      )}
    </>
  );
};

export default SuccessFullBids;
