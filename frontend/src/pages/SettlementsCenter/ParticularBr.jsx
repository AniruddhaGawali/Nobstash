import React, { useEffect, useState } from "react";
import painting from "../../assets/painting.jpg";
import { useParams } from "react-router-dom";
import axiosInstance from "@/api/axios";
import BrDatarow from "@/components/SettleMents/BrDatarow";
const ParticularBr = ({ a }) => {
  const [status, setstatus] = useState("");
  const [registrationInfo, setRegistrationInfo] = useState([]);
  const [totalcoins, settotalcoins] = useState(0);

  const getregistartionsInfo = async () => {
    try {
      await axiosInstance
        .get(`/bidder/getRegistrationInfo/${a._id}`)
        .then((res) => {
          //console.log(res.data);
          setRegistrationInfo(res.data);
        });
    } catch (error) {
      console.log(error);
    }
  };
  const isAuctionLive = () => {
    const now = new Date();
    const startDate = new Date(a?.StartDate);

    const endDate = new Date(a?.EndDate);

    if (now > endDate) {
      return "Closed";
    } else if (now >= startDate && now <= endDate) {
      return "Live";
    } else {
      return "Not Started";
    }
  };
  const calculatetotalcoins = () => {
    let total = 0;
    for (const r of registrationInfo) {
      if (r.BidderId == "username") {
        total += a.NobFees;
      }
    }
    return total;
  };
  useEffect(() => {
    getregistartionsInfo();

  }, []);
  useEffect(() => {
    setstatus(isAuctionLive());
    settotalcoins(calculatetotalcoins());
  }, [a, registrationInfo]);
  return (
    <div className="mx-4 rounded-lg p-2 pt-4 md:p-6">
      <div className="mb-6 flex items-center justify-center md:justify-between">
        <div className="flex flex-row items-top justify-center md:flex-row">
          <img
            src={a?.imageURL}
            alt="Painting"
            className="mr-4 h-24 w-24 object-fill md:h-36 md:w-36"
          />
          <div>
            <h2 className="text-xl font-bold">
              {a?.Title}
            </h2>
            <p>{a?.description}</p>
          </div>
        </div>
        <div>
          <button className="hidden rounded border-2 border-black px-4 py-2 font-semibold text-black md:flex">
            {status}
          </button>
        </div>
      </div>
      <div className="mb-3">
        Auction ID:<span className="mb-6 text-lg font-semibold"> {a?.AuctionId}</span>
      </div>
      <div className="mb-2 ">Nob Coins Commission Rate:<span className="font-bold mb-2"> 30%</span></div>
      <div className="overflow-x-auto">
        <table className="w-full bg-white">
          <thead className="border-y border-gray-300 font-semibold">
            <tr className="w-full">
              <th className="px-4 py-2">Registration Details</th>
              <th className="px-4 py-2">Username</th>
              <th className="w-44 px-4 py-2">Profile Visibility</th>
              <th className="w-32 px-4 py-2">
                <div className="font-medium">
                  <p>Nob Coins</p>
                  <p className="text-xs text-gray-600">[Total: {totalcoins}]</p>
                </div>
              </th>
              <th className="w-40 px-4 py-2">
                <div className="font-medium">
                  <p>Nob Coins Worth</p>
                  <p className="text-xs text-gray-600">
                    [Total: Rs.{totalcoins * 10}/-]
                  </p>
                </div>
              </th>
              <th className="px-4 py-2 text-center">
                <div className="font-medium">
                  <p>Payout after Commissions</p>
                  <p className="text-xs text-gray-600">
                    [Total: Rs.{totalcoins * 10 - (30 * totalcoins * 10) / 100}/-]
                  </p>
                  <p className="text-xs text-gray-600">
                    [Payout Status:{a?.RegistrationPayoutStatus}]
                  </p>
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="font-[500]">
            {registrationInfo.length > 0 ? (
              <>
                {registrationInfo.map((r) => (
                  <BrDatarow r={r} a={a} />
                ))}
              </>
            ) : (
              <>No Registrations</>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ParticularBr;
