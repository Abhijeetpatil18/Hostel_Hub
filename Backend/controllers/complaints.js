const db = require("../db");

const getAllComplaints = async (req, res) => {
  try {
    const query = `
      SELECT c.*, s.name AS student_name
      FROM complaints c
      JOIN students s ON c.student_id = s.student_id
    `;
    const rows = await db.query(query);
    // console.log(rows[0])
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
};

const createComplaint = async (req, res) => {
  // Read values from incoming request
  const { studentID, description } = req.body;

  // Set a default status if not provided (optional, e.g., "Open")
  const status = "Open";

  // Use your DB query insert (adjust table/columns as needed)
  const query = `
    INSERT INTO Complaints (student_id, description, status)
    VALUES (?, ?, ?)
  `;

  try {
    // Send data to DB with parameters
    const result = await db.query(query, [studentID, description, status]);
    // console.log(result);
    res.status(200).send("Successfully inserted");
  } catch (error) {
    console.log(error);
    res.status(500).send("Error in insert");
  }
};

const deleteComplaint = async (req, res) => {
  const complaintId = req.params.id;
  const userId = req.user.id;

  const query = `
    DELETE FROM complaints
    WHERE complaint_id = ? AND user_id = ?
`;

  const [result] = await db.execute(query, [complaintId, userId]);

  if (result.affectedRows === 0) {
    return res.status(403).json({
      success: false,
      message: "You cannot delete this complaint.",
    });
  }

  res.status(200).json({
    success: true,
    message: "Complaint deleted successfully.",
  });
};

const updateComplaintStatus = async (req, res) => {
  const complaintId = req.params.id;
  const { status } = req.body;

  const query = `
    UPDATE complaints
    SET status = ?
    WHERE complaint_id = ?
  `;

  try {
    const [result] = await db.execute(query, [status, complaintId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Complaint status updated successfully.",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error updating complaint status.",
    });
  }
};

module.exports = {
  getAllComplaints,
  createComplaint,
  deleteComplaint,
  updateComplaintStatus,
};
