import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAllConsultants } from "@/api/consultationApi";
import { useNavigate } from "react-router-dom";

function ConsultantSection() {
  const navigate = useNavigate();
  const [consultants, setConsultants] = useState([]);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("ascending");
  const [search, setSearch] = useState("");

  useEffect(() => {
    getAllConsultants()
      .then((data) => {
        setConsultants(data);
      })
      .catch((e) => {
        console.log(e);
      });
  }, []);

  const consultantFilter = (consultant) => {
    if (filter === "all") return true;
    return consultant.status.toLowerCase() === filter;
  };

  const consultantSearchFilter = (consultant) => {
    if (search === "") return true;
    return (
      consultant.userId.userName.toLowerCase().includes(search.toLowerCase()) ||
      consultant._id.toLowerCase().includes(search.toLowerCase())
    );
  };

  const filteredConsultants = consultants
    .filter(consultantFilter)
    .filter(consultantSearchFilter);

  console.log(consultants);

  return (
    <div className="container flex min-h-screen w-full">
      <div className="mb-10 flex w-full flex-col items-start justify-start">
        <section className="mt-6 flex w-full items-center justify-between border-b-2 border-black p-2 text-xl font-bold">
          <h2 className="text-xl font-bold">Consultant </h2>
          <div className="flex items-center justify-center gap-3">
            <Select
              onValueChange={(value) => setFilter(value)}
              className="mr-2"
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="pending">
                  <Badge className="bg-yellow-500 text-white">Pending</Badge>
                </SelectItem>
                <SelectItem value="approved">
                  <Badge className="bg-blue-500 text-white">Approved</Badge>
                </SelectItem>
                <SelectItem value="rejected">
                  <Badge className="bg-green-500 text-white">Rejected</Badge>
                </SelectItem>
              </SelectContent>
            </Select>

            <div className="flex w-full items-center justify-center">
              <Input
                type="search"
                placeholder="Search by Username or ID"
                className="mr-2 max-w-lg"
                onChange={(e) => setSearch(e.target.value)}
              />
              <Button variant="">Search</Button>
            </div>
          </div>
        </section>

        <section className="container flex w-full flex-col items-center justify-center gap-8 p-8">
          {filteredConsultants.map((consultant) => (
            <div
              onClick={() => {
                navigate(`/admin/consultant/${consultant._id}`);
              }}
              key={consultant._id}
              className="flex w-full cursor-pointer items-center justify-between rounded-md border p-4 shadow-md"
            >
              <div className="flex items-center justify-center gap-3">
                <p>{consultant.userId.userName}</p>
              </div>
              <div className="flex items-center justify-center gap-3">
                <Badge>
                  {consultant.status === "pending"
                    ? "Pending"
                    : consultant.status === "approved"
                      ? "Approved"
                      : "Rejected"}
                </Badge>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

export default ConsultantSection;
