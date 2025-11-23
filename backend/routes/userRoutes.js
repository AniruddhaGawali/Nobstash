const express = require('express');
const {
  updateUserData,
  getUserData,
  searchUser,
  setUserImportantDetails,
  getAllUserData,
  getUserByUsername,
  searchUserStartWith,
  getKYCStatusAndType,
  updateKYCStatusAndType,
  getUsersWithKYCNotIncomplete,
  getBlockedUsers,
  BlockUser,
  getHostBlockuserDetails,
  UpdateAssists,
  UpdaterefAssists,
  getUserSecureData,
  updateResponseRate,
  addViewsToProfile,
  reportSpam
} = require("../controllers/userController");
const {
  getSocials,
  saveSocial,
  deleteSocial,
  getSocialsAdmin,
  verifySocial,
  rejectSocial,
} = require('../controllers/socialsController');
const auth = require('../middleware/authenticate');
const adminAuth = require('../middleware/adminAuthenticate');

const router = express.Router();

router.patch('/update-detail', auth, updateUserData);
router.get('/search', auth, searchUser);
router.get('/getUser/:id', auth, getUserData);
router.get('/getAllUsers', auth, getAllUserData);
router.get('/get_user_secure_data/:id', auth, getUserSecureData);
router.get('/getUserByUsername/:username', auth, getUserByUsername);
router.get('/search/users/', auth, searchUserStartWith);
router.get('/getKYCStatusAndType/:id', getKYCStatusAndType);
router.post('/updateKYCStatusAndType', auth, updateKYCStatusAndType);
router.post('/updateResponseRate', auth, updateResponseRate);
router.get('/getUsersWithKYCNotIncomplete', auth, getUsersWithKYCNotIncomplete);
router.get('/blocked', auth, getBlockedUsers);
router.post('/social', auth, getSocials);
router.post('/social/save', auth, saveSocial);
router.post('/social/delete', auth, deleteSocial);
router.post('/UpdateAssists/:id', auth, UpdateAssists);
router.post('/UpdaterefAssists/:id', auth, UpdaterefAssists);
// Admin routes
router.get('/socials', adminAuth, getSocialsAdmin);
router.patch('/social/:socialId/verify', adminAuth, verifySocial);
router.patch('/social/:socialId/reject', adminAuth, rejectSocial);
router.patch(
  '/update-user-important-details',
  adminAuth,
  setUserImportantDetails
);
router.post('/BlockUser/:id', auth, BlockUser);
router.post('/consultantReport/:userName', auth, reportSpam);
router.get('/getHostBlockuserDetails/:id', auth, getHostBlockuserDetails);
router.put('/add_views_to_profile/:id', auth, addViewsToProfile);

module.exports = router;
