const express = require('express');
const router = express.Router();
const { getOrdersForBuyer,getOrdersForSeller, createOrUpdateOrder } = require('../controllers/orderController');

// Get orders for a particular buyer
router.get('/buyer/:buyerId', getOrdersForBuyer);
router.get('/seller/:sellerId', getOrdersForSeller);

// Create or update an order
router.post('/', createOrUpdateOrder);

module.exports = router;
