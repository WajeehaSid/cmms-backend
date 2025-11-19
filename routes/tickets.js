import express from "express";
import pool from "../db.js";
import { addNotification } from "./notifications.js";

const router = express.Router();

// Notify once at startup if tickets exist
(async () => {
  try {
    const result = await pool.query("SELECT * FROM tickets ORDER BY id ASC");
    if (result.rows.length > 0) {
      const latest = result.rows[result.rows.length - 1];
      addNotification("ticket", `🎫 New ticket received: "${latest.title || 'Ticket'}"`);
    }
  } catch (err) {
    console.error("❌ Error initializing ticket notification:", err);
  }
})();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM tickets ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching tickets:", err);
    res.status(500).json({ error: "Failed to fetch tickets" });
  }
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { reply, status } = req.body;

  try {
    const updateQuery = `
      UPDATE tickets
      SET 
        reply = COALESCE($1, reply),
        status = COALESCE($2, status)
      WHERE id = $3
      RETURNING *;
    `;

    const result = await pool.query(updateQuery, [reply, status, id]);
    res.json(result.rows[0]);

    addNotification("ticket", `🔄 Ticket updated (ID: ${id})`);
  } catch (err) {
    console.error("❌ Error updating ticket:", err);
    res.status(500).json({ error: "Failed to update ticket" });
  }
});

export default router;
