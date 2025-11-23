  const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const consultationCouponSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    consultantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Consultant',
      required: true,
    },

    code: {
      type: String,
      required: true,
    },

    promotion: {
      offer: {
        type: String,
        enum: ['Buy 1', 'Buy 2', 'Buy 3', 'Buy 4'],
      },
    },

    appointment: {
      discount: {
        type: Number,
      },
    },

    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

consultationCouponSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model('ConsultationCoupon', consultationCouponSchema);
