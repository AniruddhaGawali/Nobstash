const NobChatSettings = require('../models/NobChatSettings');
const Notification = require('../models/Notification');

const saveNobChatSettings = async (req, res) => {
  const { userId, isDisabled, multiple, characterCoins } = req.body;

  try {
    // Calculate multiplied coins
    const updatedCharacterCoins = characterCoins.map(item => ({
      ...item,
      multipliedCoins: item.coins * multiple
    }));

    // Check if settings already exist for the user
    let settings = await NobChatSettings.findOne({ user: userId });

    if (settings) {
      // Update existing settings
      settings.isDisabled = isDisabled;
      if (!isDisabled) {
        // Only update multiple and characterCoins if isDisabled is false
        settings.multiple = multiple;
        settings.characterCoins = updatedCharacterCoins;
      } else {
        // Remove multiple and characterCoins if isDisabled is true
        settings.multiple = undefined;
        settings.characterCoins = undefined;
      }
    } else {
      // Create new settings if not found
      settings = new NobChatSettings({
        user: userId,
        isDisabled,
        multiple: isDisabled ? undefined : multiple,
        characterCoins: isDisabled ? undefined : updatedCharacterCoins,
      });
    }

    await settings.save();
    // notification
    const notification = new Notification({
      userId: userId,
      type: 'nobchatsettings',
      title: 'Nob Chat Settings',
      message: 'Nob Chat Settings has been updated',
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
  let settings = await NobChatSettings.findOne({ user: userId });

  if (settings) {
    if (settings.isDisabled) {
      res
        .status(201)
        .json({ status: 'disabled', message: 'setting is disabled' });
    } else {
      res.status(201).json({ status: 'ok', coinArr: settings.characterCoins });
    }
  } else {
    res.status(201).json({ status: 'failed', message: 'setting not found' });
  }
};

const getNobChatSettings = async (req, res) => {
  const { userId } = req.params;

  try {
    const settings = await NobChatSettings.findOne({ user: userId });

    if (!settings) {
      return res.status(404).json({ message: 'Settings not found' });
    }

    res.status(200).json(settings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ message: 'Server error', error });
  }
};

module.exports = {
  saveNobChatSettings,
  getNobChatSettings,
  getCharacterCoins,
};
