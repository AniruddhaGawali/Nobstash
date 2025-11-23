import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router";

import AdminAuctionCard from "@/components/Admin/AuctionCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getNotApprovedAuctions } from "@/api/auctionsApi";
import { toast } from "sonner";

function AdminAuction() {
  const navigate = useNavigate();
  const [auctions, setAuctions] = useState([]);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("descending-startdate");
  const [search, setSearch] = useState("");

  useEffect(() => {
    getNotApprovedAuctions()
      .then((res) => {
        setAuctions(res);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to fetch auctions", {
          action: {
            text: err + ", Raize a ticket",
            onClick: () => {
              navigate("/support");
              toast.dismiss();
            },
          },
        });
      });
  }, []);

  const auctionFilter = (auction) => {
    if (filter === "all") return true;
    const status = auction.Status;
    return status === filter;
  };

  const auctionSearchFilter = (auction) => {
    if (search === "") return true;
    console.log(auction);
    return (
      auction.AuctionId.toLowerCase().includes(search.toLowerCase()) ||
      auction.HostName.toLowerCase().includes(search.toLowerCase())
    );
  };

  const sortAuction = (a, b) => {
    if (sort === "ascending-startdate") {
      return new Date(a.StartDate) - new Date(b.StartDate);
    } else if (sort === "descending-startdate") {
      return new Date(b.StartDate) - new Date(a.StartDate);
    } else if (sort === "ascending-enddate") {
      return new Date(a.EndDate) - new Date(b.EndDate);
    } else {
      return new Date(b.EndDate) - new Date(a.EndDate);
    }
  };

  const filteredAuctions = auctions
    .filter(auctionSearchFilter)
    .filter(auctionFilter)
    .sort(sortAuction);

  return (
    <div className="container flex min-h-screen w-full">
      <div className="mb-10 flex w-full flex-col items-start justify-start">
        <section className="mt-6 flex w-full items-center justify-between border-b-2 border-black p-2 text-xl font-bold">
          <h2 className="text-xl font-bold">Auctions</h2>
          <div className="flex items-center justify-center gap-3">
            <Select
              onValueChange={(value) => setFilter(value)}
              className="mr-2"
              value={filter}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
                <SelectItem value="Approval Pending">
                  Approval Pending
                </SelectItem>
                <SelectItem value="Hold">Hold</SelectItem>
                <SelectItem value="Revoked">Revoked</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <Select onValueChange={(value) => setSort(value)} value={sort}>
              <SelectTrigger className="w-[400px]">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ascending-startdate">
                  Sort by Start Date (Ascending)
                </SelectItem>
                <SelectItem value="descending-startdate">
                  Sort by Start Date (Descending)
                </SelectItem>
                <SelectItem value="ascending-enddate">
                  Sort by End Date (Ascending)
                </SelectItem>
                <SelectItem value="descending-enddate">
                  Sort by End Date (Descending)
                </SelectItem>
              </SelectContent>
            </Select>

            <div className="flex w-full items-center justify-center">
              <Input
                type="search"
                placeholder="Search by ID or Contact"
                className="mr-2 max-w-lg"
                onChange={(e) => setSearch(e.target.value)}
              />
              <Button variant="">Search</Button>
            </div>
          </div>
        </section>

        <section className="container mt-6 flex w-full flex-col items-start justify-start xl:w-3/4">
          {filteredAuctions && filteredAuctions.length > 0 ? (
            filteredAuctions.map((auction) => (
              <AdminAuctionCard auction={auction} />
            ))
          ) : (
            <div className="flex min-h-[100vh] w-full items-center justify-center text-2xl font-bold text-gray-500">
              <h2 className="text-2xl font-bold text-gray-500">
                No auction found
                {search.length > 0 && " with this search criteria"}
              </h2>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminAuction;
