const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');
const SchemaTypes = mongoose.Schema.Types;

const earningTransactionSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  date: {
    type: Date,
    default: Date.now,
  },
  particulars: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  balanceInitial: {
    type: Number,
  },
  balanceAfter: {
    type: Number,
  },
  razorId: {
    type: String,
  },
  status: {
    type: String,
    enum : ['invalid','created','authorized','captured','failed','refundable','refunding','refunded','refund_failed','pending'],
    required: true,
  },
  paymentMethod: {
    type: String,
  },
  balanceCredited: {
    type: Boolean,
    default: false,
  },
  transactionID: {
    type: String,
    unique: true,
  },
  settlement:  {type:  SchemaTypes.Mixed},
});

earningTransactionSchema.pre("save", async function (next) {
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
        const existingId = await mongoose.models.EarningTransaction.findOne({
          CartID: cartId,
        });
        if (!existingId) {
          isUnique = true;
        }
      }
      return cartId;
    };

    this.transactionID = await generateUniqueCartId();
  }
  next();
});

earningTransactionSchema.plugin(mongooseQuerySizeLogger);

const EarningTransaction = mongoose.model('EarningTransaction', earningTransactionSchema);

module.exports = EarningTransaction;