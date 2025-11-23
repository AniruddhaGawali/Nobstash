import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "@/api/axios";
import { toast } from "sonner";

const AdminBidsVerification = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bid, setBid] = useState(null);

  // Fetch bid details
  useEffect(() => {
    const fetchBidDetails = async () => {
      try {
        const response = await axiosInstance.get(`bids/admin/bid/${id}`);
        setBid(response.data);
      } catch (error) {
        console.error("Error fetching bid details:", error);
        toast.error(error.response?.data?.message || "Error fetching bid details");
      }
    };

    fetchBidDetails();
  }, [id]);

  const handleApprove = async () => {
    try {
      const response = await axiosInstance.patch(`bids/admin/update/${id}/approve`);
      toast.success(response.data.message);
      navigate(-1); // Navigate back to the previous page
    } catch (error) {
      console.error("Error approving bid:", error);
      toast.error(error.response?.data?.message || "Error approving bid");
    }
  };

  const handleCancelAndRefund = async () => {
    try {
      const response = await axiosInstance.patch(`bids/admin/update/${id}/cancel-refund`);
      toast.success(response.data.message);
      navigate(-1); // Navigate back to the previous page
    } catch (error) {
      console.error("Error canceling and refunding bid:", error);
      toast.error(error.response?.data?.message || "Error canceling and refunding bid");
    }
  };

  const handleReject = async () => {
    try {
      const response = await axiosInstance.patch(`bids/admin/update/${id}/reject`);
      toast.success(response.data.message);
      navigate(-1); // Navigate back to the previous page
    } catch (error) {
      console.error("Error rejecting bid:", error);
      toast.error(error.response?.data?.message || "Error rejecting bid");
    }
  };

  return (
    <div className="mt-4 px-4">
      <div className="flex items-center gap-4 border-b border-gray-200 px-2 py-1">
        <h1 className="text-xl font-bold">Bid Verification</h1>
      </div>
      <div className="mt-4 text-md border-b border-gray-200 pb-2 flex justify-between items-center">
        <span>{bid?.userName}</span>
        <span>{bid?.Status}</span>
      </div>
      <div className="mt-4 space-y-4">
        {[
          { label: "Email", value: bid?.Email, type: "email" },
          { label: "Mobile", value: bid?.MobileNo, type: "text" },
          { label: "Bidder ID Type", value: bid?.BidderId, type: "text" },
          { label: "Bidder Reg ID", value: bid?.BidderRegistrationId, type: "text" },
          { label: "Quantity", value: bid?.Quantity, type: "number" },
          { label: "Alloted Quantity", value: bid?.AllotedQuantity, type: "number" },
          { label: "Delivery Status", value: bid?.DeliveryStatus, type: "text" },
          { label: "Refund Taken", value: bid?.Refund, type: "number" },
          { label: "Bid Amount", value: bid?.bidAmount, type: "number" },
          { label: "Bids Payout Status", value: bid?.BidsPayoutStatus, type: "text" }
        ].map((field, index) => (
          <div key={index} className="flex items-center space-x-4">
            <label className="text-sm font-bold text-gray-700 w-24">{field.label}</label>
            <input
              type={field.type}
              value={field.value}
              disabled
              className="inline-block w-64 rounded-md border-gray-300 shadow-sm sm:text-sm"
            />
          </div>
        ))}
        <div className="flex flex-row justify-center items-center">
          <div className="inline-block p-2 text-sm text-gray-700 w-full text-right font-bold">
            Bid Id
          </div>
          <div className="inline-block p-2 text-sm text-gray-700 w-full text-left">
            {bid?.BidId}
          </div>
        </div>
      </div>
      <div className="mt-6 flex gap-4">
        {(bid?.Status === "unsuccessful" || bid?.Status === "Partially successful") && (
          <button onClick={handleApprove} className="p-2 border rounded shadow hover:bg-gray-800 hover:text-white">
            Approve
          </button>
        )}
        {(bid?.Status === "successful" || bid?.Status === "Partially successful") && (
          <button onClick={handleCancelAndRefund} className="p-2 border rounded shadow hover:bg-gray-800 hover:text-white">
            Cancel & Refund
          </button>
        )}
        {(bid?.Status === "pending" || bid?.Status === "successful") && (
          <button onClick={handleReject} className="p-2 border rounded shadow hover:bg-gray-800 hover:text-white">
            Reject
          </button>
        )}
      </div>
    </div>
  );
};

export default AdminBidsVerification;
