import pool from '../db.js';

const createWhatsDueTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS whats_due (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('✅ whats_due table created successfully');

    // Insert hardcoded reminders if none exist yet
    const { rows } = await pool.query('SELECT COUNT(*) FROM whats_due;');
    if (parseInt(rows[0].count) === 0) {
      await pool.query(`
        INSERT INTO whats_due (title, message)
        VALUES 
          ('Assignment Deadline', 'Today is the last day to upload Assignment 3'),
          ('GDB Reminder', 'Remember to check GDB 2 submissions')
      `);
      console.log('🔖 Hardcoded whats_due reminders inserted!');
    }
  } catch (error) {
    console.error('❌ Error creating whats_due table:', error.message);
  }
};

export default createWhatsDueTable;
