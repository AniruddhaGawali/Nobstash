const Consultant = require('../models/Consultant');
const User = require('../models/User');
const ConsultationCoupon = require('../models/ConsultationCoupon');

exports.createCoupon = async (req, res) => {
  try {
    const { userID, consultantID, code, promotion, appointment } = req.body;

    const couponExist = await ConsultationCoupon.findOne({
      $and: [{ code }, { consultantId: consultantID },{status: "active"}],
    });

    if (couponExist) {
      return res.status(400).json({ message: 'Coupon already exists' });
    }

    const coupon = new ConsultationCoupon({
      userId: userID,
      consultantId: consultantID,
      code,
      promotion: promotion ? { offer: promotion } : null,
      appointment: appointment ? { discount: appointment } : null,
    });

    await coupon.save();
    res.status(201).json(coupon);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

exports.getCoupons = async (req, res) => {
  try {
    const { userID } = req.body;

    const coupons = await ConsultationCoupon.find({
      userId: userID,
    });

    res.status(200).json(coupons);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

exports.getCouponsForUser = async (req, res) => {
  try {
    const { consultantUserID } = req.params;
    console.log(consultantUserID, typeof consultantUserID)
    if(consultantUserID!=="undefined"){
      const coupons = await ConsultationCoupon?.find({
        userId: consultantUserID,
      });
    console.log(consultantUserID, typeof consultantUserID, coupons)
    res.status(200).json(coupons);

    }
   
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

exports.getCouponById = async (req, res) => {
  try {
    const { couponID } = req.body;

    const coupon = await ConsultationCoupon.findById(couponID);

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    res.status(200).json(coupon);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    const { couponID } = req.body;
    // console.log(couponID)
    const coupon = await ConsultationCoupon.findByIdAndUpdate(couponID,{status:"inactive"});
    // console.log(coupon)

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    res.status(200).json({ message: 'Coupon deleted' });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};
