const mongoose = require("mongoose");
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    auctionId: { type: mongoose.Schema.Types.ObjectId, ref: "Auction" },
    type: {
      type: String,
      enum: ["auction", "admin"],
    },
    message: { type: String, required: true },
    title: { type: String, required: true },
    read: { type: Boolean, default: false },
    type: {
      type: String,
      enum: [
        "auction",
        "admin",
        "user",
        "message",
        "transaction",
        "social",
        "registration",
        "bid",
        "affiliation",
        "kyc",
        "livechatsettings",
        "nobchatsettings",
        "settlement",
        "AdminAuction",
        "AdminBr",
      ],
    },
    isAuctionStatus: {
      type: String,
      enum: [
        "Pending",
        "Approved",
        "Rejected",
        "Revoke",
        "Hosted",
        "Live",
        "Closed",
        "Schedule",
        "Hold"
      ],
    },
  },
  { timestamps: true }
);

notificationSchema.pre("save", function (next) {
  // console.log("this.isNew", this.isNew);
  if (this.isNew) {
    // console.log(this);
    const io = require("../io").getIo();

    io.to(this.userId.toString()).emit("receiveNotifications", [this]);
  }
  next();
});

notificationSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model("Notification", notificationSchema);
