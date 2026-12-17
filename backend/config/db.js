// config/db.js
import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // SSL for the public Railway address; set DB_SSL=false when using the private address (mysql.railway.internal)
  ...(process.env.DB_SSL === "false" ? {} : { ssl: { rejectUnauthorized: false } }),
});

console.log("✅ MySQL Pool Created");
export default db;
