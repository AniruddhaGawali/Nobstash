import axiosInstance from "@/api/axios";
import React, { useState } from "react";
import { toast } from "sonner";

const Create = () => {
  const [id, setId] = useState("");
  const [productInfo, setproductInfo] = useState(null);
  const getProductInfo = async () => {
    try {
      await axiosInstance
        .get(`affiliation/getProductInfo/${id}`)
        .then((res) => {
          setproductInfo(res.data);
        });
    } catch (error) {
      console.log(error);
      toast.error(error.response.data);
    }
  };
  const handleAffilate = async () => {
    try {
      await axiosInstance
        .post(`/referral/generate/${productInfo._id}`)
        .then((res) => {
          console.log(res.data);
        });
      toast.success("Affiliation created Successfully");
      setproductInfo(null);
      setId("");
    } catch (error) {
      console.log(error);
      toast.error(error.response.data);
    }
  };

  return (
    <div className="m-2 font-sans md:m-6">
      <div className="mb-2 border-black">
        <div className="mb-4 flex items-center">
          <label className="w-32 font-normal">Enter ID</label>
          <input
            type="text"
            placeholder="ABCD1234"
            value={id}
            onChange={(e) => {
              if (e.target.value.length === 0) {
                setproductInfo(null);
              }
              setId(e.target.value);
            }}
            className="w-52 rounded border border-black p-1 focus:outline-none"
          />
        </div>
      </div>
      {productInfo === null && (
        <button
          className="cursor-pointer rounded bg-black px-4 py-2 text-white"
          onClick={() => getProductInfo()}
        >
          Next
        </button>
      )}

      {productInfo && (
        <>
          <div className="mb-4 flex items-center border-t-[1.5px] border-black pt-4">
            <label className="w-32 font-normal">Product/Service</label>
            <input
              type="text"
              value={productInfo.Title}
              className="w-52 rounded border border-gray-300 bg-gray-300 p-1 focus:outline-none"
              readOnly
            />
          </div>
          <div className="mb-4 flex items-center">
            <label className="w-32 font-normal">Commission</label>
            <input
              type="text"
              value={productInfo?.commission}
              className="w-52 rounded border border-gray-300 bg-gray-300 p-1 focus:outline-none"
              readOnly
            />
          </div>
          <button
            className="rounded bg-black px-4 py-2 text-white"
            onClick={() => handleAffilate()}
          >
            Affiliate
          </button>
        </>
      )}
    </div>
  );
};

export default Create;
