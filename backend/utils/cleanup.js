// Keeps the database small: removes data that is no longer needed.
// Runs once after start-up and then once a day. Orders, users, products,
// stores and diet requests are business records and are never touched here.
import db from "../config/db.js";

const jobs = [
  // Login / verification codes that have expired
  ["expired email codes", "DELETE FROM email_verifications WHERE expires_at <= NOW()"],
  // Guest carts (no account) left for more than 30 days
  ["old guest carts", "DELETE FROM cart WHERE user_id IS NULL AND created_at < NOW() - INTERVAL 30 DAY"],
  // MySQL's own change-log files (binlog) grow on disk; there is no replica, so keep only 3 days
  ["binlog setting", "SET PERSIST binlog_expire_logs_seconds = 259200"],
  ["old binlog files", "PURGE BINARY LOGS BEFORE NOW() - INTERVAL 3 DAY"],
];

export async function cleanupDatabase() {
  for (const [name, sql] of jobs) {
    try {
      const [r] = await db.query(sql);
      if (r && r.affectedRows) console.log(`Cleanup: removed ${r.affectedRows} ${name}`);
    } catch (e) {
      console.error(`Cleanup (${name}) skipped:`, e.message);
    }
  }
}

export function startDailyCleanup() {
  setTimeout(cleanupDatabase, 60 * 1000);
  setInterval(cleanupDatabase, 24 * 60 * 60 * 1000).unref?.();
}
