const express = require("express");
const auth = require("../middleware/authenticate");
const { getProductInfo } = require("../controllers/affiliationController");

const router = express.Router();
router.get("/getProductInfo/:id", auth, getProductInfo);
module.exports = router;
