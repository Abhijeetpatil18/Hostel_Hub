const express = require("express");
const router = express.Router();
const db = require("../db");
const {
  getAllStudents,
  getSingleStudent,
  createStudent,
  getAbout,
  updateStudent,
  getCurrentStudentProfile,
} = require("../controllers/students");
const { authenticate, authorizeRoles } = require("../middleware/auth");

router.get("/student-profile", authorizeRoles(["student"]), getCurrentStudentProfile);
router.get("/students", authorizeRoles(["warden"]), getAllStudents);
router.get("/students/:id", getSingleStudent);
router.post("/students", authorizeRoles(["warden"]), createStudent);
router.put("/students/:id", authorizeRoles(["warden"]), updateStudent);

router.get("/about", getAbout);

module.exports = router;
