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

const AdminProfileVerificationHome = () => {
  const [socials, setSocials] = useState([]);
  const [filteredSocials, setFilteredSocials] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("userName");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSocials = async () => {
      try {
        const response = await axiosInstance.get("/user/socials");
        setSocials(response.data.socials);
        setFilteredSocials(response.data.socials);
      } catch (error) {
        console.error("Error fetching socials:", error);
      }
    };

    fetchSocials();
  }, []);

  useEffect(() => {
    let filtered = [...socials];

    if (filter !== "all") {
      filtered = filtered.filter(social => social.status === filter);
    }

    if (searchTerm) {
      filtered = filtered.filter(social =>
        social.userName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (sort === "userName") {
      filtered.sort((a, b) => a.userName.localeCompare(b.userName));
    } else if (sort === "status") {
      filtered.sort((a, b) => a.status.localeCompare(b.status));
    }

    setFilteredSocials(filtered);
  }, [filter, searchTerm, sort, socials]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (value) => {
    setFilter(value);
  };

  const handleSortChange = (value) => {
    setSort(value);
  };

  const handleUserClick = (social) => {
    navigate(`/admin/socials/${social._id.toString()}`, { state: { social } });
  };

  return (
    <div className="mt-4 px-4">
      <div className="flex items-center gap-4 border-b-2 border-black px-2 py-1">
        <div className="text-xl font-bold">Profile Verification</div>
        <div className="mb-2 mt-4 flex w-full justify-between">
          <div className="flex space-x-2">
            <Select onValueChange={handleFilterChange} value={filter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select onValueChange={handleSortChange} value={sort}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="userName">Name</SelectItem>
                <SelectItem value="status">Status</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex w-full items-center gap-1 rounded-md border-2 px-2">
              <Search size={24} className="text-gray-400" />
              <Input
                placeholder="Search by Username"
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full border-none outline-none placeholder:font-medium placeholder:text-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
            <Button>Search</Button>
          </div>
        </div>
      </div>
      {filteredSocials.map((social) => (
        <div
          key={social._id}
          className="mt-3 flex items-center justify-between rounded-lg border px-4 py-2 shadow cursor-pointer"
          onClick={() => handleUserClick(social)}
        >
          <div>{social.userName}</div>
          <div>{social.status}</div>
        </div>
      ))}
    </div>
  );
};

export default AdminProfileVerificationHome;
