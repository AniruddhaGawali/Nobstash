const mongoose = require("mongoose");
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const nobCoins = new mongoose.Schema({
  type: {
    type: String,
    emum: ["live-chat", "chat"],
    unique: true,
  },
  coins: {
    50: { type: Number, default: 0 },
    100: { type: Number, default: 0 },
    150: { type: Number, default: 0 },
    200: { type: Number, default: 0 },
    250: { type: Number, default: 0 },
  },
});

nobCoins.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model("NobCoins", nobCoins);
