import pool from "../db.js";

export const createInstructorAdminTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS instructor_admin_chat (
      id SERIAL PRIMARY KEY,
      sender VARCHAR(50) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
//to clear the data 
//psql -U postgres -d lmsdb (opens the db)
//TRUNCATE TABLE instructor_admin_chat RESTART IDENTITY;
//this cleans the table and restart the id from one but doesnot deletes the stucture of table
//DELETE FROM instructor_admin_chat (if u wanna delete data but rdunno wanna reset id)
//not like DROP TABLE IF ESISTS instructor_admin_chat (this deletes the table it self along with data)
  try {
    await pool.query(query);
    console.log("✅ instructor_admin_chat table created (or already exists)");
  } catch (err) {
    console.error("❌ Error creating instructor_admin_chat table:", err);
  }
};
