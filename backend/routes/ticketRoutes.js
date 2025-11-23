const express = require("express");

const {
  raiseTicket,
  getAllTickets,
  changeTicketStatus,
} = require("../controllers/ticketController");

const adminAuth = require("../middleware/adminAuthenticate");

const router = express.Router();

router.post("/", raiseTicket);
router.get("/", adminAuth, getAllTickets);
router.patch("/", adminAuth, changeTicketStatus);

module.exports = router;
