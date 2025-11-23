const express = require('express');
const auth = require('../middleware/authenticate');
const adminAuth = require('../middleware/adminAuthenticate');

const {
  getAuctionsBySearch,
  getAuctionsByStatusAndVisibility,
  getUserAuctionsWithFilters,
  getAuctionsByStatusAndVisibilityAndCategory,
  getAuctionsBySearchAndCategory,
} = require('../controllers/filteredAuctionsController');

const router = express.Router();

router.get('/search', getAuctionsBySearch);
router.get('/filter', getAuctionsByStatusAndVisibility);
router.get('/category', getAuctionsByStatusAndVisibilityAndCategory);
router.get('/searchCategory', getAuctionsBySearchAndCategory);
router.get('/user', auth, getUserAuctionsWithFilters);

module.exports = router;
