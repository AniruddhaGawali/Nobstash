const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const messageSchema = new mongoose.Schema(
  {
    user1: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    user2: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    roomId: { type: String, required: true },
    permitStatus: {
      type: String,
      default: 'rejected',
      enum: ['requested', 'accepted', 'rejected'],
    },
    requestBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

messageSchema.plugin(mongooseQuerySizeLogger);
module.exports = mongoose.model('ConsultationChatPermit', messageSchema);
