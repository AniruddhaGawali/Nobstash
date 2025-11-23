const mongoose = require("mongoose");

const directSellSchema = new mongoose.Schema(
  {
    hostName: {
      type: String,
    },
    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    category: {
      type: String,
    },
    subcategory: {
      type: String,
    },
    brand: {
      type: String,
    },
    productService: {
      type: String,
    },
    description: {
      type: String,
    },
    mrp: {
      type: Number,
    },
    modelNumber: {
      type: String,
    },
    variants: {
      type: Object
    },
    seller:{
      type: String
    },
    country:{
      type: String
    },
    details:{
      type: [Object]
    },
    location: {
      type: [Object],
    },
    imageURL: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["Pending", "Unlist", "Listed", "Rejected", "Revoked"],
      default: "Pending",
    },
    remarks: {
      type: String,
      default: null,
    },
    // users: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    productId: {
      type: String,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

directSellSchema.pre("save", async function (next) {
  if (this.isNew) {
    const generateUniqueProductId = async () => {
      const randomAlpha = () =>
        Array.from({ length: 6 }, () =>
          String.fromCharCode(65 + Math.floor(Math.random() * 26))
        ).join("");
      const randomNum = () =>
        Math.floor(100000 + Math.random() * 900000).toString();
      let productId;
      let isUnique = false;

      while (!isUnique) {
        productId = `${randomAlpha()}${randomNum()}`;
        const existingProduct = await mongoose.models.DirectSell.findOne({
          productId: productId,
        });
        if (!existingProduct) {
          isUnique = true;
        }
      }
      return productId;
    };

    this.productId = await generateUniqueProductId();
  }
  next();
});

module.exports = mongoose.model("DirectSell", directSellSchema);
