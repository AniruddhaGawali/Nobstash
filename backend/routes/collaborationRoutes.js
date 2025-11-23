const express = require("express");
const auth = require("../middleware/authenticate");
const {
  createCollaboration,
  getAllCollaborations,
  getCollaborationById,
  updateCollaboration,
  deleteCollaboration,
  applyCollaboration,
  getCollaborationPosts,
  applicantsCollaboration,
  ConfirmCollaboration
} = require("../controllers/collaborationController.js");

const router = express.Router();
router.post("/", auth, createCollaboration);
router.post("/:id/apply", auth, applyCollaboration);
router.get("/:id/applicants", auth, applicantsCollaboration);
router.get("/", auth, getAllCollaborations);
router.get("/:id", auth, getCollaborationById);
router.get("/get/posts", auth, getCollaborationPosts);
router.put("/:id", auth, updateCollaboration);
router.delete("/:id", auth, deleteCollaboration);
router.post("/:id/confirm", auth, ConfirmCollaboration);


module.exports = router;
