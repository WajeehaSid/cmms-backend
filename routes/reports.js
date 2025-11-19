import express from "express";
import pool from "../db.js";

const router = express.Router();

// Helper function to get all admin stats
const getReportData = async () => {
  const queries = {
    assignments_uploaded: "SELECT COUNT(*) AS count FROM assignments;",
    submissions_graded: "SELECT COUNT(*) AS count FROM submissions WHERE grade IS NOT NULL;",
    gdbs_uploaded: "SELECT COUNT(*) AS count FROM gdbs;",
    gdbs_graded: "SELECT COUNT(*) AS count FROM gdb_replies WHERE grade IS NOT NULL;",
    tickets_total: "SELECT COUNT(*) AS count FROM tickets;",
    tickets_responded: "SELECT COUNT(*) AS count FROM tickets WHERE status != 'pending';",
  };

  const data = {};
  try {
    for (const [key, query] of Object.entries(queries)) {
      const { rows } = await pool.query(query);
      data[key] = parseInt(rows[0].count);
    }
    return data;
  } catch (err) {
    throw new Error(err.message);
  }
};

// Weekly report
router.get("/weekly", async (req, res) => {
  try {
    const data = await getReportData();
    res.json({ period: "weekly", ...data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Monthly report
router.get("/monthly", async (req, res) => {
  try {
    const data = await getReportData();
    res.json({ period: "monthly", ...data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5-month report
router.get("/fivemonth", async (req, res) => {
  try {
    const data = await getReportData();
    res.json({ period: "5-month", ...data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
