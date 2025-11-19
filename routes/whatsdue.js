import express from 'express';
import pool from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const dueMessages = [];

    // 1. Fetch hardcoded active reminders from whats_due table
    const { rows: staticReminders } = await pool.query(
      'SELECT title, message FROM whats_due WHERE active = TRUE ORDER BY created_at DESC'
    );

    // Add static reminders first
    dueMessages.push(...staticReminders);

    // 2. Dynamic checks (unmarked / unreplied stuff)

    // Check unmarked assignments
    const { rows: unmarkedAssignments } = await pool.query(
      'SELECT COUNT(*) FROM submissions WHERE grade IS NULL'
    );
    if (parseInt(unmarkedAssignments[0].count) > 0) {
      dueMessages.push({
        title: 'Assignments',
        message: 'Few assignments left to check!'
      });
    }

    // Check unmarked GDB replies
    const { rows: unmarkedGDBs } = await pool.query(
      'SELECT COUNT(*) FROM gdb_replies WHERE grade IS NULL'
    );
    if (parseInt(unmarkedGDBs[0].count) > 0) {
      dueMessages.push({
        title: 'GDBs',
        message: 'Few GDBs left to check!'
      });
    }

    // Check unreplied MDB messages
    const { rows: unrepliedMDBs } = await pool.query(
      'SELECT COUNT(*) FROM mdb WHERE reply IS NULL'
    );
    if (parseInt(unrepliedMDBs[0].count) > 0) {
      dueMessages.push({
        title: 'MDBs',
        message: 'Few MDBs left to reply!'
      });
    }

    // 3. If nothing found in both static + dynamic, say all clear
    if (dueMessages.length === 0) {
      dueMessages.push({
        title: 'All clear',
        message: 'Nothing is due right now!'
      });
    }

    res.json(dueMessages);

  } catch (error) {
    console.error('❌ Error fetching what\'s due:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
