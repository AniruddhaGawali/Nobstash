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
import { Button } from "@/components/ui/button";

const AdminChatSettlementHome = () => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("Live Chat");
  const [status, setStatus] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const endpoint =
          filter === "Live Chat" ? "/chat/live/admin" : "/chat/private/admin";
        const response = await axiosInstance.get(endpoint);
        const data =
          filter === "Live Chat"
            ? response.data.auctions
            : response.data.receivers;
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
      filtered = filtered.filter((item) =>
        item.Timestamps.some((timestamp) => timestamp.adminApproval === status),
      );
    }

    if (searchTerm) {
      const key = filter === "Live Chat" ? "AuctionId" : "userName";
      filtered = filtered.filter((item) =>
        item[key].toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (fromDate || toDate) {
      filtered = filtered.filter((item) =>
        item.Timestamps.some((timestamp) => {
          const sendTime = new Date(timestamp.sendTime);
          const isAfterFromDate = fromDate
            ? sendTime >= new Date(fromDate)
            : true;
          const isBeforeToDate = toDate ? sendTime <= new Date(toDate) : true;
          return isAfterFromDate && isBeforeToDate;
        }),
      );
    }

    setFilteredItems(filtered);
  }, [status, searchTerm, fromDate, toDate, items]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (value) => {
    setFilter(value);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
  };

  const handleFromDateChange = (e) => {
    setFromDate(e.target.value);
  };

  const handleToDateChange = (e) => {
    setToDate(e.target.value);
  };

  const handleItemClick = (item) => {
    navigate(
      `/admin/settlement/chat/${filter.toLowerCase().includes(" ") ? filter.toLowerCase().split(" ")[0] : filter.toLowerCase()}/${item._id}`,
      { state: { item } },
    );
  };

  return (
    <div className="mt-4 px-4">
      <div className="text-xl font-bold">Chat Settlement</div>
      <div className="mb-2 mt-4 flex w-full justify-between">
        <div className="flex space-x-2">
          <Select
            onValueChange={handleFilterChange}
            value={filter}
            className="w-full"
          >
            <SelectTrigger className="w-full md:w-auto">
              <SelectValue placeholder="Filter by Chat Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Live Chat">Live Chat</SelectItem>
              <SelectItem value="Private Chat">Private Chat</SelectItem>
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
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="initiated">Initiated</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <Search size={24} className="text-gray-400" />
          <Input
            placeholder="Search by ID or Username"
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full border-none outline-none placeholder:font-medium placeholder:text-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
        <div className="flex space-x-2">
          <Input
            type="date"
            value={fromDate}
            onChange={handleFromDateChange}
            className="w-full border-gray-300 shadow-sm sm:text-sm"
          />
          <Input
            type="date"
            value={toDate}
            onChange={handleToDateChange}
            className="w-full border-gray-300 shadow-sm sm:text-sm"
          />
        </div>
      </div>
      {filteredItems.length === 0 ? (
        <div className="mt-4 text-center">No links added. Add some!</div>
      ) : (
        filteredItems.map((item) => (
          <div
            key={item._id}
            className="mt-3 flex cursor-pointer items-center justify-between rounded-lg border px-4 py-2 shadow"
            onClick={() => handleItemClick(item)}
          >
            <div>{filter === "Live Chat" ? item.AuctionId : item.userName}</div>
          </div>
        ))
      )}
    </div>
  );
};

export default AdminChatSettlementHome;
