import express from "express";
import pool from "../db.js";
import { addNotification } from "./notifications.js";

const router = express.Router();

router.post("/upload", async (req, res) => {
  try {
    const { title, description, requirements, deadline, marks } = req.body;

    if (!title || !description || !requirements || !deadline || !marks) {
      return res.status(400).json({ message: "All fields are required!" });
    }

    const result = await pool.query(
      `INSERT INTO gdbs (title, description, requirements, deadline, marks)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING gdb_id, title, description, requirements, deadline, marks, created_at;`,
      [title, description, requirements, deadline, marks]
    );

    const newGdb = result.rows[0];
    const newGdbNumber = `GDB${newGdb.gdb_id}`;

    addNotification("gdb", `🧩 New GDB uploaded: "${title}"`);

    res.status(201).json({
      message: "✅ GDB uploaded successfully",
      gdb: {
        ...newGdb,
        gdb_number: newGdbNumber,
      },
    });

    console.log(`🆕 Uploaded ${newGdbNumber} successfully!`);
  } catch (err) {
    console.error("❌ Error uploading GDB:", err);
    res.status(500).json({ message: "Server error while uploading GDB" });
  }
});

router.get("/all", async (req, res) => {
  try {
    const query = `
      SELECT * FROM gdbs
      WHERE title IS NOT NULL
        AND description IS NOT NULL
        AND requirements IS NOT NULL
        AND deadline IS NOT NULL
        AND marks IS NOT NULL
      ORDER BY gdb_id ASC;
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching GDBs:", err);
    res.status(500).json({ message: "Error fetching GDBs" });
  }
});

router.put("/update/:gdb_id", async (req, res) => {
  try {
    const { gdb_id } = req.params;
    const { title, description, requirements, deadline, marks } = req.body;

    if (!title || !description || !requirements || !deadline || !marks) {
      return res.status(400).json({ message: "All fields are required!" });
    }

    const result = await pool.query(
      `UPDATE gdbs 
       SET title = $1, description = $2, requirements = $3, deadline = $4, marks = $5
       WHERE gdb_id = $6 
       RETURNING *`,
      [title, description, requirements, deadline, marks, gdb_id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "GDB not found!" });
    }

    addNotification("gdb", `🔄 GDB updated: "${title}"`);

    res.json({
      message: "✅ GDB updated successfully",
      updatedGDB: result.rows[0],
    });
  } catch (err) {
    console.error("❌ Error updating GDB:", err);
    res.status(500).json({ message: "Error updating GDB" });
  }
});

router.post("/reply", async (req, res) => {
  try {
    const { gdb_id, student_name, answer } = req.body;

    if (!gdb_id || !student_name || !answer) {
      return res.status(400).json({ message: "All fields are required!" });
    }

    const gdbCheck = await pool.query("SELECT gdb_id FROM gdbs WHERE gdb_id = $1", [gdb_id]);
    if (gdbCheck.rowCount === 0) {
      return res.status(404).json({ message: `GDB with id ${gdb_id} does not exist.` });
    }

    const result = await pool.query(
      `INSERT INTO gdb_replies (gdb_id, student_name, answer)
       VALUES ($1, $2, $3) RETURNING *`,
      [gdb_id, student_name, answer]
    );

    addNotification("gdb", `💬 New GDB reply submitted by ${student_name}`);

    res.status(201).json({
      message: "✅ Reply submitted successfully",
      reply: result.rows[0],
    });
  } catch (err) {
    console.error("❌ Error submitting reply:", err);
    res.status(500).json({ message: "Error submitting reply" });
  }
});

router.get("/:gdb_id/replies", async (req, res) => {
  try {
    const { gdb_id } = req.params;

    const gdbCheck = await pool.query("SELECT gdb_id FROM gdbs WHERE gdb_id = $1", [gdb_id]);
    if (gdbCheck.rowCount === 0) {
      return res.status(404).json({ message: `GDB with id ${gdb_id} does not exist.` });
    }

    const result = await pool.query(
      `SELECT * FROM gdb_replies WHERE gdb_id = $1 ORDER BY submitted_at DESC`,
      [gdb_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching replies:", err);
    res.status(500).json({ message: "Error fetching replies" });
  }
});

router.put("/grade/:reply_id", async (req, res) => {
  try {
    const { reply_id } = req.params;
    const { grade } = req.body;

    const replyCheck = await pool.query("SELECT reply_id FROM gdb_replies WHERE reply_id = $1", [reply_id]);
    if (replyCheck.rowCount === 0) {
      return res.status(404).json({ message: `Reply with id ${reply_id} does not exist.` });
    }

    const result = await pool.query(
      `UPDATE gdb_replies SET grade = $1 WHERE reply_id = $2 RETURNING *`,
      [grade, reply_id]
    );

    addNotification("gdb", `🏅 GDB reply graded (Reply ID: ${reply_id})`);

    res.json({
      message: "✅ Reply graded successfully",
      updatedReply: result.rows[0],
    });
  } catch (err) {
    console.error("❌ Error grading reply:", err);
    res.status(500).json({ message: "Error grading reply" });
  }
});

export default router;
