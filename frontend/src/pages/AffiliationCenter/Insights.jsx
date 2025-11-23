import axiosInstance from "@/api/axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Insights = () => {
  const [aid, setAid] = useState("XXXXXX123456");
  const [productId, setProductId] = useState("XXXX1234");
  const [product, setProduct] = useState("Shirt oversized");
  const [commission, setCommission] = useState("2%");
  const [referrals, setreferrals] = useState([]);
  const navigate = useNavigate();
  const getAllreferrals = async () => {
    try {
      await axiosInstance.get("/referral/getAllreferral").then((res) => {
        setreferrals(res.data);
      });
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    getAllreferrals();
  }, []);
  return (
    <div className="flex w-[90%] flex-col gap-4">
      {referrals.length > 0 ? (
        <>
          {referrals.map((r) => (
            <div
              className="flex w-full flex-col rounded-lg bg-white p-6 shadow-lg md:flex-row"
              key={r._id}
            >
              <div className="w-full pr-4 text-xs md:w-[80%] md:text-sm lg:text-lg">
                <div className="mb-4">
                  <span className="font-bold">AID: {r.AffiliationID}</span>
                </div>
                <div className="mb-4 flex items-center">
                  <label className="w-32 font-normal md:mr-2">Product ID</label>
                  <input
                    type="text"
                    value={r.productId.AuctionId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="w-[70%] rounded border-gray-300 bg-gray-300 p-1 focus:outline-none md:p-2"
                    readOnly
                  />
                </div>
                <div className="mb-4 flex items-center">
                  <label className="w-32 font-normal md:mr-2">
                    Product/Service
                  </label>
                  <input
                    type="text"
                    value={r.productId.Title}
                    onChange={(e) => setProduct(e.target.value)}
                    className="w-[70%] rounded border-gray-300 bg-gray-300 p-1 focus:outline-none md:p-2"
                    readOnly
                  />
                </div>
                <div className="mb-4 flex items-center">
                  <label className="w-32 font-normal md:mr-2">Commission</label>
                  <input
                    type="text"
                    value={commission}
                    onChange={(e) => setCommission(e.target.value)}
                    className="w-[70%] rounded border-gray-300 bg-gray-300 p-1 focus:outline-none md:p-2"
                    readOnly
                  />
                </div>
              </div>
              <div className="flex w-full justify-evenly gap-1 text-xs md:w-[20%] md:flex-col md:justify-center md:text-sm lg:text-lg">
                <button className="mb-4 rounded bg-black p-2 text-white">
                  {r.Status}
                </button>
                <button
                  onClick={() =>
                    navigate(`/affiliation-center/insights/${r._id}`)
                  }
                  className="mb-4 rounded border border-black p-2 text-black"
                >
                  Insights
                </button>
              </div>
            </div>
          ))}
        </>
      ) : (
        <>No Affiliation by you</>
      )}
    </div>
  );
};

export default Insights;
