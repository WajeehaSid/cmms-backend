// backend/routes/MDB.js
import express from "express";
import pool from "../db.js";

const router = express.Router();

/* ============================================================
   💬 GET all comments for a specific courses
   ============================================================ */
router.get("/:coursesId", async (req, res) => {
  try {
    const { coursesId } = req.params;
    const result = await pool.query(
      "SELECT * FROM mdb WHERE courses_id = $1 ORDER BY created_at ASC",
      [coursesId]
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching MDB comments:", err.message);
    res.status(500).json({ error: "Failed to fetch comments" });
  }
});

/* ============================================================
   🪄 PUT (Update) a reply to a comment
   ============================================================ */
router.put("/reply/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;

    if (!reply || reply.trim() === "") {
      return res.status(400).json({ error: "Reply text cannot be empty" });
    }

    const result = await pool.query(
      "UPDATE mdb SET reply = $1 WHERE id = $2 RETURNING *",
      [reply, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Comment not found" });
    }

    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error saving reply:", err.message);
    res.status(500).json({ error: "Failed to save reply" });
  }
});

/* ============================================================
   ⚙️ (Optional) POST a new comment manually to DB
   ============================================================ */
router.post("/", async (req, res) => {
  try {
    const { courses_id, name, text } = req.body;

    if (!courses_id || !name || !text) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await pool.query(
      "INSERT INTO mdb (courses_id, name, text) VALUES ($1, $2, $3) RETURNING *",
      [courses_id, name, text]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error posting MDB comment:", err.message);
    res.status(500).json({ error: "Failed to post comment" });
  }
});

/* ============================================================
   📊 NEW: Get comment counts for all courses
   ============================================================ */
router.get("/counts/all", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT courses_id, COUNT(*) AS count
      FROM mdb
      GROUP BY courses_id;
    `);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching comment counts:", err.message);
    res.status(500).json({ error: "Failed to fetch comment counts" });
  }
});

export default router;
