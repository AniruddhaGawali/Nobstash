import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "@/api/axios";


const BrDatarow = ({ r , a }) => {
  const navigate = useNavigate();
  const [showAddress, setShowAddress] = useState(false);
  const [aNobFees, setNobFees]=useState(0);

  const getNobFees = async () => {
    try {
      const res = await axiosInstance.get(`/auctions/${r.auctionID}`);
      setNobFees(res.data.NobFees);
      //console.log(res.data.NobFees);
   
      
    } catch (error) {
      console.error(error);
      // alert("Error in getting auction details");
    }
  };
  useEffect(()=> {getNobFees()})

  function convertToIST(dateString) {
    const date = new Date(dateString);
    const istDate = new Date(date.getTime());
    const day = String(istDate.getDate()).padStart(2, "0");
    const month = String(istDate.getMonth() + 1).padStart(2, "0");
    const year = istDate.getFullYear();
    const hours = String(istDate.getHours()).padStart(2, "0");
    const minutes = String(istDate.getMinutes()).padStart(2, "0");
    const formattedDateTime = `${day}/${month}/${year} ${hours}:${minutes}`;
    return formattedDateTime;
  }
  return (
    <tr className="text-sm font-medium">
      <td className="px-4 py-2 text-center">
        <div className="flex flex-col">
          {r?.BidderRegistrationId}
          <span className="text-xs font-thin">{convertToIST(r.createdAt)}</span>
        </div>
      </td>
      <td className="px-2 py-2 text-center cursor-pointer" onClick={() => navigate(`/profile/${r.userName}`)}>{r.userName}</td>
      <td className="px-2 py-2">
        <div className="rounded-lg border-[1.5px] border-black p-2">
          <div
            className="flex cursor-pointer justify-around rounded-lg"
            onClick={() => setShowAddress(!showAddress)}
          >
            <p>{r.BidderId === "random" ? "Anonymous" : "Public"} +</p>
          </div>
          {showAddress && (
            <div className="mt-2 border-t-[1.5px] border-black bg-white p-2">
              <div>RegID: {r.BidderRegistrationId}</div>
              <strong >Delivery Address</strong>
              <div>
                {r.Address} , {r.State} , {r.Pincode},
                username:{r.userName},
                Mobile:{r.MobileNo},
                Email:{r.Email}
              </div>
            </div>
          )}
        </div>
      </td>
      <td className="px-2 py-2 text-center">
        {r.BidderId === "random" ? <>0</> : <>{a.NobFees}</>}
      </td>
      <td className="py-2 text-center text-sm">
        {r.BidderId === "random" ? <>Rs.0/-</> : <>Rs.{a.NobFees * 10}/-</>}
      </td>
      <td className="px-4 py-2 text-center">
        {r.BidderId === "random" ? (
          <>Rs.0/-</>
        ) : (
          <>Rs.{a.NobFees * 10 - (30 * a.NobFees * 10) / 100}/-</>
        )}
      </td>
    </tr>
  );
};

export default BrDatarow;
