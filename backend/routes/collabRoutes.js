const express = require("express");
const {
    getYourCollabs,
    collaborate,
    getCollabInfo,
    getCollabsById
} = require("../controllers/collabController");
const auth = require("../middleware/authenticate");

const router = express.Router();

router.get("/getCollabInfo/:id", auth, getCollabInfo); // get collab users
router.get("/getYourCollabs", auth, getYourCollabs); // Add a user to collab users
router.get("/getCollabsById/:id", auth, getCollabsById); // Add a user to collab users
router.post("/collaborate/:id/:val/:host", auth, collaborate); // Add a user to collab users

module.exports = router;
