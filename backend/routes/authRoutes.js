const express = require('express');
const {
  signup,
  login,
  verifyUser,
  generateResetToken,
  verifyAndResetPassword,
  loginWithToken,
  verifyAdmin,
  verifyUserByAdmin,
  verify2FAUser,
  resentOTP,
} = require('../controllers/authController');

const {
  getIs2FAEnabled,
  updateIs2FAEnabled,
} = require('../controllers/userController');

const auth = require('../middleware/authenticate');
const adminAuth = require('../middleware/adminAuthenticate');

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/verify-admin', verifyAdmin);
router.post('/verify-user', verifyUser);
router.get('/2fa', auth, getIs2FAEnabled);
router.patch('/2fa', auth, updateIs2FAEnabled);
router.post('/2fa', verify2FAUser);
router.post('/forgot-password', generateResetToken);
router.post('/reset-password', verifyAndResetPassword);
router.post('/token', auth, loginWithToken);
router.post('/resend-otp', resentOTP);

// Admin routes
router.patch('/verify-user-by-admin', adminAuth, verifyUserByAdmin);

module.exports = router;
