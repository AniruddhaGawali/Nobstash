const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const PromotionProductSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    note: {
      type: String,
    },
    type: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    maxQuantity: {
      type: Number,
      required: true,
    },
    cartID:{
      type: String,
    },
    reference: {
      type: String,
      required: true,
    },
    scheduledDate: {
      type: Date,
    },
    RescheduledDate: {
      type: Date,
    },
    remarks: {
      type: String,
    },
    documents: {
      type: String,
    },
    comments: {
      type: String,
    },
    consultantStatus: {
      type: String,
      required: true,
      enum: ['waiting', 'approved', 'reschedule', 'rejected', 'completed','cancelled','closed'],
    },
    productID: {
      type: String,
      unique: true,
    },
    payoutStatus: {
      type: String,
      default: 'pending',
      enum: ['pending', 'initiated', 'successful', 'completed', 'disbled','cancelled','created'],
    },
    fee:{
      type: Number,
    },
    otp:{
      type: String,
    },
    attempts:{
      type: Number,
      default:5,
    }
  },
  {
    timestamps: true,
  }
);

PromotionProductSchema.pre("save", async function (next) {
  if (this.isNew) {
    const generateUniqueCartId = async () => {
      const randomAlpha = () =>
        Array.from({ length: 4 }, () =>
          String.fromCharCode(65 + Math.floor(Math.random() * 26))
        ).join("");
      const randomNum = () =>
        Math.floor(100000 + Math.random() * 900000).toString();
      let cartId;
      let isUnique = false;

      while (!isUnique) {
        cartId = `${randomAlpha()}${randomNum()}`;
        // console.log(cartId);
        const existingId = await mongoose.models.PromotionProduct.findOne({
          productID: cartId,
        });
        if (!existingId) {
          isUnique = true;
        }
      }
      return cartId;
    };

    this.productID = await generateUniqueCartId();
  }
  next();
});

PromotionProductSchema.plugin(mongooseQuerySizeLogger);

const PromotionProduct = mongoose.model(
  'PromotionProduct',
  PromotionProductSchema
);

module.exports = PromotionProduct;
