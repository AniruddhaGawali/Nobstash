const express = require("express");
const {
  createNotification,
  removeNotification,
  isNotifed,
  changeNotificationStatus,
  getNotifications,
  createAdminNotification,
  getIsNotifiedToAuction,
  getIsNotifiedToUser,
  notifyAuction,
  notifyUser,
  removeNotifyAuction,
  removeNotifyUser,
} = require("../controllers/notificationController");

const adminAuth = require("../middleware/adminAuthenticate");
const auth = require("../middleware/authenticate");

const router = express.Router();

router.post("/admin/create", adminAuth, createAdminNotification);
router.post("/auction/notify", auth, notifyAuction);
router.get("/auction/:auctionId", auth, getIsNotifiedToAuction);
router.delete("/auction/remove", auth, removeNotifyAuction);
router.post("/user/notify", auth, notifyUser);
router.get("/user/:hostId", auth, getIsNotifiedToUser);
router.post("/user/remove", auth, removeNotifyUser);

router.post("/admin/create", adminAuth, createAdminNotification);
router.post("/auction/notify", auth, notifyAuction);
router.get("/auction/:auctionId", auth, getIsNotifiedToAuction);
router.delete("/auction/remove", auth, removeNotifyAuction);
router.post("/user/notify", auth, notifyUser);
router.get("/user/:hostId", auth, getIsNotifiedToUser);
router.delete("/user/remove", auth, removeNotifyUser);

router.post("/admin/create", adminAuth, createAdminNotification);
router.post("/auction/notify", auth, notifyAuction);
router.get("/auction/:auctionId", auth, getIsNotifiedToAuction);
router.delete("/auction/remove", auth, removeNotifyAuction);
router.post("/user/notify", auth, notifyUser);
router.get("/user/:hostId", auth, getIsNotifiedToUser);
router.delete("/user/remove", auth, removeNotifyUser);

module.exports = router;
