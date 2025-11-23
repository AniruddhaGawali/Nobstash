const express = require("express");
const router = express.Router();
const adminAuth = require("../middleware/adminAuthenticate");
const auth = require("../middleware/authenticate");
const { getCoins, updateCoins } = require("../controllers/nobCoinsController");

// use type chat or live-chat to get coins or update coins
router.get("/:type", auth, getCoins);
router.put("/:type", adminAuth, updateCoins);

module.exports = router;
