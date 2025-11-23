const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

// Coupon schemma
const couponSchema = new mongoose.Schema({
  promotion: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ConsultationCoupon'
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ConsultationCoupon'
  }
});

// Cart Schema
const userCartSchema = new mongoose.Schema({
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
  CartID: {
    type: String,
    unique: true,
  },
  promotions: [{
    reference: {
      type: mongoose.Schema.Types.ObjectId
    },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PromotionTemplate'
    },
    addedTime: {
      type: Date,
    },
    itemID: {
      type: String,
      unique: true,
    },
  }],
  appointment: {
    reference: {
      type: mongoose.Schema.Types.ObjectId
    },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AppointmentTemplate'
    },
    addedTime: {
      type: Date,
    },
    itemID: {
      type: String,
      unique: true,
    },
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  comments: {
    type: String,
  },
  documents: {
    type: String,
  },
  grandTotal: {
    type: Number,
  },
  coupons: couponSchema,
  scheduledDate: {
    type: Date,
    default: Date.now,
  }
});

userCartSchema.pre("save", async function (next) {
  if (this.isNew) {
    const generateUniqueCartId = async () => {
      const randomAlpha = () =>
        Array.from({ length: 6 }, () =>
          String.fromCharCode(65 + Math.floor(Math.random() * 26))
        ).join("");
      const randomNum = () =>
        Math.floor(100000 + Math.random() * 900000).toString();
      let cartId;
      let isUnique = false;

      while (!isUnique) {
        cartId = `${randomAlpha()}${randomNum()}`;
        // console.log(cartId);
        const existingId = await mongoose.models.UserCart.findOne({
          CartID: cartId,
        });
        if (!existingId) {
          isUnique = true;
        }
      }
      return cartId;
    };

    this.CartID = await generateUniqueCartId();
  }
  next();
});

userCartSchema.plugin(mongooseQuerySizeLogger);

const UserCart = mongoose.model('UserCart', userCartSchema);

module.exports = UserCart;
