const {
  generateReferralLink,
  getAllreferral,
  getParticularReferralInfo,
  views,
  endAffiliation,
  bidReferral,
  getSuccesfullreferralBids,
  referralValidation,
  getAllReferralOfUser,
} = require("../controllers/referralController");
const auth = require("../middleware/authenticate");
const express = require("express");
const router = express.Router();
router.post("/generate/:id", auth, generateReferralLink);
router.get("/getAllreferral", auth, getAllreferral);
router.get("/getAllReferralOfUser/:id", auth, getAllReferralOfUser);
router.get("/getParticularReferralInfo/:id", auth, getParticularReferralInfo);
router.post("/views/:id", auth, views);
router.post("/end/:id", auth, endAffiliation);
router.post("/bidReferral/:id", auth, bidReferral);
router.get("/getSuccesfullreferralBids/:id", auth, getSuccesfullreferralBids);
router.get('/referralValidation/:id',auth,referralValidation)
module.exports = router;
