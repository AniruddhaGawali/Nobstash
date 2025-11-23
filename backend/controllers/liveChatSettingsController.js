const LiveChatSettings = require('../models/LiveChatSettings');
const Notification = require('../models/Notification');
const User = require('../models/User');

const saveLiveChatSettings = async (req, res) => {
  const { userId, multiple, characterCoins } = req.body;

  try {
    // Calculate multiplied coins
    const updatedCharacterCoins = characterCoins.map(item => ({
      ...item,
      multipliedCoins: item.coins * multiple
    }));

    // Check if settings already exist for the user
    let settings = await LiveChatSettings.findOne({ user: userId });

    if (settings) {
      // Update existing settings
      settings.multiple = multiple;
      settings.characterCoins = updatedCharacterCoins;
    } else {
      // Create new settings if not found
      settings = new LiveChatSettings({
        user: userId,
        multiple,
        characterCoins: updatedCharacterCoins,
      });
    }

    await settings.save();

    // notification
    const notification = new Notification({
      userId: userId,
      type: "livechatsettings",
      title: "Live Nob Chat Settings",
      message: `Live Nob Chat Settings has been updated`,
    });
    await notification.save();

    res.status(201).json({ message: 'Settings saved successfully', settings });
  } catch (error) {
    console.error('Error saving settings:', error);
    res.status(500).json({ message: 'Server error', error });
  }
};

const getCharacterCoins = async (req, res) => {
  const { userId } = req.query;
  let settings = await LiveChatSettings.findOne({ user: userId });

  if (settings) {
    if (settings.isDisabled) {
      res.status(201).json({ status: 'disabled', message: 'setting is disabled' });
    } else {
      res.status(201).json({ status: 'ok', coinArr: settings.characterCoins });
    }
  } else {
    res.status(201).json({ status: 'failed', message: 'setting not found' });
  }
};

const getLiveChatSettings = async (req, res) => {
  const { userId } = req.params;

  try {
    const settings = await LiveChatSettings.findOne({ user: userId });

    if (!settings) {
      return res.status(200).json({
        user: userId,
        isDisabled: false,
        multiple: 1,
        characterCoins: [
          { characters: 50, coins: 5, multipliedCoins: 5 },
          { characters: 100, coins: 8, multipliedCoins: 8 },
          { characters: 150, coins: 10, multipliedCoins: 10 },
          { characters: 200, coins: 12, multipliedCoins: 12 },
          { characters: 250, coins: 15, multipliedCoins: 15 },
        ]
      });
    }

    res.status(200).json(settings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ message: 'Server error', error });
  }
};

module.exports = {
  saveLiveChatSettings,
  getLiveChatSettings,
  getCharacterCoins
};
