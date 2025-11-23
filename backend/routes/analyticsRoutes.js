const express = require("express");
const auth = require("../middleware/authenticate");
const {
  like,
  share,
  getAnalytics,
  views,
  message,
} = require("../controllers/analyticsController");
const router = express.Router();
router.post("/like/:id", auth, like);
router.post("/share/:id", auth, share);
router.post("/views/:id", auth, views);
router.get("/:id", auth, getAnalytics);
module.exports = router;
