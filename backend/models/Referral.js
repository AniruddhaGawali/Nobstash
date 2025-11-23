const mongoose = require("mongoose");
const referralSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Auction",
    required: true,
  },
  referralCode: { type: String, required: true, unique: true },
  referralLink: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  successfulReferrals: { type: Number, default: 0 }, // Add this line
  visits: [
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
  Bids: [{ type: mongoose.Schema.Types.ObjectId, ref: "Bid" }],
  AffiliationID: {
    type: String,
    unique: true,
  },
  Status: {
    type: String,
    enum: ["Active", "Disabled","Pending","Initiated","Successful"],
    default: "Active",
  },
});
referralSchema.pre("save", async function (next) {
  if (this.isNew) {
    const generateUniqueAffiliationId = async () => {
      const randomAlpha = () =>
        Array.from({ length: 6 }, () =>
          String.fromCharCode(65 + Math.floor(Math.random() * 26))
        ).join("");
      const randomNum = () =>
        Math.floor(100000 + Math.random() * 900000).toString();
      let affiliationId;
      let isUnique = false;

      while (!isUnique) {
        affiliationId = `${randomAlpha()}${randomNum()}`;
        // console.log(affiliationId);
        const existingAffiliation = await mongoose.models.Referral.findOne({
          AffiliationID: affiliationId,
        });
        if (!existingAffiliation) {
          isUnique = true;
        }
      }
      return affiliationId;
    };

    this.AffiliationID = await generateUniqueAffiliationId();
  }
  next();
});
module.exports = mongoose.model("Referral", referralSchema);
