import pool from "../db.js";

const createAnnouncementTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS announcements (
      id SERIAL PRIMARY KEY,
      topic VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      tag VARCHAR(100) DEFAULT 'New Announcement',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  try {
    await pool.query(query);
    console.log("✅ Announcements table ready and verified!");
  } catch (error) {
    console.error("❌ Error creating announcements table:", error);
  }
};

export default createAnnouncementTable;
