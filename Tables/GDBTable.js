import pool from "../db.js";

const createGDBTables = async () => {
  try {
    // 🧩 Create main GDBs table (teacher uploads)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS gdbs (
        gdb_id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        requirements TEXT NOT NULL,
        deadline DATE NOT NULL,
        marks INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ GDB table created successfully!");

    // 🧠 Create student replies table (linked to gdb_id)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS gdb_replies (
        reply_id SERIAL PRIMARY KEY,
        gdb_id INT REFERENCES gdbs(gdb_id) ON DELETE CASCADE,
        student_name VARCHAR(255) NOT NULL,
        answer TEXT NOT NULL,
        grade VARCHAR(50),
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ GDB replies table created successfully!");

    // ✨ Smart reset — let PostgreSQL continue naturally
    await pool.query(`
      SELECT setval(
        pg_get_serial_sequence('gdbs', 'gdb_id'),
        COALESCE((SELECT MAX(gdb_id) FROM gdbs), 0) + 1,
        false
      );
    `);

    await pool.query(`
      SELECT setval(
        pg_get_serial_sequence('gdb_replies', 'reply_id'),
        COALESCE((SELECT MAX(reply_id) FROM gdb_replies), 0) + 1,
        false
      );
    `);
    console.log("🔁 GDB and GDB Replies ID sequences smartly synced!");

    // 🌸 Dynamically fetch all existing GDB IDs
    const { rows: gdbRows } = await pool.query("SELECT gdb_id FROM gdbs ORDER BY gdb_id ASC;");

    if (gdbRows.length === 0) {
      console.warn("⚠️ No GDBs found — skipping reply seeding (upload a GDB from frontend first).");
      return;
    }

    // 💬 Only insert demo replies if no replies already exist
    const { rows: existingReplies } = await pool.query("SELECT COUNT(*) FROM gdb_replies;");
    if (parseInt(existingReplies[0].count) > 0) {
      console.log("⚠️ Replies already exist — skipping seeding to prevent duplication.");
      return;
    }

    // 🌟 Now insert sample replies ONLY for existing GDBs
    const firstGdbId = gdbRows[0]?.gdb_id;
    const secondGdbId = gdbRows[1]?.gdb_id;

    if (firstGdbId) {
      await pool.query(
        `
        INSERT INTO gdb_replies (gdb_id, student_name, answer, grade)
        VALUES 
          ($1, 'Ali Raza', 'AI should enhance human creativity, not replace it.', '9/10'),
          ($1, 'Sara Khan', 'Data privacy is the key concern in AI systems.', NULL)
        `,
        [firstGdbId]
      );
      console.log("💬 Sample replies for GDB1 added!");
    }

    if (secondGdbId) {
      await pool.query(
        `
        INSERT INTO gdb_replies (gdb_id, student_name, answer, grade)
        VALUES ($1, 'Hassan Ahmed', 'Machine learning in education is a blessing when used ethically.', '8/10')
        `,
        [secondGdbId]
      );
      console.log("💬 Sample replies for GDB2 added!");
    }

  } catch (err) {
    console.error("❌ Error creating or seeding GDB tables:", err.message);
  }
};

export default createGDBTables;
