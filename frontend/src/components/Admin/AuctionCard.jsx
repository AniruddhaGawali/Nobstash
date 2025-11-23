import React from "react";
import { Button } from "../ui/button";
import { useNavigate } from "react-router";
import useAuth from "@/redux/dispatch/useAuth";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { changeAuctionStatus } from "@/api/auctionsApi";
import { toast } from "sonner";

const AdminAuctionCard = ({ auction }) => {
  const { auth } = useAuth();
  const navigate = useNavigate();

  const handleViewClick = () => {
    if (auth.user) {
      navigate(`/admin/auctions/${auction._id}`);
    } else {
      navigate(`/login`);
    }
  };

  const handleRevokeClick = (id, remark) => {
    changeAuctionStatus(id, "Revoke", remark)
      .then((res) => {
        toast.success("Auction Status Change Successfully");
        navigate("/admin/auctions");
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to change auction status", {
          action: {
            text: err + ", Raize a ticket",
            onClick: () => {
              navigate("/support");
              toast.dismiss();
            },
          },
        });
      });
  };

  const status = auction.Status;

  return (
    <div className="mx-auto mb-4 mt-4 flex h-auto w-10/12 flex-col gap-4 rounded border-2 p-4 shadow-lg sm:mx-0 sm:h-80 sm:w-full sm:flex-row">
      {/* Image Container */}
      <div className="w-full sm:w-6/12">
        <img
          src={auction.imageURL}
          alt="Painting"
          className="h-full w-full rounded object-cover shadow-md"
        />
      </div>
      {/* Content Container */}
      <div className="flex w-full flex-col justify-between p-2 sm:w-7/12">
        <div>
          <p>
            <span className="font-bold">{auction.Title} </span>by{" "}
            <span className="font-semibold">{auction.HostName}</span>
          </p>
          <p className="text-sm text-gray-600">{auction.description}</p>

          <div className="mt-10 text-xl font-semibold">
            Auction Id : <span className="font-semibold">{auction.AuctionId}</span>
          </div>
        </div>
        {/* Buttons */}

        <div className="mt-4 flex w-full items-center justify-between sm:mt-0 sm:w-full sm:flex-row sm:items-center sm:justify-between">
          <Badge
            className={`${
              ["Pending", "Hold"].includes(status)
                ? "bg-yellow-400"
                : status === "Live" || status === "Hosted"
                  ? "bg-green-400"
                  : status === "Approved"
                    ? "bg-blue-400"
                    : status === "Closed"
                      ? ""
                      : "bg-red-400"
            } text-sm`}
          >
            {status}
          </Badge>
          <div className="flex items-center gap-1">
            {["Approved", "Live", "Hosted", "Schedule"].includes(status) && (
              <form
                className="flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = new FormData(e.target);
                  const remark = form.get("remark");
                  handleRevokeClick(auction._id, remark);
                }}
              >
                <Input name="remark" placeholder="Remark" />
                <Button>
                  {status === "Approved" || status === "Schedule"
                    ? "Revoke"
                    : "Hold"}
                </Button>
              </form>
            )}

            <Button
              onClick={handleViewClick}
              className="ml-2"
              variant="secondary"
              size="lg"
            >
              View
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAuctionCard;
