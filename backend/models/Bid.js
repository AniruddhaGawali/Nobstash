const mongoose = require("mongoose");
const mongooseQuerySizeLogger = require("../middleware/mongooseQuerySizeLogger");

const bidSchema = new mongoose.Schema(
  {
    userID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bidAmount: {
      type: Number,
      required: true,
    },
    collectedAmount: {
      type: Number,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      required: true,
    },
    hash: {
      type: String,
      required: true,
    },
    auctionID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auction",
      required: true,
    },
    auctionType: {
      type: String,
      enum: ["public", "private", "restricted", "offline"],
      required: true,
      default: "public",
    },
    regType: {
      type: String,
      enum: ["self", "host"],
      default: "self",
    },
    userName: {
      type: String,
      required: true,
    },
    State: {
      type: String,
    },
    Pincode: {
      type: String,
    },
    Address: {
      type: String,
    },
    BidderId: {
      type: String,
      enum: ["random", "username"],
      default: "random",
    },
    BidderRegistrationId: {
      type: String,
    },
    Email: {
      type: String,
      required: true,
    },
    MobileNo: {
      type: String,
      required: true,
    },
    Quantity: {
      type: Number,
      default: 1,
    },
    AllotedQuantity: {
      type: Number,
      default: 0,
    },
    OTP: {
      type: String,
    },
    DeliveryStatus: {
      type: String,
      enum: ["Shipped", "Delivered", "Order Placed"],
      default: "Order Placed",
    },
    Refund: {
      type: Number,
      default: 0,
    },
    Status: {
      type: String,
      enum: ["successful", "unsuccessful", "Partially successful", "canceled"],
      default: "unsuccessful",
    },
    BidId: {
      type: String,
      unique: true,
    },
    BidsPayoutStatus: {
      type: String,
      enum: ["Pending", "Initiated", "Successful"],
      default: "Pending",
    },
    bidderEmd: {
      type: Boolean,
      default: false,
    },
    emdPercent: {
      type: Number,
    },
    emdAmount: {
      type: Number,
    },
  },
  { timestamps: true }
);

bidSchema.pre("save", async function (next) {
  if (this.isNew) {
    const generateUniqueBidId = async () => {
      const randomAlpha = () =>
        Array.from({ length: 4 }, () =>
          String.fromCharCode(65 + Math.floor(Math.random() * 26))
        ).join("");
      const randomNum = () =>
        Math.floor(1000 + Math.random() * 9000).toString();
      let bidId;
      let isUnique = false;

      while (!isUnique) {
        bidId = `${randomAlpha()}${randomNum()}`;
        const existingBid = await mongoose.models.Bid.findOne({ BidId: bidId });
        if (!existingBid) {
          isUnique = true;
        }
      }
      return bidId;
    };

    this.BidId = await generateUniqueBidId();
  }
  next();
});

bidSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model("Bid", bidSchema);
