import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "@/api/axios";
import { toast } from "sonner";

const AdminProfileVerification = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { social } = location.state;

  const handleVerify = async () => {
    try {
      await axiosInstance.patch(`/user/social/${social._id}/verify`);
      toast.success("Social link verified successfully");
      navigate(-1); // Navigate back to the previous page
    } catch (error) {
      console.error("Error verifying social:", error);
      toast.error("Error verifying social");
    }
  };

  const handleReject = async () => {
    try {
      await axiosInstance.patch(`/user/social/${social._id}/reject`);
      toast.success("Social link rejected successfully");
      navigate(-1); // Navigate back to the previous page
    } catch (error) {
      console.error("Error rejecting social:", error);
      toast.error("Error rejecting social");
    }
  };

  return (
    <div className="mt-4 px-4">
      <div className="flex items-center gap-4 border-b border-gray-200 px-2 py-1">
        <div className="text-xl font-bold">Profile Verification</div>
      </div>
      <div className="mt-4 text-md border-b border-gray-200 pb-2 flex justify-between items-center">
        <div className="pl-2">{social.userName}</div>
        <div className="pr-8">{social.status}</div>
      </div>
      <div className="mt-4 flex flex-col space-y-4">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-bold text-gray-700 w-24">Email</label>
          <input
            type="email"
            value={social.email}
            disabled
            className="inline-block w-64 rounded-md border-gray-300 shadow-sm sm:text-sm"
          />
        </div>
        <div className="flex items-center space-x-4">
          <label className="text-sm font-bold text-gray-700 w-24">Mobile</label>
          <input
            type="text"
            value={social.phone}
            disabled
            className="inline-block w-64 rounded-md border-gray-300 shadow-sm sm:text-sm"
          />
        </div>
        <div className="flex flex-row justify-center items-center">
          <div className="inline-block p-2 text-sm text-gray-700 w-full text-right font-bold">{social.social}</div>
          <div className="inline-block p-2 text-sm text-gray-700 w-full text-left">
            {social.link}
          </div>
        </div>
      </div>
      <div className="mt-6 flex gap-4">
        {(social.status === "pending" || social.status === "rejected") && (
          <button
            onClick={handleVerify}
            className="p-2 border rounded shadow hover:bg-gray-800 hover:text-white"
          >
            Verify
          </button>
        )}
        {(social.status === "pending" || social.status === "verified") && (
          <button
            onClick={handleReject}
            className="p-2 border rounded shadow hover:bg-gray-800 hover:text-white"
          >
            Reject
          </button>
        )}
      </div>
    </div>
  );
};

export default AdminProfileVerification;
