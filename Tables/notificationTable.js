import pool from "../db.js";

const createNotificationTable = async () => {
  try {
    const query = `
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await pool.query(query);
    console.log("✅ notifications table ready");
  } catch (err) {
    console.error("❌ Error creating notifications table:", err.message);
  }
};

export default createNotificationTable;
