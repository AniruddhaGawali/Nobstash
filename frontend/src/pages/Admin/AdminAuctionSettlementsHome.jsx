import React, { useEffect, useState } from "react";
import axiosInstance from "@/api/axios";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
const AdminAuctionSettlementHome = () => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("Auction");
  const [status, setStatus] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const endpoint =
          filter == "Auction"
            ? "bids/admin/getBids"
            : "/bidder/admin/getAuctions";
        const response = await axiosInstance.get(endpoint);
        const data = response.data;
        setItems(data);
        setFilteredItems(data);
      } catch (error) {
        console.error(`Error fetching ${filter}:`, error);
      }
    };

    fetchItems();
  }, [filter]);
  useEffect(() => {
    let filtered = [...items];
    if (status !== "all") {
      if (filter === "Auction") {
        filtered = filtered.filter((item) => item.BidsPayoutStatus === status);
      } else {
        filtered = filtered.filter(
          (item) => item.RegistrationPayoutStatus === status,
        );
      }
    }
    if (searchTerm) {
      const key = filter === "Auction" ? "auctionID.AuctionId" : "AuctionId";
      filtered = filtered.filter((item) => {
        if (key === "auctionID.AuctionId") {
          return (
            item.auctionID &&
            item.auctionID.AuctionId &&
            item.auctionID.AuctionId.toLowerCase().includes(
              searchTerm.toLowerCase(),
            )
          );
        }
        return (
          item.AuctionId &&
          item.AuctionId.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }

    setFilteredItems(filtered);
  }, [status, searchTerm, items, filter]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (value) => {
    setFilter(value);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
  };

  return (
    <div className="mt-4 px-4">
      <div className="text-xl font-bold">Auction Bids Settlement</div>
      <div className="mb-2 mt-4 flex w-full justify-between">
        <div className="flex w-full gap-4">
          <Select
            onValueChange={handleFilterChange}
            value={filter}
            className="w-full"
          >
            <SelectTrigger className="w-full md:w-auto">
              <SelectValue placeholder="Filter by Chat Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Auction">Auction</SelectItem>
              <SelectItem value="Br">Br</SelectItem>
            </SelectContent>
          </Select>
          <Select
            onValueChange={handleStatusChange}
            value={status}
            className="w-full"
          >
            <SelectTrigger className="w-full md:w-auto">
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Initiated">Initiated</SelectItem>
              <SelectItem value="Successful">Successful</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex w-full border border-slate-200 rounded px-1 justify-center items-center">
          <Search size={24} className="text-gray-400" />

          <Input
            placeholder="Search by ID"
            value={searchTerm}
            onChange={handleSearchChange}
            className="border-1 w-full outline-none placeholder:font-medium placeholder:text-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
      </div>
      {filteredItems.length === 0 ? (
        <>
          {filter === "Auction" ? (
            <div className="mt-4 text-center">No bids</div>
          ) : (
            <div className="mt-4 text-center">No Registration</div>
          )}
        </>
      ) : (
        filteredItems.map((item) => (
          <div
            key={item._id}
            className="mt-3 flex cursor-pointer items-center justify-between rounded-lg border px-4 py-2 shadow"
          >
            {filter === "Br" ? (
              <div
                className="flex w-full justify-evenly"
                onClick={() =>
                  navigate(`/admin/settlement/auction/br/${item._id}`)
                }
              >
                <div>
                  <span className="text-sm text-gray-400">Auction Id : </span>
                  {item?.AuctionId}
                </div>
                <div>{item?.RegistrationPayoutStatus}</div>
              </div>
            ) : (
              <div
                className="flex w-full justify-between"
                onClick={() =>
                  navigate(`/admin/settlement/auction/bids/${item._id}`)
                }
              >
                <div>
                  <span className="text-sm text-gray-400">Auction Id : </span>
                  {item?.auctionID?.AuctionId}
                </div>
                <div>
                  <span className="text-sm text-gray-400">
                    Bid Number(ID) :{" "}
                  </span>{" "}
                  {item?.BidId}
                </div>
                <div>{item?.BidsPayoutStatus}</div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default AdminAuctionSettlementHome;
