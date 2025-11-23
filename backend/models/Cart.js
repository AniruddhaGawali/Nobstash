const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

// Coupon schemma
const couponSchema = new mongoose.Schema(
  {
    promotion: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ConsultationCoupon',
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ConsultationCoupon',
    },
  },
  {
    timestamps: true,
  }
);

// Cart Schema
const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    consultantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    cartID:{
      type: String,
    },
    promotions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PromotionProduct',
      },
    ],
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AppointmentProduct',
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    coupons: couponSchema,
    status: {
      type: String,
      required: true,
      enum: ['created', 'completed', 'failed','rejected','partial', 'full', 'appointment','promotions'],
    },
    grandTotal: {
      type: Number,
    },
    paid: [{
      for:{
        type: String,
        enum: ['appointment', 'promotion','cart' ],
      },
      transaction:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
      },
      amount:{
      type: Number,
      },
      updatedAt:{
        type: Date,
        default: Date.now(),
      },
    }],
    refund: [{
      for:{
        type: String,
        enum: ['appointment', 'promotion','cart' ],
      },
      productID:{
        type: String,
      },
      transaction:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
      },
      amount:{
      type: Number,
      },
      updatedAt:{
        type: Date,
        default: Date.now(),
      },
    }],
    platformFee: {
      type: Number,
    },
    consultRequestFee: {
      type: Number,
    },
    consultRequestTime: {
      type: String,
    },
    providerFee:{
      type: Number,
    }
  },
  {
    timestamps: true,
  }
);

cartSchema.plugin(mongooseQuerySizeLogger);

const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;
