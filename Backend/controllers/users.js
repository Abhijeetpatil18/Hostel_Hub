const db = require("../db.js");
const jwt = require("jsonwebtoken");
require("dotenv").config();

// Ensure db is connected and has query method
if (!db || typeof db.query !== "function") {
  console.error(" Database connection not properly initialized");
  throw new Error("Database connection not properly initialized");
}

const userLogin = async (req, res) => {
  try {
    const { email, password, role } = req.body || {};

    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Email, password and role are required",
      });
    }

    const mail = String(email).trim().toLowerCase();
    const selectedRole = String(role).trim().toLowerCase();

    const [rows] = await db.execute(
      "SELECT user_id AS id, name, email, role FROM users WHERE email = ? AND password = ? LIMIT 1",
      [mail, password],
    );

    if (!rows.length) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    const user = rows[0];
    const storedRole = String(user.role || "")
      .trim()
      .toLowerCase();

    if (storedRole !== selectedRole) {
      return res
        .status(401)
        .json({ success: false, message: "Role does not match" });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: storedRole },
      process.env.SECRET,
    );

    return res.status(200).json({
      success: true,
      message: "Login success",
      id: user.id,
      name: user.name,
      email: user.email,
      role: storedRole,
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const userRegister = async (req, res) => {
  try {
    const { username, email, password, role } = req.body || {};
    if (!username || !email || !password || !role) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    const uname = String(username).trim();
    const mail = String(email).trim().toLowerCase();
    const selectedRole = String(role).trim().toLowerCase();

    const [result] = await db.execute(
      "INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)",
      [uname, mail, password, selectedRole],
    );

    const token = jwt.sign(
      { id: result.insertId, name: uname, email: mail, role: selectedRole },
      process.env.SECRET,
    );

    return res.status(201).json({
      success: true,
      message: "Registered",
      userId: result.insertId,
      name: uname,
      email: mail,
      role: selectedRole,
      token,
    });
  } catch (error) {
    console.error("Register error:", error);
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ success: false, message: "Username or email already in use" });
    }
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  userLogin,
  userRegister,
};
