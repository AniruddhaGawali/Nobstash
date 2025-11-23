const express = require('express');
const router = express.Router();
const {
  createUserAd,
  getUserAds,
  getAllUserAds,
  updateUserAdStatus,
  addUserAd,
  getAdDetails,
} = require('../controllers/userAdController');
const auth = require('../middleware/authenticate');

// Route to create a new user ad
router.post('/create', auth, createUserAd);

// Route to get ads for a particular user
router.post('/getUserAds', auth, getUserAds);

// get all ads
router.get('/getAllAds', auth, getAllUserAds);

// Route to update the status of a user ad
router.patch('/updateStatus', auth, updateUserAdStatus);

// Route to add a user ad
router.post('/addUserAd', addUserAd);

//Route to get ad Details by adID
router.post('/getAdDetails', auth, getAdDetails);

module.exports = router;
