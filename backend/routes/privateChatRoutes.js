const express = require("express");
const router = express.Router();
const { eventsHandler } = require("../controllers/sseSidebarController");
const auth = require('../middleware/authenticate');
const adminAuth = require('../middleware/adminAuthenticate');

const {
    getMessages,
    getResponseRate,
    hasUnread,
    getChatHistory,
    getRecievedChat,
    readMessages,
    getReceiversAdmin,
    updateChatStatusAdmin
} = require("../controllers/privateChatController");

router.post("/messages", auth, getMessages);
router.get("/responerate/:id", auth, getResponseRate);
router.get("/history", auth, getChatHistory);
router.get("/recieved/:id", auth, getRecievedChat);
router.get("/unread", auth, hasUnread);
router.post("/read", auth, readMessages);
router.get("/events", eventsHandler);
router.get("/admin", auth, getReceiversAdmin);
router.post("/admin/status", auth, updateChatStatusAdmin);

module.exports = router;