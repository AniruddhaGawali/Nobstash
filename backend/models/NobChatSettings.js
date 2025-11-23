const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const characterCoinsSchema = new Schema({
  characters: { type: Number },
  coins: { type: Number },
  multipliedCoins: { type: Number }  // Added field to store multiplied coins
});

const nobChatSettingsSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  isDisabled: { type: Boolean, required: true },
  multiple: { type: Number },
  characterCoins: [characterCoinsSchema],
});

nobChatSettingsSchema.plugin(mongooseQuerySizeLogger);

const NobChatSettings = mongoose.model('NobChatSettings', nobChatSettingsSchema);

module.exports = NobChatSettings;
