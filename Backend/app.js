require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2");

const caPath = path.resolve(__dirname, "config", "ca.pem");
const sslConfig = fs.existsSync(caPath)
  ? {
      ca: fs.readFileSync(caPath),
      rejectUnauthorized: true,
    }
  : undefined;

const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectTimeout: 30000,
  timezone: "Z",
  ...(sslConfig ? { ssl: sslConfig } : {}),
});

const connectWithRetry = (attempt = 1) => {
  connection.connect((err) => {
    if (err) {
      if (attempt <= 3) {
        console.warn(
          `Database connection attempt ${attempt} failed: ${err.message}. Retrying...`,
        );
        setTimeout(() => connectWithRetry(attempt + 1), 2000 * attempt);
        return;
      }

      console.error(
        "❌ Database connection failed after retries:",
        err.message,
      );
      return;
    }

    console.log("✅ Connected to database");
  });
};

connectWithRetry();

module.exports = connection;
