const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const AppointmentProductSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    note: {
      type: String,
    },
    price: {
      type: Number,
      required: true,
    },
    time: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      required: true,
      enum: ['hour', 'min'],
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
      enum: ['waiting', 'approved', 'reschedule', 'rejected', 'completed','closed','cancelled'],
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

AppointmentProductSchema.pre("save", async function (next) {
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
        const existingId = await mongoose.models.AppointmentProduct.findOne({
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

AppointmentProductSchema.plugin(mongooseQuerySizeLogger);

const AppointmentProduct = mongoose.model(
  'AppointmentProduct',
  AppointmentProductSchema
);

module.exports = AppointmentProduct;
