const express = require("express");
const auth = require("../middleware/authenticate");
const {
  Addreferrals,
  getReferral,
  getAssists,
  getrefAssists,
} = require("../controllers/assistController");
const router = express.Router();
router.post("/Addreferrals/:id", auth, Addreferrals);
router.get("/getReferral/:id", auth, getReferral);
router.get("/getAssists", auth, getAssists);
router.get("/getrefAssists", auth, getrefAssists);
module.exports = router;
