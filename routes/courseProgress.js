// backend/routes/courseProgress.js
import express from "express";
import pool from "../db.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    // ----- Lectures -----
    const totalLecturesRes = await pool.query("SELECT COUNT(*) FROM courses");
    const unlockedLecturesRes = await pool.query(
      "SELECT COUNT(*) FROM courses WHERE is_unlocked = true"
    );

    const totalLectures = parseInt(totalLecturesRes.rows[0].count);
    const unlockedLectures = parseInt(unlockedLecturesRes.rows[0].count);
    const lectureProgress =
      totalLectures === 0 ? 0 : (unlockedLectures / totalLectures) * 100;

    // ----- Assignments -----
    const assignmentCountRes = await pool.query("SELECT COUNT(*) FROM assignments");
    const assignmentCount = parseInt(assignmentCountRes.rows[0].count);
    const assignmentProgress = (assignmentCount / 4) * 100;

    // ----- GDBs -----
    const gdbCountRes = await pool.query("SELECT COUNT(*) FROM gdbs");
    const gdbCount = parseInt(gdbCountRes.rows[0].count);
    const gdbProgress = (gdbCount / 5) * 100;

    // ----- Final Average -----
    const totalProgress = (
      (lectureProgress + assignmentProgress + gdbProgress) /
      3
    ).toFixed(2);

    res.json({ progress: totalProgress });
  } catch (err) {
    console.error("❌ Error calculating course progress:", err);
    res.status(500).json({ error: "Failed to calculate course progress" });
  }
});

export default router;
