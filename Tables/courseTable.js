// backend/Tables/courseTable.js
import pool from "../db.js";

const createCourseTable = async () => {
  try {
    const courseTableQuery = `
  CREATE TABLE IF NOT EXISTS courses (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    instructor VARCHAR(100),
    video_url TEXT,
    is_unlocked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`;

    await pool.query(courseTableQuery);
    console.log("✅ Courses table created successfully!");

    // 🧹 Clear old data
    await pool.query("DELETE FROM courses");
    console.log("🧹 Old course data cleared!");

    // 🔁 Reset ID sequence so IDs start from 1 every time
    await pool.query("ALTER SEQUENCE courses_id_seq RESTART WITH 1;");
    console.log("🔁 Course ID sequence reset!");

    // 🌱 Insert fresh course data
    await pool.query(`
  INSERT INTO courses (title, description, instructor, video_url)
  VALUES
    ('Intro to Website Development by Tanmay', 
     'Learn the basics of HTML, CSS, and JS.', 
     'Wajeeha Siddiqi', 
     'https://youtu.be/ekxo4e7V7HM?si=AkShkr7S0poKuvYW'),

    ('Login & Registration Page from PHP and MySql PT-1', 
     'In this video tutorial we design and develop a website with login page in PHP and MySQL.', 
     'Zunair Moonlight', 
     'https://youtu.be/E9MyRFjh8oo?si=TPpSGgOwMSdlTL7V'),

    ('Login & Registration Page from PHP and MySql PT-2', 
     'In this video tutorial we design and develop a website with login page in PHP and MySQL.', 
     'Zunair Moonlight', 
     'https://youtu.be/rbIYMUs9s_w?si=5EeK-KXzrl1EWwdL'),

    ('Login & Registration Page from PHP and MySql PT-3', 
     'In this video tutorial we design and develop a website with login page in PHP and MySQL.', 
     'Zunair Moonlight', 
     'https://youtu.be/Y5Ah7Pb9f_M?si=pBNSYtM9tLpVEfTc'),

    ('Login & Registration Page from PHP and MySql PT-4', 
     'In this video tutorial we design and develop a website with login page in PHP and MySQL.', 
     'Zunair Moonlight', 
     'https://youtu.be/PM44fM3BHMI?si=5iWCmCdvGytdmcQr'),

    ('Login & Registration Page from PHP and MySql PT-5', 
     'In this video tutorial we design and develop a website with login page in PHP and MySQL.', 
     'Zunair Moonlight', 
     'https://youtu.be/M7rG9dyWRmk?si=pC2D-PLI61uL1pWx')
`);


    console.log("🌱 Fresh course data inserted successfully!");
  } catch (err) {
    console.error("❌ Error creating or inserting courses:", err.message);
  }
};

export default createCourseTable;
