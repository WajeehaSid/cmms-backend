import pool from "../db.js";

const createActivityLogsTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id SERIAL PRIMARY KEY,
        log_type VARCHAR(100),
        message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ activity_logs table ready!");

    // Just logs summary stats — this is optional for debugging or seed checks
    const { rows: ticketsTotal } = await pool.query("SELECT COUNT(*) AS count FROM tickets;");
    const { rows: ticketsResponded } = await pool.query("SELECT COUNT(*) AS count FROM tickets WHERE status != 'pending';");
    const { rows: assignments } = await pool.query("SELECT COUNT(*) AS count FROM assignments;");
    const { rows: gradedAssignments } = await pool.query("SELECT COUNT(*) AS count FROM submissions WHERE grade IS NOT NULL;");
    const { rows: gdbs } = await pool.query("SELECT COUNT(*) AS count FROM gdbs;");
    const { rows: gradedGdbs } = await pool.query("SELECT COUNT(*) AS count FROM gdb_replies WHERE grade IS NOT NULL;");

    const reportSummary = {
      tickets_total: ticketsTotal[0].count,
      tickets_responded: ticketsResponded[0].count,
      assignments_uploaded: assignments[0].count,
      submissions_graded: gradedAssignments[0].count,
      gdbs_uploaded: gdbs[0].count,
      gdbs_graded: gradedGdbs[0].count,
    };

    console.log("📈 Report Summary:", reportSummary);
    return reportSummary;

  } catch (err) {
    console.error("❌ Error creating reports table or fetching stats:", err.message);
  }
};

export default createActivityLogsTable;
