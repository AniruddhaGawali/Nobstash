import axiosInstance from "@/api/axios";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const AdminAuctionSettlements = () => {
  const { id } = useParams();
  const [showAddress, setShowAddress] = useState(false);
  const [bid, setBid] = useState(null);
  const [iPayout, setiPayout] = useState(false);
  const [bankData, setbankdata] = useState(null);
  const getBidInfo = async () => {
    try {
      await axiosInstance.get(`/bids/admin/getSingleBid/${id}`).then((res) => {
        console.log(res.data);
        setBid(res.data);
      });
    } catch (error) {
      console.log(error);
    }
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
  const settleAmount = async () => {
    try {
      await axiosInstance
        .post(`/bids/admin/updateBidsPayoutStatustoInitiated/${id}`)
        .then((res) => {
          console.log(res.data);
          getBidInfo();
        });
    } catch (error) {
      console.log(error);
    }
  };
  const completePayout = async () => {
    try {
      await axiosInstance
        .post(`/bids/admin/updateBidsPayoutStatustoSuccessful/${id}`)
        .then((res) => {
          console.log(res.data);
          getBidInfo();
        });
    } catch (error) {
      console.log(error);
    }
  };
  const getBankdata = async () => {
    try {
      axiosInstance.get(`/kyc/bank/${bid?.auctionID?.HostId}`).then((res) => {
        setbankdata(res.data);
        console.log(res.data);
      });
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    getBidInfo();
  }, []);
  return (
    <div className="m-2 flex flex-col">
      <div className="mb-2 border-b border-black py-2 text-lg font-medium">
        <p className="ml-6">
          <strong>Auction Settlements</strong>
        </p>
      </div>
      {bid?.BidsPayoutStatus === "Pending" ? (
        <>
          <div className="rounded-lg pt-4 md:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div className="items-top flex flex-row md:flex-row">
                <div className="aspect-1">
                  <img
                    src={bid?.auctionID?.imageURL}
                    alt="Painting"
                    className="mr-4 h-24 w-24 object-fill md:h-36 md:w-36"
                  />
                </div>

                <div>
                  <h2 className="text-md cursor-pointer break-words font-normal">
                    <span className="cursor-pointer break-words text-xl font-semibold">
                      {bid?.auctionID?.Title} by {bid?.auctionID?.HostName}
                    </span>
                  </h2>
                  <p className="break-words">{bid?.auctionID?.description}</p>
                  <p>
                    Closed :{" "}
                    <span className="font-bold">
                      {" "}
                      {new Date(bid?.auctionID?.EndDate).toDateString()}
                      {" , "}
                      {new Date(bid?.auctionID?.EndDate).toLocaleTimeString()}
                    </span>
                  </p>
                  <p>
                    Auction ID:{" "}
                    <span className="font-bold">
                      {bid?.auctionID?.AuctionId}
                    </span>
                  </p>
                </div>
                <div className="text-sm md:text-base">
                  Auction Type:{" "}
                  <span className="font-bold">{bid?.auctionID?.visibility==="public" ? "Public Auction": (bid?.auctionID?.visibility==="private" ? "Private Auction": (bid?.auctionID?.visibility==="restricted" ? "Restricted Public Auction":"Offline Record"))}</span>
                </div>
              </div>
              {iPayout == false && (
                <div>
                  <button
                    className="rounded border border-black px-4 py-2 font-semibold text-black md:flex"
                    onClick={() => {
                      setiPayout(true);
                      getBankdata();
                    }}
                  >
                    Initiate Payout
                  </button>
                </div>
              )}
            </div>
            {/* <div className="mb-6"></div> */}
            {iPayout === false ? (
              <div className="w-full overflow-x-auto">
                <table className="w-full bg-white">
                  <thead className="border-y border-gray-300 font-semibold">
                    <tr className="w-full items-center justify-center text-center">
                      <th className="w-40 px-4 py-2">Bid Number</th>
                      <th className="px-4 py-2">Allotted Quantity</th>
                      <th className="px-4 py-2 text-center">Bid Price</th>
                      <th className="w-32 px-4 py-2">Status</th>
                      <th className="w-40 px-4 py-2">Bidder ID</th>
                      <th className="px-4 py-2">BID Value</th>
                      <th className="px-4 py-2 text-center">
                        Payout after Commissions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="font-[500]">
                    <tr className="items-center justify-center text-sm font-medium">
                      <td className="items-center justify-center px-4 py-2 text-center">
                        <div className="flex flex-col">
                          {bid?.BidId}
                          <span className="items-center justify-center text-sm font-thin">
                            {convertToIST(bid?.createdAt)}
                          </span>
                        </div>
                      </td>
                      <td className="px-2 py-2 text-center">
                        {bid?.AllotedQuantity}
                      </td>
                      <td className="items-center justify-center px-2 py-2 text-center">
                        Rs.{bid?.bidAmount}/-
                      </td>
                      <td className="px-2 py-2 text-center">
                        {bid?.DeliveryStatus}
                      </td>
                      <td className="justify-between py-2 text-center text-sm">
                        <div className="justify-between rounded-lg border border-black p-2">
                          <div
                            className="flex cursor-pointer justify-center rounded-lg"
                            onClick={() => setShowAddress(!showAddress)}
                          >
                            <p>
                              {bid?.BidderId === "random"
                                ? bid?.BidderRegistrationId
                                : bid?.userName}{" "}
                              +
                            </p>
                          </div>
                          {showAddress && (
                            <div className="mt-2 justify-around border-t border-black bg-white p-2">
                              <strong>Delivery Address</strong>
                              <div>{bid?.Address} , </div>
                              <div>{bid?.State} ,</div>
                              <div>{bid?.Pincode}, </div>
                              <div>username: {bid?.userName},</div>
                              <div>
                                Mobile No : {bid?.MobileNo}, Email:{bid?.Email}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-2 text-center">
                        Rs.{bid?.bidAmount * bid?.AllotedQuantity}/-
                      </td>
                      <td className="flex flex-col justify-center px-4 py-10 text-center">
                        <p>
                          Rs.
                          {bid?.bidAmount * bid?.AllotedQuantity -
                            (bid?.auctionID?.commission *
                              bid?.bidAmount *
                              bid?.AllotedQuantity) /
                              100}
                          /-
                        </p>

                        <p className="text-xs text-gray-600">
                          [{bid?.BidsPayoutStatus}]
                        </p>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : bankData ? (
              bankData.response.data.account_exists ? (
                <div className="flex w-full flex-col border-t">
                  <div className="flex w-full flex-col rounded-lg bg-white p-6 md:flex-row">
                    <div className="w-full pr-4 text-xs md:w-[80%] md:text-sm lg:text-lg">
                      <div className="mb-4 flex items-center">
                        <label className="w-32 font-normal md:mr-2">IFSC</label>
                        <input
                          type="text"
                          value={bankData?.ifsc}
                          className="w-[70%] rounded border-gray-300 bg-gray-300 p-1 focus:outline-none md:p-2"
                          readOnly
                        />
                      </div>
                      <div className="mb-4 flex items-center">
                        <label className="w-32 font-normal md:mr-2">
                          Account No
                        </label>
                        <input
                          type="text"
                          value={bankData?.account_number}
                          className="w-[70%] rounded border-gray-300 bg-gray-300 p-1 focus:outline-none md:p-2"
                          readOnly
                        />
                      </div>
                      <div className="mb-4 flex items-center">
                        <label className="w-32 font-normal md:mr-2">
                          Account Name
                        </label>
                        <input
                          type="text"
                          value={bankData?.response.data.name_at_bank}
                          className="w-[70%] rounded border-gray-300 bg-gray-300 p-1 focus:outline-none md:p-2"
                          readOnly
                        />
                      </div>
                    </div>
                    <div className="flex w-full justify-evenly gap-1 text-xs md:w-[20%] md:flex-col md:justify-center md:text-sm lg:text-lg">
                      <button className="mb-4 rounded border border-black p-1 text-black md:p-2">
                        Amount: Rs.
                        {bid?.bidAmount * bid?.AllotedQuantity -
                          (bid?.auctionID?.commission *
                            bid?.bidAmount *
                            bid?.AllotedQuantity) /
                            100}
                        /-
                      </button>
                    </div>
                  </div>
                  <button
                    className="mb-4 w-[30%] rounded border border-black bg-black p-1 text-white md:p-2"
                    onClick={() => {
                      settleAmount();
                    }}
                  >
                    Settle Rs.
                    {bid?.bidAmount * bid?.AllotedQuantity -
                      (bid?.auctionID?.commission *
                        bid?.bidAmount *
                        bid?.AllotedQuantity) /
                        100}
                    /-
                  </button>
                </div>
              ) : (
                <div className="mt-4 w-full text-center text-gray-500">
                  KYC Remarks: {bankData.remarks}. Contact user.
                </div>
              )
            ) : (
              <div className="flex w-full flex-col border-t p-4">
                <p>KYC of this user does not exist</p>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="rounded-lg pt-4 md:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div className="items-top flex flex-row md:flex-row">
                <div className="aspect-1">
                  <img
                    src={bid?.auctionID?.imageURL}
                    alt="Painting"
                    className="mr-4 h-24 w-24 object-fill md:h-36 md:w-36"
                  />
                </div>

                <div>
                  <h2 className="text-md cursor-pointer break-words font-normal">
                    <span className="cursor-pointer break-words text-xl font-semibold">
                      {bid?.auctionID?.Title} by {bid?.auctionID?.HostName}
                    </span>
                  </h2>
                  <p className="break-words">{bid?.auctionID?.description}</p>
                  <p>
                    Closed :{" "}
                    <span className="font-bold">
                      {" "}
                      {new Date(bid?.auctionID?.EndDate).toDateString()}
                      {" , "}
                      {new Date(bid?.auctionID?.EndDate).toLocaleTimeString()}
                    </span>
                  </p>
                  <p>
                    Auction ID:{" "}
                    <span className="font-bold">
                      {bid?.auctionID?.AuctionId}
                    </span>
                  </p>
                </div>
              </div>

              <div>
                <button className="rounded border border-black px-4 py-2 font-semibold text-black md:flex">
                  {bid?.BidsPayoutStatus}
                </button>
              </div>
            </div>
            {/* <div className="mb-6"></div> */}
            <div className="w-full overflow-x-auto">
              <table className="w-full bg-white">
                <thead className="border-y border-gray-300 font-semibold">
                  <tr className="w-full items-center justify-center text-center">
                    <th className="w-40 px-4 py-2">Bid Number</th>
                    <th className="px-4 py-2">Allotted Quantity</th>
                    <th className="px-4 py-2 text-center">Bid Price</th>
                    <th className="w-32 px-4 py-2">Status</th>
                    <th className="w-40 px-4 py-2">Bidder ID</th>
                    <th className="px-4 py-2">BID Value</th>
                    <th className="px-4 py-2 text-center">
                      Payout after Commissions
                    </th>
                  </tr>
                </thead>
                <tbody className="font-[500]">
                  <tr className="items-center justify-center text-sm font-medium">
                    <td className="items-center justify-center px-4 py-2 text-center">
                      <div className="flex flex-col">
                        {bid?.BidId}
                        <span className="items-center justify-center text-sm font-thin">
                          {convertToIST(bid?.createdAt)}
                        </span>
                      </div>
                    </td>
                    <td className="px-2 py-2 text-center">
                      {bid?.AllotedQuantity}
                    </td>
                    <td className="items-center justify-center px-2 py-2 text-center">
                      Rs.{bid?.bidAmount}/-
                    </td>
                    <td className="px-2 py-2 text-center">
                      {bid?.DeliveryStatus}
                    </td>
                    <td className="justify-between py-2 text-center text-sm">
                      <div className="justify-between rounded-lg border border-black p-2">
                        <div
                          className="flex cursor-pointer justify-center rounded-lg"
                          onClick={() => setShowAddress(!showAddress)}
                        >
                          <p>
                            {bid?.BidderId === "random"
                              ? bid?.userID?.UserId
                              : bid?.userName}{" "}
                            +
                          </p>
                        </div>
                        {showAddress && (
                          <div className="mt-2 justify-around border-t border-black bg-white p-2">
                            <strong>Delivery Address</strong>
                            <div>{bid?.Address} , </div>
                            <div>{bid?.State} ,</div>
                            <div>{bid?.Pincode}, </div>
                            <div>
                              username:
                              {bid?.userName},
                            </div>
                            <div>
                              Mobile No : {bid?.MobileNo}, Email:{bid?.Email}
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-center">
                      Rs.{bid?.bidAmount * bid?.AllotedQuantity}/-
                    </td>
                    <td className="flex flex-col justify-center px-4 py-10 text-center">
                      <p>
                        Rs.
                        {bid?.bidAmount * bid?.AllotedQuantity -
                          (bid?.auctionID?.commission *
                            bid?.bidAmount *
                            bid?.AllotedQuantity) /
                            100}
                        /-
                      </p>

                      <p className="text-xs text-gray-600">
                        [{bid?.BidsPayoutStatus}]
                      </p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            {bid?.BidsPayoutStatus !== "Successful" && (
              <button
                className="mb-4 w-[20%] rounded border border-black bg-black p-1 text-white md:p-2"
                onClick={() => {
                  completePayout();
                }}
              >
                Complete
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminAuctionSettlements;
