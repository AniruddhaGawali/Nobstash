import React, { useState } from "react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "../ui/badge";

import { format } from "date-fns";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { changeTicketStatus } from "@/api/ticketApi";

function TicketCard(ticket) {
  const [status, setStatus] = useState(ticket.status);

  return (
    <AccordionItem
      value={ticket._id}
      className="items-center justify-center rounded-lg"
    >
      <AccordionTrigger className="grid max-h-16 w-full grid-cols-5 items-center justify-between rounded-md border p-5 shadow-lg hover:no-underline">
        <div className="flex w-full items-center justify-center">
          <span className="text-center">{ticket.ticketId}</span>
        </div>
        <div className="flex w-full items-center justify-center">
          <span className="truncate text-center">
            {" "}
            {ticket.contact.includes("@")
              ? ticket.contact
              : "@" + ticket.contact}
          </span>
        </div>
        <div className="flex w-full items-center justify-center">
          <span className="truncate text-center">{ticket.issue}</span>
        </div>
        <div className="flex w-full items-center justify-center">
          <span className="text-center">
            {format(new Date(ticket.createdAt), "dd/MM/yyyy  | H:m")}
          </span>
        </div>
        <div className="flex w-full items-center justify-center">
          {status == "Pending" ? (
            <Badge className="bg-yellow-500 text-white">Pending</Badge>
          ) : status == "In Progress" ? (
            <Badge className="bg-blue-500 text-white">In Progress</Badge>
          ) : status == "Resolved" ? (
            <Badge className="bg-green-500 text-white">Resolved</Badge>
          ) : (
            <Badge className="bg-red-500 text-white">Closed</Badge>
          )}
        </div>
      </AccordionTrigger>
      <AccordionContent
        className="flex flex-col items-start justify-start gap-5 rounded-b-lg bg-gray-100 p-5"
        value={ticket._id}
      >
        <div className="flex w-full items-center justify-between gap-5">
          <section>
            <b>Contact / User </b>:
            {ticket.contact.includes("@")
              ? ticket.contact
              : "@" + ticket.contact}
          </section>
          <section>
            <Select
              onValueChange={(value) => {
                setStatus(value);
                changeTicketStatus(ticket._id, value);
              }}
              value={status}
              className="mr-2"
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">
                  <Badge className="bg-yellow-500 text-white">Pending</Badge>
                </SelectItem>
                <SelectItem value="In Progress">
                  <Badge className="bg-blue-500 text-white">In Progress</Badge>
                </SelectItem>
                <SelectItem value="Resolved">
                  <Badge className="bg-green-500 text-white">Resolved</Badge>
                </SelectItem>
                <SelectItem value="Closed">
                  <Badge className="bg-red-500 text-white">Closed</Badge>
                </SelectItem>
              </SelectContent>
            </Select>
          </section>
        </div>
        <p>
          <b>Issue</b> : {ticket.issue}
        </p>
        {ticket.image && (
          <img
            src={ticket.image}
            alt={ticket._id}
            className="h-96 w-96 rounded-md border border-black object-contain p-4"
          />
        )}
      </AccordionContent>
    </AccordionItem>
  );
}

export default TicketCard;
