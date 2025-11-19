import express from "express";
const router = express.Router();

let notifications = [];

// Export helper to add notifications from other routes
export function addNotification(type, message) {
  const note = {
    id: Date.now(),
    type,
    message,
    date: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
    seen: false,
  };
  notifications.unshift(note);
}

router.get("/", (req, res) => {
  res.json(notifications);
});

router.put("/mark-seen", (req, res) => {
  notifications = notifications.map((n) => ({ ...n, seen: true }));
  res.json({ success: true });
});

export default router;
 