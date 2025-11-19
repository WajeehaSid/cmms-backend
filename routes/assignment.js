import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import pool from "../db.js";
import { addNotification } from "./notifications.js";

const router = express.Router();

const ASSIGNMENTS_BASE = path.join(process.cwd(), "assignments");
const UPLOADS_FOLDER = path.join(ASSIGNMENTS_BASE, "Uploads");
const SOLUTIONS_FOLDER = path.join(ASSIGNMENTS_BASE, "Solutions");
const SUBMISSIONS_FOLDER = path.join(ASSIGNMENTS_BASE, "Submissions");

[UPLOADS_FOLDER, SOLUTIONS_FOLDER, SUBMISSIONS_FOLDER].forEach(folder => {
  if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (req.baseUrl.includes("upload-assignment")) cb(null, UPLOADS_FOLDER);
    else if (req.baseUrl.includes("upload-solution")) cb(null, SOLUTIONS_FOLDER);
    else cb(null, ASSIGNMENTS_BASE);
  },
  filename: function (req, file, cb) {
    const timestamp = Date.now();
    cb(null, `${timestamp}-${file.originalname}`);
  },
});
const upload = multer({ storage });

router.get("/assignments", async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, file_name, deadline, created_at FROM assignments ORDER BY id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error("❌ Error fetching assignments:", err);
    res.status(500).json({ message: "Error fetching assignments" });
  }
});

router.post("/upload-assignment", upload.single("file"), async (req, res) => {
  try {
    const { deadline } = req.body;
    const file = req.file;
    if (!file || !deadline) return res.status(400).json({ success: false, message: "File and deadline required" });

    const insert = await pool.query(
      `INSERT INTO assignments (file_name, deadline, created_at) VALUES ($1, $2, NOW()) RETURNING *`,
      [file.originalname, deadline]
    );

    addNotification("assignment", `📂 New assignment uploaded: "${file.originalname}"`);

    res.json({ success: true, message: "Assignment uploaded", assignment: insert.rows[0] });
  } catch (err) {
    console.error("❌ Error uploading assignment:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/solutions", async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, file_name, created_at FROM solutions ORDER BY id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error("❌ Error fetching solutions:", err);
    res.status(500).json({ message: "Error fetching solutions" });
  }
});

router.post("/upload-solution", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ success: false, message: "File required" });

    const insert = await pool.query(
      `INSERT INTO solutions (file_name, created_at) VALUES ($1, NOW()) RETURNING *`,
      [file.originalname]
    );

    addNotification("solution", `📁 New solution uploaded: "${file.originalname}"`);

    res.json({ success: true, message: "Solution uploaded", solution: insert.rows[0] });
  } catch (err) {
    console.error("❌ Error uploading solution:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/submissions", async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, student_name, file_name, file_path, grade FROM submissions ORDER BY id ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error("❌ Error fetching submissions:", err);
    res.status(500).json({ message: "Error fetching submissions" });
  }
});

router.put("/submissions/:id", async (req, res) => {
  const { id } = req.params;
  const { grade } = req.body;
  try {
    const result = await pool.query(
      `UPDATE submissions SET grade = $1 WHERE id = $2 RETURNING *`,
      [grade, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Submission not found" });
    }

    addNotification("submission", `📝 Submission graded (ID: ${id})`);

    res.json({ success: true, submission: result.rows[0] });
  } catch (err) {
    console.error("❌ Error updating grade:", err);
    res.status(500).json({ message: "Failed to update grade" });
  }
});

export default router;
