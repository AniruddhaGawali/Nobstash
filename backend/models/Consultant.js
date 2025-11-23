const mongoose = require("mongoose");
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const consultantSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    service: {
      type: String,
      required: true,
    },

    documents: {
      type: [String],
      required: true,
    },

    agreeToTerms: {
      type: Boolean,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    fees: {
      type: Number,
      required: true,
      default: 10,
    },

    responseTime: {
      type: String,
      enum: ["1 Day", "2 Days", "3 Days", "1 Week"],
      required: true,
      default: "1 Day",
    },
    tags: [{
      type: String,
    }],

    remarks: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

consultantSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model("Consultant", consultantSchema);
