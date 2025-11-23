const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const walletTransactionSchema = new mongoose.Schema({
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
    required: true,
  },
  status: {
    type: String,
    enum : ['invalid','created','authorized','captured','failed','refundable','refunding','refunded','refund_failed'],
    required: true,
  },
  invoice: {
    type: String
  },
  invoiceID: {
    type: String
  },
  balanceCredited: {
    type: Boolean,
    default: false,
  }
});

walletTransactionSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model('WalletTransaction', walletTransactionSchema);
