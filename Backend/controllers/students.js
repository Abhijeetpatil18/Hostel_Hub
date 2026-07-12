const db = require("../db.js");

const getAllStudents = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT student_id,name,room_id,contact_no,city,state,course FROM students",
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
};

const getSingleStudent = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.execute(
      "SELECT student_id, name, room_id, state, contact_no, city, course FROM students WHERE student_id = ?",
      [id],
    );
    if (!rows.length) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
};

const createStudent = async (req, res) => {
  const { name, contact_no, city, state, room_id, course } = req.body;
  const query = `
    INSERT INTO students (name, contact_no, city, state, room_id, course)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  try {
    await db.query(query, [name, contact_no, city, state, room_id, course]);
    res.status(200).send("Successfully inserted");
  } catch (error) {
    console.log(error);
    res.status(500).send("Error in insert");
  }
};

const getAbout = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM students WHERE student_id = 111");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
};

const updateStudent = async (req, res) => {
  const { id } = req.params;
  const { name, contact_no, city, state, room_id, course } = req.body;

  try {
    const [result] = await db.execute(
      `UPDATE students SET name = ?, contact_no = ?, city = ?, state = ?, room_id = ?, course = ? WHERE student_id = ?`,
      [name, contact_no, city, state, room_id, course, id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
};

const getTableColumns = async (tableName) => {
  const [rows] = await db.query(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`,
    [tableName],
  );

  return new Set(rows.map((row) => String(row.COLUMN_NAME).toLowerCase()));
};

const getCurrentStudentProfile = async (req, res) => {
  try {
    const user = req.user || {};
    const studentColumns = await getTableColumns("students");

    const lookupCandidates = [
      {
        enabled: studentColumns.has("email"),
        query:
          "SELECT student_id, name, room_id, contact_no, city, state, course, email FROM students WHERE LOWER(email) = ? LIMIT 1",
        value: String(user.email || "").trim().toLowerCase(),
      },
      {
        enabled: studentColumns.has("user_id"),
        query:
          "SELECT student_id, name, room_id, contact_no, city, state, course, user_id FROM students WHERE user_id = ? LIMIT 1",
        value: user.id,
      },
      {
        enabled: studentColumns.has("student_id"),
        query:
          "SELECT student_id, name, room_id, contact_no, city, state, course FROM students WHERE student_id = ? LIMIT 1",
        value: user.id,
      },
      {
        enabled: studentColumns.has("name"),
        query:
          "SELECT student_id, name, room_id, contact_no, city, state, course FROM students WHERE LOWER(name) = ? LIMIT 1",
        value: String(user.name || "").trim().toLowerCase(),
      },
    ];

    let student = null;

    for (const candidate of lookupCandidates) {
      if (!candidate.enabled || candidate.value === undefined || candidate.value === "") {
        continue;
      }

      const [rows] = await db.query(candidate.query, [candidate.value]);
      if (rows.length) {
        student = rows[0];
        break;
      }
    }

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found for the logged in user. Make sure the user record matches the student record.",
      });
    }

    let room = null;
    if (student.room_id) {
      const [roomRows] = await db.query(
        "SELECT * FROM rooms WHERE room_id = ? LIMIT 1",
        [student.room_id],
      );
      room = roomRows[0] || null;
    }

    const [feeRows] = await db.query(
      "SELECT fee_id, amount, status FROM fees WHERE student_id = ?",
      [student.student_id],
    );

    return res.status(200).json({
      success: true,
      student,
      room,
      fees: feeRows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Database error" });
  }
};

module.exports = {
  getAllStudents,
  getSingleStudent,
  createStudent,
  getAbout,
  updateStudent,
  getCurrentStudentProfile,
};
