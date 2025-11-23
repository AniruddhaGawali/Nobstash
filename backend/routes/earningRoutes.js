const express = require("express");
const {
  getBalance,
  getTransactions,
  webhook,
  credit,
  debit,
  updateUserBalance,
  getUserBalance,
  withdraw,
  withdrawSuccess,
  getWithdrawTransactions
} = require("../controllers/earningController");
const { eventsHandler } = require("../controllers/sseEarningController");
const auth = require("../middleware/authenticate");
const adminAuth = require("../middleware/adminAuthenticate");

const router = express.Router();

router.get('/get-balance/:id', adminAuth, getUserBalance);
router.put('/update-balance', adminAuth, updateUserBalance);
router.post('/balance', auth, getBalance);
router.post('/transactions', auth, getTransactions);
router.post('/credit', auth, credit);
router.post('/debit', auth, debit);
router.post('/webhook', webhook);
router.get('/events', eventsHandler);
router.post('/withdraw', auth, withdraw);
router.post('/withdrawSuccess', adminAuth, withdrawSuccess);
router.get('/withdrawTransactions', adminAuth, getWithdrawTransactions);


module.exports = router;
