const express = require("express");
const router = express.Router();
const adminAuth = require("../middleware/adminAuthenticate");
const auth = require("../middleware/authenticate");
const { 
	getCharge, 
	getChargesAdmin, 
	updateChargesAdmin 
} = require("../controllers/chargesController");

router.get("/find/:type", auth, getCharge);
router.get("/admin/find", adminAuth, getChargesAdmin);
router.post("/admin/update", adminAuth, updateChargesAdmin);

module.exports = router;