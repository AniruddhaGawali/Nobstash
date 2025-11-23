const express = require("express");
const {
  getAllBiddersofAuction,
  getUserStats,
  getUserData,
  gettopBidders,
  getAnalytics,
  getAuctionById,
  updateAuctionMetrics,
  getAuctionOfUser,
  latestAdsBanner,
  unauthorisedViews,
} = require("../controllers/UnauthorisedBiddingHomeController");
const router = express.Router();
router.get("/getAllBiddersofAuction/:id", getAllBiddersofAuction);
router.get("/stats/:userId", getUserStats);
router.get("/user/:id", getAuctionOfUser);
router.get("/latest", latestAdsBanner);
router.get("/getUser/:id", getUserData);
router.get("/topbidders/:id", gettopBidders);
router.get("/analytics/:id", getAnalytics);
router.get("/:id", getAuctionById);
router.patch("/updateMetrics", updateAuctionMetrics);
router.post("/unauthorisedViews/:id", unauthorisedViews);
module.exports = router;
