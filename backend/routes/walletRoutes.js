const express = require('express');
const {
  getBalance,
  getTransactions,
  webhook,
  createOrder,
  credit,
  debit,
  verifyPayment,
  updateUserBalance,
  getUserBalance,
} = require('../controllers/walletController');
const { eventsHandler } = require('../controllers/sseWalletController');
const auth = require('../middleware/authenticate');
const adminAuth = require('../middleware/adminAuthenticate');

const router = express.Router();

router.get('/get-balance/:id', adminAuth, getUserBalance);
router.put('/update-balance', adminAuth, updateUserBalance);
router.post('/balance', auth, getBalance);
router.post('/transactions', auth, getTransactions);
router.post('/verify', auth, verifyPayment);
router.post('/orders', auth, createOrder);
router.post('/credit', auth, credit);
router.post('/debit', auth, debit);
router.post('/webhook', webhook);
router.get('/events', eventsHandler);

module.exports = router;
