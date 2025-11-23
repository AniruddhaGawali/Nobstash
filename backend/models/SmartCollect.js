const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const SmartCollectSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  virtualAccountId: { type: String, required: true },
  customerId: { type: String, required: true },
  receivers: { type: Array, default: [] },
  closeBy: { type: Number },
  notes: { type: Map, of: String },
  createdAt: { type: Number },
});

SmartCollectSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model('SmartCollect', SmartCollectSchema);
