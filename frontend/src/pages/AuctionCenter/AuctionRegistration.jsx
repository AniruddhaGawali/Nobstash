import axiosInstance from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const AuctionRegistration = () => {
  const { id } = useParams();
  const { auth } = useAuth();
  const navigate = useNavigate();
  const [openIndex, setOpenIndex] = useState(null);
  const [bidders, setBidders] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBy, setFilterBy] = useState("bidderId");
  const [visibilityFilter, setVisibilityFilter] = useState("All");
  const [isUnauthorized, setIsUnauthorized] = useState(false);
  const [emdStatus, setEmdStatus] = useState({});
  const [emdPrivilege, setEmdPrivilege] = useState("");

  const getBidders = async () => {
    try {
      const res = await axiosInstance.get(
        `bidder/getAllBiddersofAuction/${id}`,
      );
      setBidders(res.data);

      const emdStatusMap = {};
      res.data.forEach((bidder) => {
        emdStatusMap[bidder._id] = bidder.bidderEmd || false;
      });
      setEmdStatus(emdStatusMap);
    } catch (error) {
      console.log(error);
    }
  };

  const getAuctionDetails = async () => {
    try {
      const res = await axiosInstance.get(`/auctions/${id}`);
      if (res.data.HostId !== auth.user.id) {
        setIsUnauthorized(true);
        return;
      }
      setEmdPrivilege(res.data.emdPrivilege);
      if (res.data.emdPrivilege === "all") {
        const allTrueStatus = {};
        res.data.bidders.forEach(bidder => {
          allTrueStatus[bidder._id] = true;
        });
        setEmdStatus(allTrueStatus);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const toggleOpen = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleFilterChange = (e) => {
    setFilterBy(e.target.value);
  };

  const handleVisibilityFilter = (filter) => {
    setVisibilityFilter(filter);
  };

  const handleEmdToggle = async (bidderId) => {
    try {
      const newStatus = !emdStatus[bidderId];
      setEmdStatus((prevStatus) => ({
        ...prevStatus,
        [bidderId]: newStatus,
      }));

      await axiosInstance.post(`/bidder/updateBidderEmdStatus/${id}`, {
        bidderId,
        bidderEmdStatus: newStatus,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const filteredBidders = bidders.filter((bidder) => {
    const matchesSearchQuery =
      filterBy === "bidderId"
        ? bidder?.BidderRegistrationId.toLowerCase().includes(
            searchQuery.toLowerCase(),
          )
        : bidder?.userName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesVisibilityFilter =
      visibilityFilter === "All" ||
      (visibilityFilter === "Public" && bidder?.BidderId !== "random") ||
      (visibilityFilter === "Anonymous" && bidder?.BidderId === "random") ||
      (visibilityFilter === "EMD Enabled" && emdStatus[bidder._id]);

    return matchesSearchQuery && matchesVisibilityFilter;
  });

  useEffect(() => {
    getAuctionDetails();
    getBidders();
  }, []);

  return (
    <>
      {isUnauthorized ? (
        <div
          className="flex h-full w-full items-center justify-center"
          style={{ height: "calc(100vh - 100px)" }}
        >
          <div className="unauthorized-page w-full max-w-md rounded-lg bg-white p-10 text-center shadow-lg">
            <h1 className="mb-6 text-3xl font-bold text-red-600">
              Access Denied
            </h1>
            <button
              className="rounded-md bg-black px-6 py-2 text-white transition duration-300 hover:bg-gray-800"
              onClick={() => navigate("/")}
            >
              Go to Home
            </button>
          </div>
        </div>
      ) : (
        <div className="mx-auto w-full px-4 py-4 sm:px-8">
          <h1 className="mb-4 text-lg font-bold sm:text-xl">
            Registered Bidders
          </h1>

          {/* Search and Filter */}
          <div className="mb-4 flex flex-col gap-4 text-xs sm:flex-row md:text-sm">
            <input
              type="text"
              placeholder={`Search by ${filterBy}`}
              className="w-full rounded-md border p-2 sm:flex-grow"
              value={searchQuery}
              onChange={handleSearch}
            />
            <select
              className="w-full rounded-md border p-2 sm:w-auto"
              value={filterBy}
              onChange={handleFilterChange}
            >
              <option value="bidderId">Bidder ID</option>
              <option value="username">Username</option>
            </select>
          </div>

          {/* Filter Buttons */}
          <div className="mb-4 flex gap-2 text-xs sm:gap-3 md:text-sm">
            <button
              className={`w-full rounded-md px-4 py-2 sm:w-auto ${
                visibilityFilter === "All"
                  ? "bg-slate-700 text-white"
                  : "bg-gray-200"
              }`}
              onClick={() => handleVisibilityFilter("All")}
            >
              All
            </button>
            <button
              className={`w-full rounded-md px-4 py-2 sm:w-auto ${
                visibilityFilter === "Anonymous"
                  ? "bg-slate-700 text-white"
                  : "bg-gray-200"
              }`}
              onClick={() => handleVisibilityFilter("Anonymous")}
            >
              Anonymous
            </button>
            <button
              className={`w-full rounded-md px-4 py-2 sm:w-auto ${
                visibilityFilter === "Public"
                  ? "bg-slate-700 text-white"
                  : "bg-gray-200"
              }`}
              onClick={() => handleVisibilityFilter("Public")}
            >
              Public
            </button>
            <button
              className={`w-full rounded-md px-4 py-2 sm:w-auto ${
                visibilityFilter === "EMD Enabled"
                  ? "bg-slate-700 text-white"
                  : "bg-gray-200"
              }`}
              onClick={() => handleVisibilityFilter("EMD Enabled")}
            >
              Dynamic EMD Enabled
            </button>
          </div>

          {/* Bidders List */}
          <div className="space-y-2">
            {filteredBidders.map((bidder, index) => (
              <div key={bidder._id} className="rounded-md border">
                <button
                  className="flex w-full items-center justify-between bg-gray-100 p-2 text-left text-sm hover:bg-gray-200 sm:text-base"
                  onClick={() => toggleOpen(index)}
                >
                  <span>
                    {index + 1}. {bidder?.BidderRegistrationId}
                  </span>
                  <span>{openIndex === index ? "▲" : "▼"}</span>
                </button>
                {openIndex === index && (
                  <div className="bg-white p-4 text-sm sm:text-base">
                    <p>
                      Profile Visibility:{" "}
                      <strong>
                        {bidder?.BidderId === "random" ? "Anonymous" : "Public"}
                      </strong>
                    </p>
                    <p>
                      Username: <strong>{bidder?.userName}</strong>
                    </p>
                    <p>
                      Delivery Address:
                      <strong>
                        {" "}
                        {bidder?.Address} , {bidder?.State},{" "}
                        {bidder?.Pincode}.
                      </strong>
                    </p>
                    <p>
                      Email: <strong>{bidder?.Email}</strong>
                    </p>
                    <p>
                      Mob: <strong>{bidder?.MobileNo}</strong>
                    </p>
                    {emdPrivilege === "selected" && (
                      <div className="mt-4 flex items-center">
                        <input
                          type="checkbox"
                          checked={emdStatus[bidder._id] || false}
                          onChange={() => handleEmdToggle(bidder._id)}
                          className="mr-2 custom-checkbox"
                        />
                        <label className="mr-4">
                          {emdStatus[bidder._id]
                            ? "Dynamic EMD is Enabled"
                            : "Enable Dynamic EMD?"}
                        </label>
                        <button
                          onClick={() => handleEmdToggle(bidder._id)}
                          className={`rounded-md px-4 py-2 ${
                            emdStatus[bidder._id]
                              ? "bg-gray-500 text-white"
                              : "bg-[#525252] font-semibold text-white"
                          }`}
                        >
                          {emdStatus[bidder._id] ? "Disable" : "Enable"}
                        </button>
                      </div>
                    )}
                    {emdPrivilege === "all" && (
                      <p className="mt-4 text-green-500">
                        Dynamic EMD is enabled for all bidders.
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default AuctionRegistration;
