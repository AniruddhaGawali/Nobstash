const mongoose = require("mongoose");
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const notifySchema = new mongoose.Schema({
  auctionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Auction",
    index: true,
  },
  hostId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
  type: {
    type: String,
    enum: ["auction", "user"],
    required: true,
  },
  usersId: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
});

notifySchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model("Notify", notifySchema);
