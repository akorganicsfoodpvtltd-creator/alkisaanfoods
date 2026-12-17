import express from "express";
import jwt from "jsonwebtoken";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import pool from "../config/db.js";
import "../config/cloudinaryConfig.js";

// Customer profile for alkissanfoods.com/user/dashboard
// GET  /api/profile           -> saved details (name, phone, city, address, photo)
// PUT  /api/profile           -> save details
// POST /api/profile/photo     -> upload a new picture (Cloudinary folder "profiles")
// The customer is identified by the login token (Bearer JWT), by email.
const router = express.Router();

if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
}

let ready = null;
const ensureTable = () => {
  if (!ready) {
    ready = pool
      .query(`CREATE TABLE IF NOT EXISTS customer_profiles (
        email VARCHAR(190) PRIMARY KEY,
        name VARCHAR(120),
        phone VARCHAR(40),
        city VARCHAR(80),
        address VARCHAR(400),
        photo_url VARCHAR(500),
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )`)
      .catch((e) => { ready = null; throw e; });
  }
  return ready;
};

function who(req) {
  const h = req.headers.authorization || "";
  const t = h.startsWith("Bearer ") ? h.slice(7) : req.cookies?.jwt;
  if (!t) return null;
  try { return jwt.verify(t, process.env.JWT_SECRET); } catch { return null; }
}
const cut = (v, n) => String(v ?? "").trim().slice(0, n);

router.get("/", async (req, res) => {
  const u = who(req);
  if (!u?.email) return res.status(401).json({ message: "Please log in" });
  try {
    await ensureTable();
    const [[row]] = await pool.query("SELECT name, phone, city, address, photo_url FROM customer_profiles WHERE email = ?", [u.email]);
    res.json({
      email: u.email,
      name: row?.name || u.name || "",
      phone: row?.phone || "",
      city: row?.city || "",
      address: row?.address || "",
      photo: row?.photo_url || u.picture || "",
    });
  } catch (e) {
    console.error("profile get:", e.message);
    res.status(500).json({ message: "Could not load your profile" });
  }
});

router.put("/", express.json({ limit: "10kb" }), async (req, res) => {
  const u = who(req);
  if (!u?.email) return res.status(401).json({ message: "Please log in" });
  const b = req.body || {};
  const v = [cut(b.name, 120), cut(b.phone, 40), cut(b.city, 80), cut(b.address, 400)];
  try {
    await ensureTable();
    await pool.query(
      "INSERT INTO customer_profiles (email, name, phone, city, address) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE name=VALUES(name), phone=VALUES(phone), city=VALUES(city), address=VALUES(address)",
      [u.email, ...v]
    );
    res.json({ success: true });
  } catch (e) {
    console.error("profile put:", e.message);
    res.status(500).json({ message: "Could not save your profile" });
  }
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 },
  fileFilter: (req, f, cb) => { const ok = /^image\/(jpeg|png|webp|heic|heif)$/.test(f.mimetype); cb(ok ? null : new Error("Please choose a photo (JPG, PNG or WEBP)."), ok); },
});

router.post("/photo", (req, res) => {
  const u = who(req);
  if (!u?.email) return res.status(401).json({ message: "Please log in" });
  upload.single("photo")(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });
    if (!req.file) return res.status(400).json({ message: "Please choose a photo." });
    try {
      const up = await new Promise((ok, no) => {
        const s = cloudinary.uploader.upload_stream({ folder: "profiles", transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face" }] }, (e, r) => (e ? no(e) : ok(r)));
        s.end(req.file.buffer);
      });
      await ensureTable();
      await pool.query("INSERT INTO customer_profiles (email, photo_url) VALUES (?,?) ON DUPLICATE KEY UPDATE photo_url=VALUES(photo_url)", [u.email, up.secure_url]);
      res.json({ success: true, photo: up.secure_url });
    } catch (e) {
      console.error("profile photo:", e.message);
      res.status(500).json({ message: "Could not upload the photo" });
    }
  });
});

export default router;
