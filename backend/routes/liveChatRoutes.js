const express = require("express");
const router = express.Router();
const {
	getMessages,
    likeMessage,
    getAuctionsAdmin,
    updateChatStatusAdmin
} = require("../controllers/liveChatController");
const auth = require('../middleware/authenticate');
const adminAuth = require('../middleware/adminAuthenticate');

router.post("/messages", getMessages);
router.post("/like", auth, likeMessage);
router.get("/admin", adminAuth, getAuctionsAdmin);
router.post("/admin/status", adminAuth, updateChatStatusAdmin);

module.exports = router;