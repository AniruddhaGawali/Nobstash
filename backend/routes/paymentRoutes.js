const express = require("express");
const {
  createOrder,
  verifyPayment,
  withdrawFunds,
  getBalance,
  getTransactions,
  webhook,
  refund,
  withdraw,
  credit,
  debit,
  getSmartCollect,
  findUserbalance,
  creditUserBalance,
  debitUserBalance,
} = require("../controllers/paymentController");
const { eventsHandler } = require("../controllers/sseController");
const auth = require("../middleware/authenticate");
const adminAuth = require("../middleware/adminAuthenticate");

const router = express.Router();

router.post("/orders", auth, createOrder);
router.post("/verify", auth, verifyPayment);
router.post("/balance", auth, getBalance);
router.post("/transactions", auth, getTransactions);
router.post("/refund", auth, refund);
router.post("/withdraw", auth, withdraw);
router.post("/credit", auth, credit);
router.post("/debit", auth, debit);
router.post("/webhook", webhook);
router.get("/smartcollect", auth, getSmartCollect);
router.get("/events", eventsHandler);
router.get("/user-balance/:id", auth, findUserbalance);

// Admin routes
router.patch("/add-balance", adminAuth, creditUserBalance);
router.patch("/reduce-balance", adminAuth, debitUserBalance);

module.exports = router;
