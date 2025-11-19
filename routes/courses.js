// backend/routes/courses.js
import express from "express";
import pool from "../db.js";

const router = express.Router();

// 🧠 GET all courses
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM courses ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching courses:", err);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

// 🪄 GET a single course by ID 
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM courses WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error fetching course:", err);
    res.status(500).json({ error: "Failed to fetch course" });
  }
});

// 🔒 PATCH — Update lock/unlock status of a course
router.patch("/:id/unlock", async (req, res) => {
  const { id } = req.params;
  const { is_unlocked } = req.body;

  try {
    const result = await pool.query(
      "UPDATE courses SET is_unlocked = $1 WHERE id = $2 RETURNING *",
      [is_unlocked, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json({
      message: "✅ Course lock status updated successfully",
      course: result.rows[0],
    });
  } catch (err) {
    console.error("❌ Error updating course lock status:", err);
    res.status(500).json({ error: "Failed to update lock status" });
  }
});

export default router;
