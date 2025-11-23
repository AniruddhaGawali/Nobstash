const mongoose = require("mongoose");
const mongooseQuerySizeLogger = require("../middleware/mongooseQuerySizeLogger");

const bidderSchema = new mongoose.Schema(
  {
    userID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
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
    userName: {
      type: String,
      required: true,
    },
    State: {
      type: String,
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
    Email: {
      type: String,
      required: true,
    },
    MobileNo: {
      type: String,
      required: true,
    },
    AllotedQuantity: {
      type: Number,
      default: 0,
    },
    BidderRegistrationId: {
      type: String,
      unique: true,
    },
    BidderSummary: {
      type: String,
    },
    regType:{
      type: String,
      enum: ["self", "host"],
      default: "self",
    },
    platformFee: { type: Number, default: 0 },
    payout: { type: Number, default: 0 },
    payoutStatus: { type: String, enum : ['pending','initiated','completed']},
  },
  { timestamps: true }
);
bidderSchema.pre("save", async function (next) {
  if (this.isNew) {
    const generateUniqueBidId = async () => {
      const randomAlpha = () =>
        Array.from({ length: 4 }, () =>
          String.fromCharCode(65 + Math.floor(Math.random() * 26))
        ).join("");
      const randomNum = () =>
        Math.floor(1000 + Math.random() * 9000).toString();
      let bidderRegistrationId;
      let isUnique = false;
      while (!isUnique) {
        bidderRegistrationId = `${randomAlpha()}${randomNum()}`;
        const existingBiddder = await mongoose.models.Bidder.findOne({
          BidderRegistrationId: bidderRegistrationId,
        });
        if (!existingBiddder) {
          isUnique = true;
        }
      }
      return bidderRegistrationId;
    };

    this.BidderRegistrationId = await generateUniqueBidId();
  }
  next();
});

bidderSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model("Bidder", bidderSchema);
