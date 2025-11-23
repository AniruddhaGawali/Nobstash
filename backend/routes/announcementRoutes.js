const adminAuth = require("../middleware/adminAuthenticate");
const express = require("express");
const {
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncements,
  latestAnnouncement,
} = require("../controllers/announcementController");
const auth = require("../middleware/authenticate");

const router = express.Router();

router.get("/latest",  latestAnnouncement);
router.post("/", adminAuth, createAnnouncement);
router.get("/", adminAuth, getAnnouncements);
router.delete("/:id", adminAuth, deleteAnnouncement);

module.exports = router;
