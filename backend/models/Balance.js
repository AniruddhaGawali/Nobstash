const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const balanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,  
  },
  amount: { type: Number, default: 0 },
  hash: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now },
});

const Balance = mongoose.model('Balance', balanceSchema);

balanceSchema.plugin(mongooseQuerySizeLogger);

module.exports = Balance;
