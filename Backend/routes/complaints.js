const express = require("express");
const router = express.Router();
const db = require("../db");
const {
  getAllComplaints,
  createComplaint,
  deleteComplaint,
  updateComplaintStatus,
} = require("../controllers/complaints");
const { authorizeRoles } = require("../middleware/auth");

router.get("/complaints", getAllComplaints);

router.post("/complaints", createComplaint);

router.delete("/complaints/:id", deleteComplaint);

router.put(
  "/complaints/:id",
  authorizeRoles(["warden"]),
  updateComplaintStatus,
);

module.exports = router;
