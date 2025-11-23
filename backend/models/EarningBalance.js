const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const earningBalanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,  
  },
  amount: { type: Number, default: 0 },
  hash: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now },
});

const EarningBalance = mongoose.model('EarningBalance', earningBalanceSchema);

earningBalanceSchema.plugin(mongooseQuerySizeLogger);

module.exports = EarningBalance;
