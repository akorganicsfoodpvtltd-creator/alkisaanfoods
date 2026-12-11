import express from "express";
import pool from "../config/db.js";

// Real daily visitor counter for the homepage.
// One row per day (Pakistan time). The website counts a browser once per day.
const router = express.Router();

let ready = null;
function ensureTable() {
  if (!ready) {
    ready = pool
      .query(
        "CREATE TABLE IF NOT EXISTS site_visits (day DATE PRIMARY KEY, visits INT NOT NULL DEFAULT 0)"
      )
      .catch((err) => {
        ready = null;
        throw err;
      });
  }
  return ready;
}

// Today's date in Pakistan (UTC+5), as YYYY-MM-DD
function todayPK() {
  return new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10);
}

async function counts(day) {
  const [[t]] = await pool.query("SELECT visits FROM site_visits WHERE day = ?", [day]);
  const [[all]] = await pool.query("SELECT COALESCE(SUM(visits),0) AS total FROM site_visits");
  return { day, today: t ? t.visits : 0, total: Number(all.total) };
}

// GET /api/visits  -> { day, today, total }
router.get("/", async (req, res) => {
  try {
    await ensureTable();
    res.set("Cache-Control", "no-store");
    res.json(await counts(todayPK()));
  } catch (err) {
    console.error("visits get:", err.message);
    res.status(500).json({ message: "Counter not available" });
  }
});

// POST /api/visits/hit  -> adds one visit for today, returns { day, today, total }
router.post("/hit", async (req, res) => {
  try {
    await ensureTable();
    const day = todayPK();
    await pool.query(
      "INSERT INTO site_visits (day, visits) VALUES (?, 1) ON DUPLICATE KEY UPDATE visits = visits + 1",
      [day]
    );
    res.set("Cache-Control", "no-store");
    res.json(await counts(day));
  } catch (err) {
    console.error("visits hit:", err.message);
    res.status(500).json({ message: "Counter not available" });
  }
});

export default router;
