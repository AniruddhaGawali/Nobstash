const express = require("express");
const {
  getBiddersSecureData,
  getUsernameornot,
  getRegistrationInfo,
  getExistingBidder,
  getAuctions,
  updatedRegistrationPayouttoInitiated,
  updatedRegistrationPayouttoSuccessful,
  getAllBiddersofAuction,
  getAllBiddersofAuctionSecure,
  getAllBiddersofAuctionHost,
  updateBidderEmdStatus, // Import the new method
} = require("../controllers/bidderController");
const auth = require("../middleware/authenticate");
const router = express.Router();
router.get("/getUsernameornot/:id/:uid", getUsernameornot);
router.get("/getRegistrationInfo/:id", auth, getRegistrationInfo);
router.get("/getExistingBidder/:id", auth, getExistingBidder);
router.get("/getAllBiddersofAuction/:id",auth,getAllBiddersofAuction);
router.get("/getAllBiddersofAuctionHost/:id",auth,getAllBiddersofAuctionHost);
router.get("/getAllBiddersofAuctionSecure/:id",auth,getAllBiddersofAuctionSecure);
router.get("/getBiddersSecureData/:id",auth,getBiddersSecureData);

// Admin routes for settlements
router.get("/admin/getAuctions", auth, getAuctions);
router.post(
  "/admin/updatedRegistrationPayouttoInitiated/:id",
  auth,
  updatedRegistrationPayouttoInitiated
);
router.post(
  "/admin/updatedRegistrationPayouttoSuccessful/:id",
  auth,
  updatedRegistrationPayouttoSuccessful
);

// Route to update bidderEmd status
router.post("/updateBidderEmdStatus/:id", auth, updateBidderEmdStatus);


module.exports = router;
