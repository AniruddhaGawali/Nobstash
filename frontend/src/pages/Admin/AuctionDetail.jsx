import { changeAuctionStatus, getAuctionsById } from "@/api/auctionsApi";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import MultipleSelector from "@/components/ui/multiple-selector";
import { format } from "date-fns";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Textarea } from "@/components/ui/textarea";

function AdminAuctionDetail() {
  const { id: auctionId } = useParams();
  const navigate = useNavigate();

  const changeStatus = async (status, remarks) => {
    try {
      await changeAuctionStatus(auctionId, status, remarks);
      toast.success("Auction status changed successfully");
      navigate("/admin/auctions");
    } catch (error) {
      console.log(error);
      toast.error("Failed to change auction status", {
        action: {
          label: "Raise a ticket",
          onClick: () => {
            navigate("/support");
            toast.dismiss();
          },
        },
      });
    }
  };

  const [auction, setAuction] = useState(null);
  useEffect(() => {
    getAuctionsById(auctionId)
      .then((data) => {
        setAuction(data);
      })
      .catch((error) => {
        console.log(error);
        toast.error("Failed to fetch auction details", {
          action: {
            label: "Raise a ticket",
            onClick: () => {
              navigate("/support");
              toast.dismiss();
            },
          },
        });
      });
  }, []);

  if (!auction) {
    return (
      <div className="flex h-screen items-center justify-center text-2xl font-bold text-gray-500">
        Loading...
      </div>
    );
  }

  const status = auction.Status;

  return (
    <div className="container flex min-h-screen w-full">
      <div className="mb-10 flex w-full flex-col items-start justify-start">
        <section className="mt-6 flex w-full items-center justify-between border-b-2 border-black p-2 text-xl font-bold">
          <h2 className="text-xl font-bold">Auction ID: {auction._id}</h2>
        </section>

        <section className="container mt-8 grid grid-cols-4 gap-5 border-b-2 border-black p-5">
          <div className="h-60 w-full">
            <img
              src={auction.imageURL}
              alt={auction.Title}
              className="h-full w-full rounded-md object-cover"
            />
          </div>
          <div className="col-span-2 flex flex-col items-start justify-between">
            <div>
              <h1 className="text-2xl">
                <b>{auction.Title}</b> by {auction.HostName}
              </h1>
              <p className="text-lg">{auction.description}</p>
            </div>
            <p className="text-lgv font-bold">Category: {auction.Category}</p>
            <p className="text-lg font-bold">
              Reserved Price: Rs.{auction.reserved_price}/-
            </p>
            <p className="text-lg font-bold">Quantity: {auction.Quantity}</p>

            <div className="mt-5 grid grid-cols-2 text-sm">
              <b>Start Date: </b>
              <span>
                {" "}
                {auction.StartDate
                  ? new Date(auction?.StartDate).toLocaleString("en-IN")
                  : "N/A"}{" "}
              </span>
              <b>End Date: </b>
              <span>
                {" "}
                {auction.EndDate
                  ? new Date(auction?.EndDate).toLocaleString("en-IN")
                  : "N/A"}
              </span>
            </div>
          </div>

          <div className="flex items-start justify-center">
            <Button
              className="w-1/2"
              variant={
                ["Approved", "Live", "Hosted"].includes(status)
                  ? "secondary"
                  : ""
              }
              disabled={["Approved", "Live", "Hosted", "Schedule"].includes(
                status,
              )}
              onClick={() =>
                changeStatus(auction.StartDate ? "Hosted" : "Approved", null)
              }
            >
              {["Approved", "Live", "Hosted"].includes(status)
                ? status
                : status === "Hold"
                  ? "Go Live"
                  : status === "Schedule"
                    ? "Need to Schedule"
                    : "Approve"}
            </Button>
          </div>
        </section>

        <section className="mt-6 w-full">
          <div className="flex items-center justify-start p-5">
            <Label className="text-xl">Serviceble Location</Label>
            <MultipleSelector
              value={auction.Location}
              defaultOptions={auction.Location}
              disabled
              emptyIndicator={
                <p className="text-center text-lg leading-10 text-gray-600 dark:text-gray-400">
                  no results found.
                </p>
              }
            />
          </div>

          <div className="flex items-center justify-start gap-10 p-5">
            <Label className="text-xl">Message to Bidders</Label>
            {console.log(auction)}
            <p>{auction.MessagetoBidders}</p>
          </div>

          <div className="w-full space-y-5">
            <Accordion collapsible className="w-full shadow-lg">
              <AccordionItem value="arp" className="w-full shadow-lg">
                <AccordionTrigger className="w-full p-5">
                  Auction Room Privileges
                </AccordionTrigger>
                <AccordionContent className="w-full p-5">
                  <p>
                    <b>Nob Chat: </b> {auction.NobChat}
                  </p>
                  <p>
                    <b>Nob Fees: </b> {auction.NobFees}
                  </p>
                  <p>
                    <b>Display Ads: </b> {auction.Ads}
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            <Accordion collapsible className="w-full shadow-lg">
              <AccordionItem value="poc" className="w-full shadow-lg">
                <AccordionTrigger className="w-full p-5">
                  Point of Contact
                </AccordionTrigger>
                <AccordionContent className="w-full p-5">
                  <p>
                    <b>Name:</b> {auction.Poc_name}
                  </p>
                  <p>
                    <b>Email:</b> {auction.Poc_email}
                  </p>
                  <p>
                    <b>Phone:</b> {auction.Poc_mobile}
                  </p>
                  <p>
                    <b>Address:</b> {auction.Poc_address}
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            <Accordion collapsible className="w-full shadow-lg">
              <AccordionItem value="doc" className="w-full shadow-lg">
                <AccordionTrigger className="w-full p-5">
                  Documents
                </AccordionTrigger>
                <AccordionContent className="w-full p-5">
                  <ul className="text-balance font-bold">
                    <li>Provisional Documents</li>
                    <li>Consignor Agreement</li>
                    <li>Condition Report</li>
                    <li>Terms of Service & Conditions</li>
                    <li>Video</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          <form
            className="justify-cente mt-5 flex items-center gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.target);
              changeStatus(
                status === "Pending" ? "Rejected" : "Revoke",
                form.get("remarks"),
              );
            }}
          >
            <Textarea
              label="Remarks"
              name="remarks"
              placeholder="Enter remarks here"
              rows={0}
              cols={0}
              disabled={["Rejected", "Hold", "Revoked", "Closed"].includes(
                status,
              )}
              value={auction.Remarks}
            />

            <Button
              type="submit"
              size="lg"
              disabled={["Rejected", "Hold", "Revoked", "Closed"].includes(
                status,
              )}
            >
              {["Rejected", "Hold", "Revoked", "Closed"].includes(status)
                ? status
                : status === "Approval Pending"
                  ? "Reject"
                  : status === "Approved" || status === "Schedule"
                    ? "Revoke"
                    : status === "Live" || status === "Hosted"
                      ? "Hold"
                      : "Reject"}
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default AdminAuctionDetail;
