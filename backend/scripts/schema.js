// Creates every table the website needs on a fresh database, and fills products
// and stores from backup-data/ when those tables are empty. Safe to run on every start.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import db from "../config/db.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(here, "..", "backup-data", f), "utf8"));
const toDate = (v) => (v ? new Date(v) : new Date());

const TABLES = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(64) UNIQUE,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    name VARCHAR(200),
    email VARCHAR(255) UNIQUE,
    password VARCHAR(255),
    google_id VARCHAR(100),
    role VARCHAR(30) DEFAULT 'user',
    login_method VARCHAR(50) DEFAULT 'password',
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(120),
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    weight VARCHAR(50),
    image TEXT,
    description TEXT,
    stock_quantity INT DEFAULT 0,
    is_available TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(64),
    session_id VARCHAR(128),
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX (user_id), INDEX (session_id)
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(30) UNIQUE,
    user_id VARCHAR(64),
    items JSON,
    shipping_info JSON,
    total_amount DECIMAL(12,2) DEFAULT 0,
    payment_method VARCHAR(30) DEFAULT 'cod',
    status VARCHAR(30) DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  "CREATE TABLE IF NOT EXISTS stores_branches (" +
    "id INT AUTO_INCREMENT PRIMARY KEY," +
    "`Store Name` VARCHAR(255) NOT NULL," +
    "City VARCHAR(120)," +
    "Branch VARCHAR(120) DEFAULT 'Main'," +
    "Address TEXT," +
    "`Phone Number` VARCHAR(60)," +
    "latitude DECIMAL(10,7)," +
    "longitude DECIMAL(10,7)," +
    "store_image TEXT," +
    "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)",
  `CREATE TABLE IF NOT EXISTS chatbot_knowledge (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question TEXT,
    answer TEXT,
    answer_urdu TEXT,
    keywords TEXT,
    keywords_urdu TEXT,
    category VARCHAR(100),
    is_answered TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
];

export const schemaState = { done: false, error: null, seeded: {} };

export async function ensureSchema() {
  try {
    for (const sql of TABLES) await db.query(sql);

    // Login secret: if Railway has no JWT_SECRET, make one once and keep it in the database
    await db.query("CREATE TABLE IF NOT EXISTS app_settings (k VARCHAR(64) PRIMARY KEY, v TEXT)");
    if (!process.env.JWT_SECRET) {
      const [[row]] = await db.query("SELECT v FROM app_settings WHERE k = 'jwt_secret'");
      let secret = row?.v;
      if (!secret) {
        secret = crypto.randomBytes(48).toString("hex");
        await db.query("INSERT IGNORE INTO app_settings (k, v) VALUES ('jwt_secret', ?)", [secret]);
        const [[again]] = await db.query("SELECT v FROM app_settings WHERE k = 'jwt_secret'");
        secret = again.v;
      }
      process.env.JWT_SECRET = secret;
      schemaState.jwt = "from database";
    } else schemaState.jwt = "from Railway";

    const [[p]] = await db.query("SELECT COUNT(*) AS n FROM products");
    if (p.n === 0) {
      const rows = readJson("products.json").products.map((x) => [
        x.id, x.name, x.category, x.price, x.weight, x.image, x.description,
        x.stock_quantity ?? 0, x.is_available ?? 1, toDate(x.created_at), toDate(x.updated_at),
      ]);
      await db.query(
        "INSERT INTO products (id,name,category,price,weight,image,description,stock_quantity,is_available,created_at,updated_at) VALUES ?",
        [rows]
      );
      schemaState.seeded.products = rows.length;
    }

    const [[s]] = await db.query("SELECT COUNT(*) AS n FROM stores_branches");
    if (s.n === 0) {
      const rows = readJson("stores.json").stores.map((x) => [
        x.id, (x.store_name || "").trim(), x.city, x.branch_name || "Main", x.address, x.phone,
        x.latitude ?? null, x.longitude ?? null, x.store_image || null, toDate(x.created_at),
      ]);
      await db.query(
        "INSERT INTO stores_branches (id,`Store Name`,City,Branch,Address,`Phone Number`,latitude,longitude,store_image,created_at) VALUES ?",
        [rows]
      );
      schemaState.seeded.stores = rows.length;
    }

    // One-time price update (owner, 18 Dec 2026): same prices as the homepage.
    // Runs once; later price changes from the admin panel are kept.
    const [[pf]] = await db.query("SELECT v FROM app_settings WHERE k = 'prices_2026_12_18'");
    if (!pf) {
      const PRICES = [["Multigrain Flour 5KG", 2450], ["Multigrain Flour 2.5KG", 1450], ["Gluten Free Flour 2KG", 1550], ["Barley Flour 1KG", 650]];
      let changed = 0;
      for (const [name, price] of PRICES) {
        const [r] = await db.query("UPDATE products SET price = ? WHERE name LIKE ?", [price, `%${name}`]);
        changed += r.affectedRows || 0;
      }
      await db.query("INSERT IGNORE INTO app_settings (k, v) VALUES ('prices_2026_12_18', ?)", [String(changed)]);
      schemaState.prices = changed;
    }

    schemaState.done = true;
    console.log("✅ Schema ready", schemaState.seeded);
  } catch (err) {
    schemaState.error = err.message;
    console.error("❌ Schema setup failed:", err.message);
  }
}
