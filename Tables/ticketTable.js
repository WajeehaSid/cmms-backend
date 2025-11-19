import pool from "../db.js"; // ✅ Make sure db.js exports your pool

const createTicketTable = async () => {
  const createQuery = `
    CREATE TABLE IF NOT EXISTS tickets (
      id SERIAL PRIMARY KEY,
      student_name VARCHAR(100) NOT NULL,
      issue TEXT NOT NULL,
      description TEXT,
      date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      reply TEXT,
      status VARCHAR(50) DEFAULT 'pending',
      UNIQUE (student_name, issue, description) -- ✅ Prevent duplicate entries
    );
  `;

  const insertQuery = `
    INSERT INTO tickets (student_name, issue, description, reply, status)
    VALUES
      ('Ali Haider', 'Request to extend GDB date', 'Mam please extend the date, I had urgent work that day.', NULL, 'pending'),
      ('Hina Fatima', 'Unable to upload assignment', 'The upload button was not responding, please check the system.', NULL, 'pending'),
     ('Bilal Hussain', 'Feedback request', 'Please check my assignment feedback, I think there’s a mistake.', NULL, 'pending')
    ON CONFLICT (student_name, issue, description) DO NOTHING; -- ✅ Skip duplicates
  `;

  try {
    await pool.query(createQuery);
    console.log("✅ Tickets table created successfully (no duplicates on restart)");

    await pool.query(insertQuery);
    console.log("🎫 Dummy tickets inserted (only once!)");
  } catch (error) {
    console.error("❌ Error creating or inserting tickets:", error);
  }
};

export default createTicketTable;
