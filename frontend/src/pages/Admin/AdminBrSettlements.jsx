import axiosInstance from "@/api/axios";
import BrDatarow from "@/components/SettleMents/BrDatarow";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const AdminBrSettlements = () => {
  const { id } = useParams();
  const [registrationInfo, setRegistrationInfo] = useState([]);
  const [totalcoins, settotalcoins] = useState(0);
  const [a, seta] = useState(null);
  const [ipayout, setipayout] = useState(false);
  const [bankData, setbankdata] = useState(null);

  const getauctionDetails = async () => {
    try {
      await axiosInstance.get(`/auctions/${id}`).then((res) => {
        seta(res.data);
      });
    } catch (error) {
      console.log(error);
      alert("error in getting auction details");
    }
  };

  const settleAmount = async () => {
    try {
      await axiosInstance
        .post(`/bidder/admin/updatedRegistrationPayouttoInitiated/${id}`)
        .then((res) => {
          console.log(res.data);
          getauctionDetails();
        });
    } catch (error) {
      console.log(error);
    }
  };

  const getregistartionsInfo = async () => {
    try {
      if (a) {
        await axiosInstance
          .get(`/bidder/getRegistrationInfo/${a._id}`)
          .then((res) => {
            console.log(res.data);
            setRegistrationInfo(res.data);
          });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const getBankdata = async () => {
    try {
      if (a?.HostId) {
        axiosInstance.get(`/kyc/bank/${a.HostId}`).then((res) => {
          setbankdata(res.data);
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const calculatetotalcoins = () => {
    let total = 0;
    for (const r of registrationInfo) {
      if (r.BidderId === "username") {
        total += a.NobFees;
      }
    }
    return total;
  };
  const completePayout = async () => {
    try {
      await axiosInstance
        .post(`/bidder/admin/updatedRegistrationPayouttoSuccessful/${id}`)
        .then((res) => {
          console.log(res.data);
          getauctionDetails();
        });
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    getauctionDetails();
  }, []);

  useEffect(() => {
    if (a) {
      getregistartionsInfo();
    }
  }, [a]);
  useEffect(() => {
    settotalcoins(calculatetotalcoins());
  }, [registrationInfo]);

  return (
    <div className="m-2 flex flex-col">
      <div className="mb-2 border-b border-black py-2 text-lg font-medium">
        <p className="ml-6">
          <strong>Auction Registration Settlements</strong>
        </p>
      </div>
      {a?.RegistrationPayoutStatus === "Pending" ? (
        <>
          <div className="mx-4 rounded-lg p-2 pt-4 md:p-6">
            <div className="mb-6 flex items-center justify-center md:justify-between">
              <div className="items-top flex flex-row justify-center md:flex-row">
                <img
                  src={a?.imageURL}
                  alt="Painting"
                  className="mr-4 h-24 w-24 object-fill md:h-36 md:w-36"
                />
                <div>
                  <h2 className="text-md cursor-pointer break-words font-normal">
                    <span className="cursor-pointer break-words text-xl font-semibold">
                      {a?.Title} by {a?.HostName}
                    </span>
                  </h2>
                  <p className="break-words">{a?.description}</p>
                  <p>
                    Closed :{" "}
                    <span className="font-bold">
                      {new Date(a?.EndDate).toDateString()}
                      {" , "}
                      {new Date(a?.EndDate).toLocaleTimeString()}
                    </span>
                  </p>
                  <p>
                    Auction ID:{" "}
                    <span className="font-bold">{a?.AuctionId}</span>
                  </p>
                </div>
              </div>
              {ipayout === false && (
                <div>
                  <button
                    className="rounded border-2 border-black px-4 py-2 font-semibold text-black md:flex"
                    onClick={() => {
                      setipayout(true);
                      getBankdata();
                    }}
                  >
                    Initiate Payout
                  </button>
                </div>
              )}
            </div>
            {ipayout === false ? (
              <div className="overflow-x-auto">
                <table className="w-full bg-white">
                  <thead className="border-y border-gray-300 font-semibold">
                    <tr className="w-full">
                      <th className="px-4 py-2">Reg Number</th>
                      <th className="px-4 py-2">Username</th>
                      <th className="w-44 px-4 py-2">Bidder ID</th>
                      <th className="w-32 px-4 py-2">
                        <div className="font-medium">
                          <p>Coins</p>
                          <p className="text-xs text-gray-600">
                            [Total:{totalcoins}]
                          </p>
                        </div>
                      </th>
                      <th className="w-40 px-4 py-2">
                        <div className="font-medium">
                          <p>Coins Worth</p>
                          <p className="text-xs text-gray-600">
                            [Total:Rs{totalcoins * 10}/-]
                          </p>
                        </div>
                      </th>
                      <th className="px-4 py-2 text-center">
                        <div className="font-medium">
                          <p>Payout after Commissions</p>
                          <p className="text-xs text-gray-600">
                            [Total:Rs{" "}
                            {totalcoins * 10 - (30 * totalcoins * 10) / 100}
                            /-]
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
                          <BrDatarow key={r._id} r={r} a={a} />
                        ))}
                      </>
                    ) : (
                      <>No Registration in This Auction</>
                    )}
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
                        Amount : Rs.
                        {totalcoins * 10 - (30 * totalcoins * 10) / 100}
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
                    {totalcoins * 10 - (30 * totalcoins * 10) / 100}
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
          <div className="mx-4 rounded-lg p-2 pt-4 md:p-6">
            <div className="mb-6 flex items-center justify-center md:justify-between">
              <div className="items-top flex flex-row justify-center md:flex-row">
                <img
                  src={a?.imageURL}
                  alt="Painting"
                  className="mr-4 h-24 w-24 object-fill md:h-36 md:w-36"
                />
                <div>
                  <h2 className="text-md cursor-pointer break-words font-normal">
                    <span className="cursor-pointer break-words text-xl font-semibold">
                      {a?.Title} by {a?.HostName}
                    </span>
                  </h2>
                  <p className="break-words">{a?.description}</p>
                  <p>
                    Closed :{" "}
                    <span className="font-bold">
                      {new Date(a?.EndDate).toDateString()}
                      {" , "}
                      {new Date(a?.EndDate).toLocaleTimeString()}
                    </span>
                  </p>
                  <p>
                    Auction ID:{" "}
                    <span className="font-bold">{a?.AuctionId}</span>
                  </p>
                </div>
              </div>

              <div>
                <button className="rounded border-2 border-black px-4 py-2 font-semibold text-black md:flex">
                  {a?.RegistrationPayoutStatus}
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full bg-white">
                <thead className="border-y border-gray-300 font-semibold">
                  <tr className="w-full">
                    <th className="px-4 py-2">Reg Number</th>
                    <th className="px-4 py-2">Username</th>
                    <th className="w-44 px-4 py-2">Bidder ID</th>
                    <th className="w-32 px-4 py-2">
                      <div className="font-medium">
                        <p>Coins</p>
                        <p className="text-xs text-gray-600">
                          [Total:{totalcoins}]
                        </p>
                      </div>
                    </th>
                    <th className="w-40 px-4 py-2">
                      <div className="font-medium">
                        <p>Coins Worth</p>
                        <p className="text-xs text-gray-600">
                          [Total:Rs{totalcoins * 10}/-]
                        </p>
                      </div>
                    </th>
                    <th className="px-4 py-2 text-center">
                      <div className="font-medium">
                        <p>Payout after Commissions</p>
                        <p className="text-xs text-gray-600">
                          [Total:Rs{" "}
                          {totalcoins * 10 - (30 * totalcoins * 10) / 100}
                          /-]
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
                        <BrDatarow key={r._id} r={r} a={a} />
                      ))}
                    </>
                  ) : (
                    <>No Registration in This Auction</>
                  )}
                </tbody>
              </table>
            </div>
            {a?.RegistrationPayoutStatus !== "Successful" && (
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

export default AdminBrSettlements;
