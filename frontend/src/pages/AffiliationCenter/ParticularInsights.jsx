import axiosInstance from "@/api/axios";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import BarGraph from "@/components/Graph/BarGraph";
import { formatter } from "@/lib/currencyFormatter";

const ParticularInsights = () => {
  const [referral, setReferral] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [bids, setBids] = useState([]);
  const { id } = useParams();
  const [revenue, setrevenue] = useState(0);
  const getReferralInfo = async () => {
    try {
      const res = await axiosInstance.get(
        `/referral/getParticularReferralInfo/${id}`,
      );
      setReferral(res.data);
    } catch (error) {
      console.error("Error fetching referral info:", error);
    } finally {
      setLoading(false);
    }
  };
  const getsuccessfullBids = async () => {
    try {
      await axiosInstance
        .get(`/referral/getSuccesfullreferralBids/${id}`)
        .then((res) => {
          setBids(res.data);
        });
    } catch (error) {
      console.log(error);
    }
  };
  const calculateRevenue = (bids) => {
    let revenue = 0;
    for (const b of bids) {
      let t = Math.round((referral?.productId?.commission * b.bidAmount) / 100);
      revenue += t;
    }
    return revenue;
  };

  useEffect(() => {
    getReferralInfo();
    getsuccessfullBids();
  }, []);
  useEffect(() => {
    setrevenue(calculateRevenue(bids));
  }, [bids]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex min-h-screen px-2 py-2">
      <div className="w-full rounded-lg bg-white px-2 py-2 text-xs md:px-4 md:py-2 md:text-base">
        <div className="mb-4 flex flex-row items-center justify-between border-b pb-2">
          <span className="text-lg font-bold md:text-xl">
            AID: {referral?.AffiliationID}
          </span>
          <button className="mt-2 rounded bg-black px-2 py-1 text-white md:mt-0 md:px-4 md:py-2">
            {referral?.Status}
          </button>
        </div>
        <div className="mb-4 flex flex-col md:flex-row">
          <div className="w-full md:w-2/3 md:pr-4">
            <div className="mb-4 flex w-full flex-col items-center md:flex-row">
              <label className="w-full font-normal md:w-40">AuctionId</label>
              <input
                type="text"
                value={referral?.productId?.AuctionId}
                className="mt-2 w-full rounded border border-gray-300 bg-gray-300 p-2 focus:outline-none md:mt-0"
                readOnly
              />
            </div>
            <div className="mb-4 flex w-full flex-col items-center md:flex-row">
              <label className="w-full font-normal md:w-40">
                Product/Service
              </label>
              <input
                type="text"
                value={referral?.productId?.Title}
                className="mt-2 w-full rounded border border-gray-300 bg-gray-300 p-2 focus:outline-none md:mt-0"
                readOnly
              />
            </div>
            <div className="mb-4 flex w-full flex-col items-center md:flex-row">
              <label className="w-full font-normal md:w-40">Commission</label>
              <input
                type="text"
                value={referral?.productId?.commission}
                className="mt-2 w-full rounded border border-gray-300 bg-gray-300 p-2 focus:outline-none md:mt-0"
                readOnly
              />
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between border-t pt-4 md:flex-row">
          <div className="mb-2 w-full rounded-md bg-white p-2 text-center shadow-md md:mb-0 md:w-1/3">
            <span className="block text-base font-medium md:text-lg">
              Visits: {referral?.visits?.length || 0}
            </span>
          </div>
          <div className="mx-0 mb-2 w-full rounded-md bg-white p-2 text-center shadow-md md:mx-2 md:mb-0 md:w-1/3">
            <span className="block text-base font-medium md:text-lg">
              Successful Purchases: {bids.length}
            </span>
          </div>
          <div className="w-full rounded-md bg-white p-2 text-center shadow-md md:w-1/3">
            <span className="block text-base font-medium md:text-lg">
              Revenue: Rs.{revenue}/-
            </span>
          </div>
        </div>
        <div className="mt-6">
          <div className="mb-4 flex flex-col items-center md:flex-row">
            <label className="w-full text-base font-semibold md:w-28 md:text-lg">
              Analytics
            </label>
            <select className="mt-2 w-full rounded border border-gray-300 p-2 md:mt-0 md:w-48">
              <option value="visits">Visits</option>
              <option value="purchases">Purchases</option>
              <option value="revenue">Revenue</option>
            </select>
          </div>
          <div className="mb-4 flex items-center gap-2 md:flex-row">
            <label className="w-full text-xs font-semibold md:w-28 md:text-lg">
              From Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-2 w-full rounded border border-gray-300 p-2 md:mt-0 md:w-48"
            />
            <label className="mt-2 w-full text-xs font-semibold md:ml-4 md:mt-0 md:w-28 md:text-lg">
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
          data={referral?.visits}
          startDate={startDate}
          endDate={endDate}
          timezone="Asia/Kolkata"
        />
      </div>
    </div>
  );
};

export default ParticularInsights;
