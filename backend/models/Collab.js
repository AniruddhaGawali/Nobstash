const mongoose = require("mongoose");
const collabSchema = new mongoose.Schema({
  UserId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
  AuctionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Auction",
    required: true,
  },
  HostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Auction",
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
  CollabID: {
    type: String,
    unique: true,
  },
  CollabCommission: {
    type: Number,
    // unique: true,
  },
  Status: {
    type: String,
    enum: ["Active", "Rejected","Pending","Initiated","Successful"],
    default: "Active",
  },
});
collabSchema.pre("save", async function (next) {
  if (this.isNew) {
    const generateUniqueCollabId = async () => {
      const randomAlpha = () =>
        Array.from({ length: 6 }, () =>
          String.fromCharCode(65 + Math.floor(Math.random() * 26))
        ).join("");
      const randomNum = () =>
        Math.floor(100000 + Math.random() * 900000).toString();
      let collabId;
      let isUnique = false;

      while (!isUnique) {
        collabId = `${randomAlpha()}${randomNum()}`;
        const existingCollab = await mongoose.models.Collab.findOne({
            CollabID: collabId,
        });
        if (!existingCollab) {
          isUnique = true;
        }
      }
      return collabId;
    };

    this.CollabID = await generateUniqueCollabId();
  }
  next();
});
module.exports = mongoose.model("Collab", collabSchema);
