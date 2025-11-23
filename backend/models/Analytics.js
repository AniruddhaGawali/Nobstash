const mongoose = require("mongoose");
const mongooseQuerySizeLogger = require("../middleware/mongooseQuerySizeLogger");

const analyticsSchema = new mongoose.Schema(
  {
    auctionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auction",
      required: true,
      unique: true,
    },
    viewsCount: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        viewedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    uniqueViews: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    likes: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    },
    unauthorisedViews: [
      {
        viewedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    shareCount: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    },
  },
  { timestamps: true }
);

analyticsSchema.plugin(mongooseQuerySizeLogger);

const Analytics = mongoose.model("Analytics", analyticsSchema);

module.exports = Analytics;
