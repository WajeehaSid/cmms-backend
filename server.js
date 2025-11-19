import express from "express";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";

import pool from "./db.js";
import createAllTables from "./Tables/index.js";
import coursesRouter from "./routes/courses.js";
import MDBRouter from "./routes/MDB.js";
import AssignmentRouter from "./routes/assignment.js";
import gdbRoutes from "./routes/GDB.js";
import instructorAdminRoutes from "./routes/InstructorAdmin.js";
import ticketRoutes from "./routes/tickets.js";
import announcementRoutes from "./routes/announcement.js";
import whatsDueRouter from "./routes/whatsdue.js";
import courseProgressRoutes from "./routes/courseProgress.js";
import notificationsRouter from "./routes/notifications.js";
import reportsRouter from "./routes/reports.js";

dotenv.config();

const app = express();

// 🌐 Middlewares
app.use(cors());
app.use(express.json());
app.use("/assignments", express.static(path.join(process.cwd(), "assignments")));

// 🧠 Routes
app.use("/api/courses", coursesRouter);
app.use("/api/mdb", MDBRouter);
app.use("/api/assignment", AssignmentRouter);
app.use("/api/gdb" , gdbRoutes);
app.use("/api/InstructorAdmin" , instructorAdminRoutes);
app.use("/api/tickets" , ticketRoutes);
app.use("/api/announcements" , announcementRoutes);
app.use("/api/whatsdue" , whatsDueRouter);
app.use("/api/course-progress" , courseProgressRoutes);
app.use("/api/notifications" , notificationsRouter);
app.use("/api/reports", reportsRouter);

// 🚀 Test route
app.get("/", (req, res) => {
  res.send("🎉 CMMS Backend is running perfectly!");
});

app.get("/test-file", (req, res) => {
  res.sendFile(path.join(process.cwd(), "assignments", "Submissions", "Assignment1.docx"));
  res.send("🎉 CMMS Backend is running perfectlyyyyyy!");
});

// ======================
// Start Server & DB Connection
// ======================
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await pool.query("SELECT NOW()");
    console.log("✅ Connected to PostgreSQL Database");

    // ✅ Create all tables (Course, MDB, Assignment)
    await createAllTables();

    app.listen(PORT, () => {
      console.log(`🌍 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Database connection failed:", err);
    process.exit(1);
  }
};

startServer();
