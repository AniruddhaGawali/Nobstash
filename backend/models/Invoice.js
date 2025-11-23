const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const invoiceSchema = new mongoose.Schema({
  url: { type: String, required: true, unique: true  },
  reference: { type: mongoose.Schema.Types.ObjectId },
  number: { type: String, required: true },
  type: { type: String, default: "misc" },
  date: { type: Date, default: Date.now },
});

invoiceSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model('Invoice', invoiceSchema);