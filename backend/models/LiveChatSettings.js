const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const characterCoinsSchema = new Schema({
  characters: { type: Number },
  coins: { type: Number },
  multipliedCoins: { type: Number }
});

// Default character coins array
const defaultCharacterCoins = [
  { characters: 50, coins: 5, multipliedCoins: 5 },
  { characters: 100, coins: 8, multipliedCoins: 8 },
  { characters: 150, coins: 10, multipliedCoins: 10 },
  { characters: 200, coins: 12, multipliedCoins: 12 },
  { characters: 250, coins: 15, multipliedCoins: 15 },
];

const liveChatSettingsSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  isDisabled: { type: Boolean, default: false }, 
  multiple: { type: Number, default: 1 },  // Default to 1
  characterCoins: { type: [characterCoinsSchema], default: defaultCharacterCoins }
});

liveChatSettingsSchema.plugin(mongooseQuerySizeLogger);

const LiveChatSettings = mongoose.model('LiveChatSettings', liveChatSettingsSchema);

module.exports = LiveChatSettings;
