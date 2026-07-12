const express = require("express");
const router = express.Router();
const db = require("../db");
const { getAllFees, updateFeeStatus } = require("../controllers/fees");
const { authenticate, authorizeRoles } = require("../middleware/auth");

router.get("/fees", authorizeRoles(["warden"]), getAllFees);
router.put("/fees/:id", authorizeRoles(["warden"]), updateFeeStatus);

module.exports = router;
