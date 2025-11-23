import React, { useEffect, useState } from "react";

import axiosInstance from "@/api/axios";

const BaseAd = () => {
  const [adsbanner, setadsBanner] = useState([]);

  const getadsBanner = async (req, res) => {
    try {
      await axiosInstance.get("/ads/latest").then((res) => {
        setadsBanner(res.data);
      });
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
      getadsBanner();
  }, []);

  return (
    <div className="aspect-h-1 aspect-w-4 mb-2 mt-1 flex cursor-pointer items-center justify-center" onClick={adsbanner[0]?.url && (() => window.open(adsbanner[0]?.url))}>
      <img
        src={adsbanner[0]?.image}
        
        alt="ad"
        className="h-full rounded-md border border-black object-fill shadow-md"
      />
      <span className="p-1 pl-2 text-xs font-medium">Ad</span>
    </div>
  );
};

export default BaseAd;
