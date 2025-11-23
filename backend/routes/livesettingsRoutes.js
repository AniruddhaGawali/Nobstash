const express = require('express');
const router = express.Router();
const { saveLiveChatSettings, getCharacterCoins, getLiveChatSettings } = require('../controllers/liveChatSettingsController');

// POST   /api/LiveChat/save-settings
router.post('/save-settings', saveLiveChatSettings);
router.get('/coins', getCharacterCoins);

// GET /api/LiveChat/get-settings/:userId
router.get('/get-settings/:userId', getLiveChatSettings);

module.exports = router;