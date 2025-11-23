const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const walletBalanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  amount: { type: Number, default: 0 },
  hash: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now },
});

walletBalanceSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model('WalletBalance', walletBalanceSchema);
