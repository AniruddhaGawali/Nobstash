//** use this auth when need to live the image for general user
//** const auth = require("../middleware/authenticate");

const adminAuth = require("../middleware/adminAuthenticate");
const express = require("express");
const {
  createAdsBanner,
  deleteAdsBanner,
  getAdsBanners,
  latestAdsBanner,
  secondLatestAdsBanner,
} = require("../controllers/adsController");
const auth = require("../middleware/authenticate");

const router = express.Router();

router.get("/latest", latestAdsBanner);
router.get("/secondLatest", secondLatestAdsBanner);
router.post("/", adminAuth, createAdsBanner);
router.get("/", adminAuth, getAdsBanners);
router.delete("/:id", adminAuth, deleteAdsBanner);

module.exports = router;
