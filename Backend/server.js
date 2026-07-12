require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const userRoutes = require("./routes/users");
const studentsRoutes = require("./routes/students");
const roomRoutes = require("./routes/rooms");
const complaintRoutes = require("./routes/complaints");
const staffRoutes = require("./routes/Staff");
const feesRoutes = require("./routes/fees");
const { authenticate, authorizeRoles } = require("./middleware/auth");

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.get(
  "/protected/warden",
  authenticate,
  authorizeRoles(["warden"]),
  (req, res) => {
    res.json({
      success: true,
      message: "Warden access granted",
      user: req.user,
    });
  },
);

app.get(
  "/protected/student",
  authenticate,
  authorizeRoles(["student"]),
  (req, res) => {
    res.json({
      success: true,
      message: "Student access granted",
      user: req.user,
    });
  },
);

app.use("/", userRoutes);
app.use("/api/", authenticate, studentsRoutes);
app.use("/api/", authenticate, roomRoutes);
app.use("/api/", authenticate, feesRoutes);
app.use("/", authenticate, complaintRoutes);
// app.use("/", staffRoutes);
app.use("/students", feesRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(` Server running on port ${PORT}`));
