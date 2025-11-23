const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const messageSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true  },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, default: "" },
  reply: { type: String, default: "" },
  wordCount: { type: Number, default: 0 },
  coins: { type: Number, default: 0 },
  sendTime: { type: Date, default: Date.now },
  replyTime: { type: Date },
  unread: { type: Boolean, default: true },
  adminApproval: { type: String, enum : ['pending','initiated','completed']},
  platformFee: { type: Number, default: 0 },
  payout: { type: Number, default: 0 },
  payoutStatus: { type: String, enum : ['pending','initiated','completed']},
});

messageSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model('Message', messageSchema);