// tables/index.js
// ============================================================
// 🗂️ Tables Index File
// This file manages imports for all database table structures.
// As new modules grow (MDB, Assignments, Users, etc.), 
// simply import them here — one place to rule them all 💪
// ============================================================

// Course Tables start here
// backend/Tables/index.js
import createCourseTable from "./courseTable.js";
import createMDBTable from "./MDBTable.js";
import createAssignmentTables from "./AssignmentTable.js"; // 👈 existing
import createGDBTables from "./GDBTable.js"; // 🌟 new import
import { createInstructorAdminTable } from "./InstructorAdminTable.js";
import createTicketTable from "./ticketTable.js"
import createAnnouncementTable from "./announcementTable.js";
import createWhatsDueTable from "./whatsDueTable.js";
import createActivityLogsTable from "./reportsTable.js";

const createAllTables = async () => {
  await createCourseTable();
  await createMDBTable();
  await createAssignmentTables();
  await createGDBTables(); // 🌟 new call
  await createInstructorAdminTable();
  await createTicketTable();
  await createAnnouncementTable();
  await createWhatsDueTable();
  await createActivityLogsTable();

};

export default createAllTables;

// Course Tables end here
