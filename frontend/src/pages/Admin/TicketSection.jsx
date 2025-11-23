import React, { useEffect, useState } from "react";
import { getAllTickets } from "@/api/ticketApi";
// import TicketCard from "@/components/Admin/TicketCard";
import TicketCard from "@/components/Admin/TicketCard";
import { Accordion } from "@/components/ui/accordion";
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

function TicketSection() {
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("ascending");
  const [search, setSearch] = useState("");

  const fetchTickets = async () => {
    const tickets = await getAllTickets();
    setTickets(tickets);
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const ticketFilter = (ticket) => {
    if (filter === "all") return true;
    return ticket.status.toLowerCase() === filter;
  };

  const ticketSearchFilter = (ticket) => {
    if (search === "") return true;
    return (
      ticket.contact.toLowerCase().includes(search.toLowerCase()) ||
      ticket._id.toLowerCase().includes(search.toLowerCase())
    );
  };

  const ticketSort = (a, b) => {
    if (sort === "ascending") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    } else {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
  };

  const filteredTickets = tickets
    .filter(ticketSearchFilter)
    .filter(ticketFilter)
    .sort(ticketSort);

  return (
    <div className="container flex min-h-screen w-full">
      <div className="mb-10 flex w-full flex-col items-start justify-start">
        <section className="mt-6 flex w-full items-center justify-between border-b-2 border-black p-2 text-xl font-bold">
          <h2 className="text-xl font-bold">Ticket</h2>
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
                <SelectItem value="in-progress">
                  <Badge className="bg-blue-500 text-white">In Progress</Badge>
                </SelectItem>
                <SelectItem value="resolved">
                  <Badge className="bg-green-500 text-white">Resolved</Badge>
                </SelectItem>
                <SelectItem value="closed">
                  <Badge className="bg-red-500 text-white">Closed</Badge>
                </SelectItem>
              </SelectContent>
            </Select>

            <Select onValueChange={(value) => setSort(value)}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ascending">
                  Sort by Date (Ascending)
                </SelectItem>
                <SelectItem value="descending">
                  Sort by Date (Descending)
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

        <section className="flex w-full flex-col items-center justify-center">
          <Accordion
            type="single"
            collapsible
            className="mt-6 w-full space-y-5"
          >
            {filteredTickets.map((ticket) => (
              <TicketCard key={ticket._id} {...ticket} />
            ))}
          </Accordion>
        </section>
      </div>
    </div>
  );
}

export default TicketSection;
