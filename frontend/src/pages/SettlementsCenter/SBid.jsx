import React, { useEffect, useRef, useState } from "react";
import painting from "../../assets/painting.jpg";
import { useNavigate, useParams } from "react-router-dom";
import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
// import clipText from "@/lib/getClipText";
import { generatePdfFromHtml } from "@/lib/htmltopdf";
const SBid = ({ a }) => {
  const { auth } = useAuth();
  const [bidInfo, setBidInfo] = useState([]);
  const [totalAllotedQuantity, settotalAllotedQuantity] = useState(0);
  const [totalFunds, settotalFunds] = useState(0);
  const [userInfo, settuserInfo] = useState(null);
  const [bidderdata, setBidderdata] = useState(null);
  const navigate = useNavigate();
  // const componentRef = useRef();

  // const handleDownloadPdf = () => {
  //   generatePdfFromHtml(componentRef, "sbid.pdf");
  // };
  const calculateTotalAllotedQuantity = (bidInfo) => {
    let totalQuantity = 0;
    for (const bids of bidInfo) {
      totalQuantity += bids.AllotedQuantity;
    }
    return totalQuantity;
  };
  const calculateTotalFunds = (bidInfo) => {
    let totalfunds = 0;
    for (const bids of bidInfo) {
      totalfunds += bids.AllotedQuantity * bids.bidAmount;
    }
    return totalfunds;
  };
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
  const getBidInfo = async () => {
    try {
      await axiosInstance
        .get(`/bids/getSuccesfullbidsofUserandAuction/${a._id}`)
        .then((res) => {
          setBidInfo(res.data);
          settotalAllotedQuantity(calculateTotalAllotedQuantity(res.data));
          settotalFunds(calculateTotalFunds(res.data));
        });
    } catch (error) {
      alert("Error in getting bid info");
    }
  };
  const isUsername = async () => {
    try {
      await axiosInstance
        .get(`/bidder/getUsernameornot/${a._id}/${auth.user.id}`)
        .then((res) => {
          setBidderdata(res.data);
        });
    } catch (error) {
      console.log(error);
      // alert("in getting username");
    }
  };
  useEffect(() => {
    isUsername();
  }, [a]);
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
    <div className="flex min-h-[80vh] flex-col px-4 py-2">
      <div className="w-full rounded-lg bg-white p-6">
        <div className="mb-1 flex justify-between gap-2 md:flex-row">
          <div className="items-top flex gap-3 md:flex-row">
            <div className="aspect-1">
              <img
                src={a?.imageURL}
                alt="Oil Painting"
                className="h-28 w-28 object-cover md:mr-4"
              />
            </div>

            <div className="flex flex-col gap-2">
              <h2
                className="text-md cursor-pointer break-words font-normal"
                onClick={() => navigate(`/home-bidding/${a?._id}`)}
              >
                <span className="cursor-pointer break-words text-xl font-semibold">
                  {a?.Title}
                </span>{" "}
                by{" "}
                <span className="cursor-pointer break-words text-xl font-semibold">
                  {a?.HostName}
                </span>
              </h2>
              <p className="break-words text-gray-600">{a?.description}</p>
            </div>
          </div>

          <div>
            <span className="text-blank md:text-md hidden rounded border-2 border-black bg-white p-1 text-center text-sm md:inline-block md:px-3 md:py-1">
              {a?.Status}
            </span>
          </div>
        </div>
        <div className="mb-4">
          {bidInfo?.BidderIdtype === "random" ? (
            <p className="font-bold">
              Bidder ID: {bidInfo?.BidderRegistrationId}
            </p>
          ) : (
            <p className="">
              <div>
                Bidder Registration ID:{" "}
                <span className="font-bold">
                  {bidderdata?.BidderRegistrationId}
                </span>{" "}
              </div>
              <div>
                Bidder Profile Visibility: <span className="font-bold">Public</span>{" "}
              </div>
            </p>
          )}
          <p>
            Auction ID: <strong> {a?.AuctionId}</strong>
          </p>
          <p className="">
            Auction Type:<strong> {a?.visibility==="public" ? "Public Auction": (a?.visibility==="private" ? "Private Auction": (a?.visibility==="restricted" ? "Restricted Public Auction":"Offline Record"))}</strong>
          </p>
          <div>
            Delivery Address :
            <span className="text-md font-semibold">
              {" "}
              {bidderdata?.Address} {bidderdata?.Pincode}
            </span>
            <span></span>
          </div>
          <div>
            Contact :{" "}
            <span className="text-md font-semibold">
              {" "}
              {bidderdata?.MobileNo}, {bidderdata?.Email}{" "}
            </span>
            <span></span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full bg-white">
            <thead className="border-y border-gray-300">
              <tr>
                <th className="px-4 py-2">Bid Number</th>
                <th className="px-4 py-2">Bid Quantity</th>
                <th className="px-4 py-2">Bid Price</th>
                {(a?.visibility === "public" || a?.visibility === "private" || a?.visibility === "restricted") && (
                <th className="px-4 py-2">Status</th>)}
                {(a?.visibility === "public" || a?.visibility === "private" || a?.visibility === "restricted") && (
                <th className="px-4 py-2 text-center">OTP</th>)}
                <th className="flex flex-col px-4 py-2">
                  Allotted Quantity
                  <span className="text-sm font-thin">
                    [Total:{totalAllotedQuantity}]
                  </span>
                </th>
                {(a?.visibility === "public" || a?.visibility === "private" || a?.visibility === "restricted") && (
                <th className="px-4 py-2">
                  <div className="flex flex-col">
                    Funds Used
                    <span className="text-sm font-thin">
                      [Total: Rs {totalFunds}/-]
                    </span>
                  </div>
                </th>)}
                {(a?.visibility ==="offline") && (
                <th className="px-4 py-2">
                  <div className="flex flex-col">
                    Bid Value
                    <span className="text-sm font-thin">
                      [Total: Rs {totalFunds}/-]
                    </span>
                  </div>
                </th>)}
              </tr>
            </thead>
            <tbody className="font-[500]">
              {bidInfo.length > 0 ? (
                <>
                  {bidInfo.map((b) => (
                    <tr>
                      <td className="px-4 py-2 text-center">
                        <div className="flex flex-col">
                          {b?.BidId}
                          {(a?.visibility === "public" || a?.visibility === "private" || a?.visibility === "restricted") && (
                          <span className="text-xs font-thin">
                            {convertToIST(b?.createdAt)}
                          </span>)}
                        </div>
                      </td>
                      <td className="px-4 py-2 text-center">{b?.Quantity}</td>
                      <td className="px-4 py-2 text-center">
                        Rs.{b?.bidAmount}/-
                      </td>
                      {(a?.visibility !== "offline") && (
                      <td className="px-4 py-2">
                        <span className="flex items-center justify-center rounded border border-black bg-gray-200 p-1 text-center text-sm">
                          {b?.DeliveryStatus}
                        </span>
                      </td>)}
                      {(a?.visibility === "public" || a?.visibility === "private" || a?.visibility === "restricted") && (
                      <td className="px-4 py-2 text-center">{b?.OTP}</td>)}
                      <td className="px-4 py-2 text-center">
                        <span className="flex items-center justify-center rounded border border-black bg-gray-200 p-1 text-center text-sm">
                          {b?.AllotedQuantity}
                        </span>
                      </td>
                      {(a?.visibility === "public" || a?.visibility === "private" || a?.visibility === "restricted") && (
                      <td className="px-4 py-2 text-center">
                        Rs.{b?.AllotedQuantity * b?.bidAmount}/-
                      </td>)}
                      {(a?.visibility ==="offline") && (
                      <td className="px-4 py-2 text-center">
                        Rs.{b?.AllotedQuantity * b?.bidAmount}/-
                      </td>)}
                    </tr>
                  ))}
                </>
              ) : (
                <>No Winning bids</>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* <button onClick={handleDownloadPdf} className="bg-black p-2 text-white">
        Download PDF
      </button> */}
    </div>
  );
};

export default SBid;
