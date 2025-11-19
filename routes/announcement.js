import express from "express";
import pool from "../db.js";

const router = express.Router();

// 🔹 Temporary runtime sets
const newAnnouncements = new Set();
const updatedAnnouncements = new Set();

// 🟢 Get all announcements
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM announcements ORDER BY created_at DESC"
    );

    const announcements = result.rows.map((ann) => {
      // 🧠 Decide tag at runtime only
      if (newAnnouncements.has(ann.id)) return { ...ann, tag: "New Announcement" };
      if (updatedAnnouncements.has(ann.id)) return { ...ann, tag: "New Update" };
      return { ...ann, tag: "" }; // No tag by default
    });

    res.json(announcements);
  } catch (error) {
    console.error("Error fetching announcements:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// 🔵 Create new announcement
router.post("/", async (req, res) => {
  const { topic, description } = req.body;

  if (!topic || !description) {
    return res.status(400).json({ error: "Topic and description required" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO announcements (topic, description) VALUES ($1, $2) RETURNING *",
      [topic, description]
    );

    const newAnn = result.rows[0];
    newAnnouncements.add(newAnn.id);

    res.status(201).json({ ...newAnn, tag: "New Announcement" });
  } catch (error) {
    console.error("Error creating announcement:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// 🟣 Update announcement
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { topic, description } = req.body;

  try {
    const result = await pool.query(
      "UPDATE announcements SET topic=$1, description=$2 WHERE id=$3 RETURNING *",
      [topic, description, id]
    );

    if (result.rowCount === 0)
      return res.status(404).json({ error: "Announcement not found" });

    const updated = result.rows[0];
    updatedAnnouncements.add(updated.id);

    res.json({ ...updated, tag: "New Update" });
  } catch (error) {
    console.error("Error updating announcement:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// 🔴 Delete announcement
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query("DELETE FROM announcements WHERE id=$1", [id]);

    if (result.rowCount === 0)
      return res.status(404).json({ error: "Announcement not found" });

    // cleanup from runtime sets
    newAnnouncements.delete(parseInt(id));
    updatedAnnouncements.delete(parseInt(id));

    res.json({ message: "Announcement deleted successfully" });
  } catch (error) {
    console.error("Error deleting announcement:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
