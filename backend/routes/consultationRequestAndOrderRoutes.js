const express = require('express');
const consultantAuth = require('../middleware/consultantAuthenticate');
const auth = require("../middleware/authenticate");

const {
  getPromotionsByConsultantId,
  getAppointmentByConsultantId,
  updateStatusOfAppointment,
  updateStatusOfPromotion,
  getAppointmentById,
  getPromotionById,
  getAppointmentOrderByConsultantId,
  getPromotionsOrderByConsultantId,
  getAllCartsOfUser,
  payForCart,
  rejectCart,
  rejectPromotion,
  rejectAppointment,
  getPromotionsByConsultantIdByCart,
  payForAppointment,
  payForPromotions,
  updatePromotion,
  updateAppointment
} = require('../controllers/consultationRequestAndOrderController');

const router = express.Router();

router.get(
  '/promotions/:consultantId',
  consultantAuth,
  getPromotionsByConsultantId
);
router.get(
  '/promotions/cart/:consultantId',
  consultantAuth,
  getPromotionsByConsultantIdByCart
);

router.get(
  '/appointment/:consultantId',
  consultantAuth,
  getAppointmentByConsultantId
);

router.get('/promotion/id/:promotionId', consultantAuth, getPromotionById);
router.get(
  '/appointment/id/:appointmentId',
  consultantAuth,
  getAppointmentById
);

router.get(
  '/appointment-order/:consultantId',
  consultantAuth,
  getAppointmentOrderByConsultantId
);

router.get(
  '/promotion-order/:consultantId',
  consultantAuth,
  getPromotionsOrderByConsultantId
);

router.patch(
  '/update-promotion-status',
  consultantAuth,
  updateStatusOfPromotion
);

router.patch(
  '/update-appointment-status',
  consultantAuth,
  updateStatusOfAppointment
);

router.patch(
  '/updatePromotion',
  consultantAuth,
  updatePromotion
);

router.patch(
  '/updateAppointment',
  consultantAuth,
  updateAppointment
);

router.get('/user/:userId', auth, getAllCartsOfUser);

router.post('/pay/:cartId', consultantAuth, payForCart);
router.post('/pay/appointment/:id/:coupon', auth, payForAppointment);
router.post('/pay/promotions/:id/:coupon', auth, payForPromotions);
router.post('/reject/:cartId', consultantAuth, rejectCart);
router.post('/reject/promotion/:Id/:cartId', consultantAuth, rejectPromotion);
router.post('/reject/appointment/:Id/:cartId', consultantAuth, rejectAppointment);

module.exports = router;
