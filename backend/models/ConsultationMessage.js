const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    roomId: { type: String, required: true },
    content: { type: String, default: '' },
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ConsultationMessage',
    },
    isRead: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

messageSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model('ConsultationMessage', messageSchema);
