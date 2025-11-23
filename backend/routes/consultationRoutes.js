const express = require('express');
const auth = require('../middleware/authenticate');
const adminAuth = require('../middleware/adminAuthenticate');
const {
  createAppointmentTemplate,
  deleteAppointmentTemplate,
  editAppointmentTemplate,
  getAppointmentTemplateById,
  getAppointmentTemplatesByUserId,
} = require('../controllers/appointmentTemplateController');
const consultantAuth = require('../middleware/consultantAuthenticate');

const {
  createPromotionTemplate,
  deletePromotionTemplate,
  editPromotionTemplate,
  getPromotionTemplateById,
  getPromotionTemplatesByUserId,
} = require('../controllers/promotionTemplateController');

const {
  createConsultant,
  getConsultantsById,
  getAllConsultants,
  getConsultantsByUserId,
  updateConsultantStatus,
  updateConsultantFeesAndResponseTime,
} = require('../controllers/consulationController');

const {
  createCoupon,
  deleteCoupon,
  getCoupons,
  getCouponsForUser,
  getCouponById,
} = require('../controllers/consultationCouponController');

const {
  updateCart,
  clearCart,
  finalizeCart,
  getUserCart,
  updateProductStatus,
  findCartsByUserId,
  findCartsByConsultantId,
  findCartByUserIdAndConsultantId,
  getAllPromotionsOfConsultant,
  getConsultantsByUserIdParams,
  getCart,
  getOTP,
  promotionOTP,
  appointmentOTP,
  getAppointmentProducts,
  getPromotionProducts,
  getPromotion,
  getAppointment
} = require('../controllers/cartController');

const {
  getChatHistory,
  changePermitStatus,
  getChatPermits,
  getChatsOfUser,
} = require('../controllers/consultationChatController');

const router = express.Router();

router.post('/consultant', auth, createConsultant);
router.get('/consultant', auth, getConsultantsByUserId);
router.get('/consultant/params/:id', auth, getConsultantsByUserIdParams);
router.put('/consultant/fees', auth, updateConsultantFeesAndResponseTime);
router.get('/consultant/all', adminAuth, getAllConsultants);
router.get('/consultant/:id', adminAuth, getConsultantsById);
router.put('/consultant/status/:id', adminAuth, updateConsultantStatus);

router.post(
  '/appointment/templete/create',
  consultantAuth,
  createAppointmentTemplate
);
router.put(
  '/appointment/templete/:id',
  consultantAuth,
  editAppointmentTemplate
);
router.delete(
  '/appointment/templete/:id',
  consultantAuth,
  deleteAppointmentTemplate
);
router.get(
  '/appointment/templete/user/:userId',
  auth,
  getAppointmentTemplatesByUserId
);
router.get(
  '/appointment/templete/:templateId',
  auth,
  getAppointmentTemplateById
);

// Promotion Template Routes
router.post(
  '/promotion/templete/create',
  consultantAuth,
  createPromotionTemplate
);
router.put('/promotion/templete/:id', consultantAuth, editPromotionTemplate);
router.delete(
  '/promotion/templete/:id',
  consultantAuth,
  deletePromotionTemplate
);
router.get(
  '/promotion/templete/user/:userId',
  auth,
  getPromotionTemplatesByUserId
);

router.get('/promotion/templete/:templateId', auth, getPromotionTemplateById);
router.get('/otp/:cartId', auth, getOTP);
router.post('/promotionOTP/:id/:otp', consultantAuth, promotionOTP);
router.post('/appointmentOTP/:id/:otp', consultantAuth, appointmentOTP);

router.post('/coupon', consultantAuth, createCoupon);
router.delete('/coupon', consultantAuth, deleteCoupon);
router.get('/coupon', consultantAuth, getCoupons);
router.get('/coupon/user/:consultantUserID', auth, getCouponsForUser);
router.get('/coupon/:couponID', consultantAuth, getCouponById);

router.post('/cart/self/finalize', auth, finalizeCart);
router.put('/cart/self/update', auth, updateCart);
router.put('/cart/clear', auth, clearCart);
router.get('/cart/self/:consultantId', auth, getUserCart);
router.get('/cart/:id', auth, getCart);
router.put('/cart/product/status/:cartId', auth, updateProductStatus);
router.get('/cart/user/:userId', auth, findCartsByUserId);
router.get('/cart/consultant/:consultId', auth, findCartsByConsultantId);
router.get(
  '/cart/user/:userId/consultant/:consultId',
  auth,
  findCartByUserIdAndConsultantId
);


router.get('/promotions/admin/getPromotionProducts', adminAuth, getPromotionProducts);
router.get('/appointments/admin/getAppointmentProducts', adminAuth, getAppointmentProducts);
router.get('/app/admin/:id', adminAuth, getAppointment);
router.get('/promo/admin/:id', adminAuth, getPromotion);

router.get('/cart/promotion', auth, getAllPromotionsOfConsultant);
router.get('/chat/:roomId', auth, getChatHistory);
router.get('/chat/permit/:roomId', auth, getChatPermits);
router.put('/chat/permit', auth, changePermitStatus);
router.get('/chat/user/:userId', auth, getChatsOfUser);

module.exports = router;
