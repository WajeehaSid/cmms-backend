// AssignmentTable.js
import pool from "../db.js";

const createAssignmentTables = async () => {
  try {
    // ================= ASSIGNMENTS TABLE =================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS assignments (
        id SERIAL PRIMARY KEY,
        file_name VARCHAR(255) NOT NULL,
        deadline DATE NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log("✅ Assignments table created successfully!");

    // ================= SOLUTIONS TABLE =================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS solutions (
        id SERIAL PRIMARY KEY,
        file_name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log("✅ Solutions table created successfully!");

    // ================= SUBMISSIONS TABLE =================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS submissions (
        id SERIAL PRIMARY KEY,
        student_name VARCHAR(100) NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        file_path VARCHAR(255) NOT NULL,
        grade NUMERIC,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE (file_name)
      );
    `);
    console.log("✅ Submissions table created successfully!");

    // ================= ADD INITIAL SUBMISSION =================
    await pool.query(`
      INSERT INTO submissions (student_name, file_name, file_path, grade)
      VALUES (
        'Wajeeha',
        'Assignment1.docx', 
        'Submissions/Assignment1.docx',
        NULL
      )
      ON CONFLICT DO NOTHING;
    `);
    console.log("✅ Initial submission added successfully!");

  } catch (err) {
    console.error("❌ Error creating assignment tables:", err.message);
  }
};

export default createAssignmentTables;
