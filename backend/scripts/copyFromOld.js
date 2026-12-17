// One-time copy of the whole old MySQL database into this service's database.
// Runs at start-up only when the variable OLD_DATABASE_URL is set (the old Railway MySQL public URL).
// Safe to run again: a table that already has rows here is skipped, nothing is deleted or overwritten.
// Progress: GET /api/migrate-status (table names and row counts only). Remove OLD_DATABASE_URL afterwards.
import mysql from "mysql2/promise";
import pool from "../config/db.js";

export const migrateState = { state: "idle", started: null, finished: null, error: null, tables: [] };

async function openOld(url) {
  try {
    const c = await mysql.createConnection({ uri: url, connectTimeout: 20000 });
    await c.query("SELECT 1");
    return c;
  } catch (e) {
    const c = await mysql.createConnection({ uri: url, connectTimeout: 20000, ssl: { rejectUnauthorized: false } });
    await c.query("SELECT 1");
    return c;
  }
}

export async function copyFromOld() {
  const url = process.env.OLD_DATABASE_URL;
  if (!url || migrateState.state === "running") return;
  migrateState.state = "running";
  migrateState.started = new Date().toISOString();
  migrateState.error = null;
  migrateState.tables = [];
  let oldC, newC;
  try {
    oldC = await openOld(url);
    newC = await pool.getConnection();
    await newC.query("SET FOREIGN_KEY_CHECKS=0");
    const [tabs] = await oldC.query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'");
    const names = tabs.map((r) => Object.values(r)[0]);
    for (const t of names) {
      const info = { name: t, old: 0, copied: 0, new: 0, note: "" };
      migrateState.tables.push(info);
      const [[cr]] = await oldC.query("SHOW CREATE TABLE ??", [t]);
      const ddl = String(cr["Create Table"]).replace(/^CREATE TABLE/i, "CREATE TABLE IF NOT EXISTS");
      await newC.query(ddl);
      const [[{ n: oldN }]] = await oldC.query("SELECT COUNT(*) AS n FROM ??", [t]);
      const [[{ n: newN }]] = await newC.query("SELECT COUNT(*) AS n FROM ??", [t]);
      info.old = Number(oldN);
      if (Number(newN) > 0) {
        info.new = Number(newN);
        info.note = "already had rows here, left as it is";
        continue;
      }
      const batch = 500;
      for (let off = 0; off < info.old; off += batch) {
        const [rows] = await oldC.query(`SELECT * FROM ?? LIMIT ${batch} OFFSET ${off}`, [t]);
        if (!rows.length) break;
        const cols = Object.keys(rows[0]);
        const values = rows.map((r) => cols.map((c) => r[c]));
        await newC.query(`INSERT INTO ?? (${cols.map(() => "??").join(",")}) VALUES ?`, [t, ...cols, values]);
        info.copied += rows.length;
      }
      const [[{ n: after }]] = await newC.query("SELECT COUNT(*) AS n FROM ??", [t]);
      info.new = Number(after);
      if (info.new !== info.old) info.note = "row counts differ, check this table";
    }
    await newC.query("SET FOREIGN_KEY_CHECKS=1");
    migrateState.state = "done";
  } catch (e) {
    migrateState.state = "error";
    migrateState.error = e.code || e.message;
    console.error("copyFromOld failed:", e.message);
  } finally {
    migrateState.finished = new Date().toISOString();
    try { oldC && (await oldC.end()); } catch {}
    try { newC && newC.release(); } catch {}
  }
}
