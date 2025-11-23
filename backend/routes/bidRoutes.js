const express = require("express");
const {
  getBidsByAuctionId,
  placeBid,
  getBidofuser,
  registerBid,
  gettopBidders,
  getallocatedQuant,
  getsuccessfullBidsofAuction,
  updateBid,
  getAuctionofBidder,
  getSuccesfullbidsofUserandAuction,
  getAllbidsofUserandAuction,
  getBidsofauction,
  getBids,
  getBidsAdmin,
  getBidDetailsAdmin,
  updateBidStatusAdmin,
  getAuctionsAdmin,
  getSingleBid,
  updateBidsPayoutStatustoInitiated,
  updateBidsPayoutStatustoSuccessful,
  offlinePlaceBid,
  deleteOfflineBid,
  registerOfflineBidder,
  cancelOfflineRegistration,
  getsuccessfullBidsofAuctionSecure,
} = require("../controllers/bidController");
const auth = require("../middleware/authenticate");
const adminAuth = require("../middleware/adminAuthenticate");

const router = express.Router();
router.get("/:id", auth, getBidsByAuctionId);
router.get("/user/:id", auth, getBidofuser);
router.post("/:id", auth, placeBid);
router.post("/register/:id", auth, registerBid);
router.get("/topbidders/:id", auth, gettopBidders);
router.get("/allocatedQuant/:id", auth, getallocatedQuant);
router.get("/getsuccesfullbids/:id", auth, getsuccessfullBidsofAuction);
router.get("/getsuccesfullbidsSecure/:id", auth, getsuccessfullBidsofAuctionSecure);
router.post("/updateBid/:id", auth, updateBid);
router.get("/getAuctionofBidder/:id", auth, getAuctionofBidder);
router.get(
  "/getSuccesfullbidsofUserandAuction/:id",
  auth,
  getSuccesfullbidsofUserandAuction
);
router.get("/getAllbidsofUserandAuction/:id", auth, getAllbidsofUserandAuction);
router.get("/getBidsofauction/:id", auth, getBidsofauction);
router.get("/admin/getBids", auth, getBids);
router.get("/admin/getSingleBid/:id", auth, getSingleBid);
router.post(
  "/admin/updateBidsPayoutStatustoInitiated/:id",
  updateBidsPayoutStatustoInitiated
);
router.post(
  "/admin/updateBidsPayoutStatustoSuccessful/:id",
  auth,
  updateBidsPayoutStatustoSuccessful
);

// Admin routes for bid settlements
router.get("/admin/auctions", adminAuth, getAuctionsAdmin);
router.get("/admin/auctions/:AuctionId", adminAuth, getBidsAdmin);
router.get("/admin/bid/:BidId", adminAuth, getBidDetailsAdmin);
router.patch("/admin/update/:BidId/:action", adminAuth, updateBidStatusAdmin);
router.get("/admin/getBids", adminAuth, getBids);
router.get("/admin/getSingleBid/:id", adminAuth, getSingleBid);
router.post(
  "/admin/updateBidsPayoutStatustoInitiated/:id",
  updateBidsPayoutStatustoInitiated
);
router.post(
  "/admin/updateBidsPayoutStatustoSuccessful/:id",
  auth,
  updateBidsPayoutStatustoSuccessful
);
// offline bids
router.post("/offlinePlaceBid/:id", auth, offlinePlaceBid);
router.post("/deleteOfflineBid/:id", auth, deleteOfflineBid);
router.post("/registerOfflineBidder/:id", auth, registerOfflineBidder);
router.post("/cancelOfflineRegistration/:id", auth, cancelOfflineRegistration);
module.exports = router;
