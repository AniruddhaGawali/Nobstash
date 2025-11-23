const express = require('express');
const router = express.Router();
const { saveNobChatSettings, getCharacterCoins, getNobChatSettings } = require('../controllers/nobChatController');

// POST   /api/nobchat/save-settings
router.post('/save-settings', saveNobChatSettings);
router.get('/coins', getCharacterCoins);

// GET /api/nobchat/get-settings/:userId
router.get('/get-settings/:userId', getNobChatSettings);

module.exports = router;