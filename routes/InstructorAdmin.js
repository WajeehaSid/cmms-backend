import express from "express";
import pool from "../db.js";

const router = express.Router();

// 📨 Fetch all instructor-admin messages
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM instructor_admin_chat ORDER BY id ASC"
    );
    res.json(result.rows); // send array of messages
  } catch (err) {
    console.error("❌ Error fetching messages:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// 💬 Send a new message (Instructor or Admin)
router.post("/", async (req, res) => {
  try {
    const { sender, message } = req.body;

    if (!sender || !message) {
      return res.status(400).json({ error: "Sender and message are required" });
    }

    const result = await pool.query(
      "INSERT INTO instructor_admin_chat (sender, message) VALUES ($1, $2) RETURNING *",
      [sender, message]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error sending message:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
