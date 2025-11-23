const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const transactionSchema = new mongoose.Schema({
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
  paymentMethod: {
    type: String,
  },
  balanceCredited: {
    type: Boolean,
    default: false,
  }
});

transactionSchema.plugin(mongooseQuerySizeLogger);

const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;