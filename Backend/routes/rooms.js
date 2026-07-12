const express = require("express");
const router = express.Router();
const db = require("../db");
const { getAllRooms, getSingleRoom } = require("../controllers/rooms");
const { authenticate, authorizeRoles } = require("../middleware/auth");

router.get("/rooms", authorizeRoles(["warden"]), getAllRooms);
router.get("/rooms/:id", getSingleRoom);

module.exports = router;
