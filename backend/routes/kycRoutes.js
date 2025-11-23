const express = require('express');
const router = express.Router();
const kycController = require('../controllers/kycController');
const auth = require("../middleware/authenticate");
const adminAuth = require("../middleware/adminAuthenticate");

// post
router.post('/aadhaar/generate-otp',auth,kycController.generateOTP);
router.post('/aadhaar/verify-otp',auth, kycController.verifyOTP);
router.post('/pan/verify-individual-pan',auth, kycController.verifyIndividualPAN);
router.post('/pan/verify-company-pan',auth, kycController.verifyCompanyPAN);
router.post('/gst/verify-gstin',auth, kycController.verifyGSTIN);
router.post('/cin/verify-cin',auth, kycController.verifyCIN);
router.post('/bank/verify-bank',auth, kycController.verifyBankDetails);

// get
router.get('/aadhaar/:user_id',auth, kycController.getAadhaarData);
router.get('/pan/:user_id',auth, kycController.getPanData);
router.get('/gst/:user_id',auth, kycController.getGstData);
router.get('/cin/:user_id',auth, kycController.getCinData);
router.get('/bank/:user_id',auth, kycController.getBankData);

// update
router.post('/aadhaar/update-kyc-status',auth, kycController.updateAadhaarKycStatus);
router.post('/pan/update-kyc-status',auth, kycController.updatePanKycStatus);
router.post('/gst/update-kyc-status',auth, kycController.updateGstKycStatus);
router.post('/cin/update-kyc-status',auth, kycController.updateCinKycStatus);
router.post('/bank/update-kyc-status',auth, kycController.updateBankKycStatus);

// update remarks
router.post('/aadhaar/update-remark',auth, kycController.updateAadhaarRemark);
router.post('/pan/update-remark',auth, kycController.updatePanRemark);
router.post('/gst/update-remark',auth, kycController.updateGstRemark);
router.post('/cin/update-remark',auth, kycController.updateCinRemark);
router.post('/bank/update-remark',auth, kycController.updateBankRemark);

// Route to reset all KYC data for a user
router.post('/kyc/reset',auth, kycController.resetKycData);

module.exports = router;
