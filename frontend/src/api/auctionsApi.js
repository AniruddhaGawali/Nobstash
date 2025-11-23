import axiosInstance from "@/api/axios";
import { toast } from "sonner";

const getApprovedAuctions = async () => {
  try {
    const res = await axiosInstance.get("/auctions/approved");
    return res.data;
  } catch (error) {
    console.log(error);
    throw Error(error);
  }
};
const getNotApprovedAuctions = async () => {
  try {
    const res = await axiosInstance.get("/auctions/not-approved");
    return res.data;
  } catch (error) {
    console.log(error);
    throw Error(error);
  }
};

const getAllAuctions = async () => {
  try {
    const res = await axiosInstance.get("/auctions");
    return res.data;
  } catch (error) {
    console.log(error);
    return error;
  }
};
const getLiveAuctions = async (userId ,page ) => {
  try {
    const res = await axiosInstance.get("/auctions/live", {
      params: { userId , page },
    });

    return res.data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

const getAuctionsById = async (id) => {
  try {
    const res = await axiosInstance.get(`/auctions/${id}`);
    return res.data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

const getAuctionsByUserId = async (userId) => {
  try {
    const res = await axiosInstance.get(`/auctions/user/${userId}`);
    return res.data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

const changeAuctionStatus = async (auctionId, status, remark) => {
  try {
    console.log(auctionId, status, remark);
    const res = await axiosInstance.patch("/auctions/change-status", {
      auctionID: auctionId,
      status,
      remark,
    });

    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to change auction status");
    throw Error(error);
  }
};

const hostAuction = async (auctionId, status, remark) => {
  try {
    console.log(auctionId, status, remark);
    const res = await axiosInstance.patch("/auctions/host", {
      auctionID: auctionId,
      status,
      remark,
    });

    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to change auction status");
    throw Error(error);
  }
};


const updateEmdUsers = async (auctionId, emdUsers) => {
  try {
    const res = await axiosInstance.patch("/auctions/updateEmdUsers", {
      auctionId,
      emdUsers,
    });

    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to update EMD users");
    throw Error(error);
  }
};

const updateAuctionMetrics = async (auctionId, metrics) => {
  try {
    const res = await axiosInstance.patch("/auctions/updateMetrics", {
      auctionId,
      metrics,
    });
    //console.log(res.data);
    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to update auction metrics");
    throw Error(error);
  }
};

// Users aprrove request

const sendRequest = async (auctionId, userId) => {
  try {
    const res = await axiosInstance.post(`/auctions/sendRequest/${auctionId}`, {
      userID: userId,
    });
    console.log(res.data);
    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to send request");
    throw Error(error);
  }
};

const approveRequest = async (auctionId, userId) => {
  try {
    const res = await axiosInstance.post(`/auctions/approveRequest/${auctionId}`, {
      UserId: userId,
    });
    console.log(res.data);
    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to approve request");
    throw Error(error);
  }
};

const declineRequest = async (auctionId, userId) => {
  try {
    const res = await axiosInstance.post(`/auctions/declineRequest/${auctionId}`, {
      UserId: userId,
    });
    console.log(res.data);
    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to decline request");
    throw Error(error);
  }
};

const removeAllAllowedUsers = async (auctionId) => {
  try {
    const res = await axiosInstance.post(`/auctions/removeAllAllowedUsers/${auctionId}`);
    console.log(res.data);
    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to remove all allowed users");
    throw Error(error);
  }
};

const approveAllRequests = async (auctionId) => {
  try {
    const res = await axiosInstance.post(`/auctions/approveAllRequests/${auctionId}`);
    console.log(res.data);
    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to approve all requests");
    throw Error(error);
  }
};

const declineAllRequests = async (auctionId) => {
  try {
    const res = await axiosInstance.post(`/auctions/declineAllRequests/${auctionId}`);
    console.log(res.data);
    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to decline all requests");
    throw Error(error);
  }
};

const removeAllowedUser = async (auctionId, userId) => {
  try {
    console.log("Auction Id",auctionId);
    console.log("User Id",userId);
    const res = await axiosInstance.post(`/auctions/removeAllowedUser/${auctionId}`, {
      UserId: userId,
    });
    console.log(res.data);
    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to remove allowed user");
    throw Error(error);
  }
};

const addAllowedUser = async (auctionId, userId) => {
  try {
    console.log("Auction Id",auctionId);
    console.log("User Id",userId);
    const res = await axiosInstance.post(`/auctions/addAllowedUser/${auctionId}`, {
      UserId: userId,
    });
    console.log(res.data);
    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to add allowed user");
    throw Error(error);
  }
};

const fetchAllowedUsers = async (auctionId) => {
  try {
    console.log("Fetching allowed Users")
    const res = await axiosInstance.get(`/auctions/fetchAllowedUsers/${auctionId}`);
    console.log(res.data);
    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to fetch allowed users");
    throw Error(error);
  }
};

const fetchRequestedUsers = async (auctionId) => {
  try {
    const res = await axiosInstance.get(`/auctions/fetchRequestedUsers/${auctionId}`);
    console.log(res.data);
    return res.data;
  } catch (error) {
    console.log(error);
    toast.error("Failed to fetch requested users");
    throw Error(error);
  }
};


export {
  getApprovedAuctions,
  getNotApprovedAuctions,
  getLiveAuctions,
  getAllAuctions,
  getAuctionsById,
  changeAuctionStatus,
  hostAuction,
  getAuctionsByUserId,
  updateEmdUsers,
  updateAuctionMetrics,
  sendRequest,
  approveRequest,
  declineRequest,
  removeAllAllowedUsers,
  approveAllRequests,
  declineAllRequests,
  removeAllowedUser,
  addAllowedUser,
  fetchAllowedUsers,
  fetchRequestedUsers,
};
