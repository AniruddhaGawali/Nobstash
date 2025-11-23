const express = require("express");
const {
  getAuctionById,
  updateAuctionDetails,
  Hostauction,
  getAuctionOfUser,
  getAuctionOfUserHistory,
  getBidOfAuction,
  deleteAuctions,
  registerAuction,
  hostAuction,
  getAuctionsWhichApproved,
  getAuctionsWhichAreNotApporved,
  getAuctionsWhichLive,
  getAuctions,
  changeAuctionStatus,
  getauctionofBids,
  updateReferredUsers,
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
  getAuctionsWhichClosed,
  updateAuctionAdDetails,
  updateAdminAd,
  checkAuctionIdExists, //adminAd
  updateAuctionAnalytics,
  updateThumbnail,
  addCollabRequests,
  fetchCollabUsers,
  addCollabUser,
  removeCollabUser,
  updateCollabCommission
} = require("../controllers/auctionController");
const auth = require("../middleware/authenticate");
const adminAuth = require("../middleware/adminAuthenticate");
const { eventsHandler } = require("../controllers/sseAuctioncontroller");

const router = express.Router();

// without auth
router.get("/live", getAuctionsWhichLive);
router.get("/closed", getAuctionsWhichClosed);

// router.post("/", createAuction);
router.post("/hostAuction", auth, Hostauction);
router.post("/updateAuction", auth, updateAuctionDetails);
router.get("/user/:id", auth, getAuctionOfUser);
router.get("/history/:id", auth, getAuctionOfUserHistory);
router.get("/bid/:id", auth, getBidOfAuction);
router.get("/not-approved", auth, getAuctionsWhichAreNotApporved);
router.get("/approved", auth, getAuctionsWhichApproved);
router.get("/:id", auth, getAuctionById);
router.post("/registerAuction", auth, registerAuction);
router.patch("/host", auth, hostAuction);
router.delete("/delete", auth, deleteAuctions);
router.get("/getauctionofBids/:id", auth, getauctionofBids);
router.patch("/updateEmdUsers", auth, updateEmdUsers);

// Routes for handling requests and allowed users
router.post("/sendRequest/:id", auth, sendRequest);
router.post("/approveRequest/:id", auth, approveRequest);
router.post("/declineRequest/:id", auth, declineRequest);
router.post("/removeAllAllowedUsers/:id", auth, removeAllAllowedUsers);
router.post("/approveAllRequests/:id", auth, approveAllRequests);
router.post("/declineAllRequests/:id", auth, declineAllRequests);
router.post("/removeAllowedUser/:id", auth, removeAllowedUser);
router.post("/addAllowedUser/:id", auth, addAllowedUser); // Add a user to allowedUsers
router.get("/fetchAllowedUsers/:id", auth, fetchAllowedUsers); // Fetch all allowedUsers
router.get("/fetchRequestedUsers/:id", auth, fetchRequestedUsers); // Fetch all requestedUsers

router.post("/addCollabUser/:id", auth, addCollabUser); // Add a user to allowedUsers
router.post("/removeCollabUser/:id", auth, removeCollabUser);
router.get("/fetchCollabUsers/:id", fetchCollabUsers); // Fetch all CollabUsers
router.post("/addCollabRequests/:id", auth, addCollabRequests); // Add a user to allowedUsers
router.patch("/updateCollabCommission/:id/:val",auth, updateCollabCommission);


// Route for updating auction metrics
router.patch("/updateMetrics",auth, updateAuctionMetrics);

//updateAuctionAdDetails
router.patch("/updateAuctionAdDetails", auth, updateAuctionAdDetails);

// adminAd
router.patch("/updateAdminAd", adminAuth, updateAdminAd);

// only admin
router.patch("/change-status", adminAuth, changeAuctionStatus);

router.get("/", auth, getAuctions);
router.post("/updateReferredUsers/:id", auth, updateReferredUsers);

// checking if auction id exists
router.post('/check-auction-id', auth ,checkAuctionIdExists);

// auction metrics
router.patch("/updateAuctionAnalytics", updateAuctionAnalytics);

// update thumbnail
router.patch('/update-thumbnail',auth, updateThumbnail);

module.exports = router;
