// backend/Tables/MDBTable.js
import pool from "../db.js";

const createMDBTable = async () => {
  try {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS mdb (
        id SERIAL PRIMARY KEY,
        courses_id INT REFERENCES courses(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        text TEXT NOT NULL,
        reply TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await pool.query(createTableQuery);
    console.log("✅ MDB table created successfully!");

    // 🧹 Clear old MDB data
    await pool.query("DELETE FROM mdb");
    console.log("🧹 Old MDB data cleared!");

    // 🔁 Reset MDB sequence
    await pool.query("ALTER SEQUENCE mdb_id_seq RESTART WITH 1;");
    console.log("🔁 MDB ID sequence reset!");

    // 🪄 Dynamically get course IDs from 'courses' table
    const { rows: courseRows } = await pool.query("SELECT id FROM courses ORDER BY id ASC;");

    if (courseRows.length >= 2) {
      const firstCourseId = courseRows[0].id;
      const secondCourseId = courseRows[1].id;

      // 🌱 Insert sample comments linked to correct course IDs
      await pool.query(
        `
        INSERT INTO mdb (courses_id, name, text, reply)
        VALUES 
        ($1, 'Ali Haider', 'This lecture was so helpful, thank you!', 'Glad it helped 💕'),
        ($1, 'Fatima Noor', 'Can we get another example for the CSS part?', NULL),
        ($2, 'Ahsan Raza', 'Loved the explanation about PHP login system!', NULL);
        `,
        [firstCourseId, secondCourseId]
      );

      console.log("💬 Sample MDB comments inserted successfully!");
    } else {
      console.warn("⚠️ Not enough courses found. Skipping MDB comment insertion.");
    }
  } catch (err) {
    console.error("❌ Error creating MDB table:", err.message);
  }
};

export default createMDBTable;
