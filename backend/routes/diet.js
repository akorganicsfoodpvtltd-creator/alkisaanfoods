import express from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import pool from "../config/db.js";
import "../config/cloudinaryConfig.js";

// Diet plan requests from alkissanfoods.com/diet-plan.
// The customer fills the form, pays Rs 2,000 and attaches the payment screenshot here.
// The screenshot goes to Cloudinary (folder "diet-payments"); the request is saved in MySQL
// table diet_requests; the website then opens WhatsApp 0300-4809083 with the details and the
// screenshot link, so every request also arrives on WhatsApp.
const router = express.Router();

if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 6 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const ok = /^image\/(jpeg|png|webp|heic|heif)$/.test(file.mimetype) || file.mimetype === "application/pdf";
    cb(ok ? null : new Error("Only a photo (JPG, PNG, WEBP) or a PDF can be attached."), ok);
  },
});

let ready = null;
function ensureTable() {
  if (!ready) {
    ready = pool
      .query(
        `CREATE TABLE IF NOT EXISTS diet_requests (
          id INT AUTO_INCREMENT PRIMARY KEY,
          ref VARCHAR(20),
          name VARCHAR(120),
          phone VARCHAR(40),
          email VARCHAR(160),
          goal VARCHAR(80),
          txn VARCHAR(80),
          payer VARCHAR(120),
          proof_url VARCHAR(500),
          details TEXT,
          status VARCHAR(20) DEFAULT 'new',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
      )
      .catch((err) => {
        ready = null;
        throw err;
      });
  }
  return ready;
}

// small per-IP limit: 8 requests per hour
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 3600 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 8;
}

function toCloudinary(file) {
  return new Promise((resolve, reject) => {
    const s = cloudinary.uploader.upload_stream(
      { folder: "diet-payments", resource_type: "auto" },
      (err, res) => (err ? reject(err) : resolve(res))
    );
    s.end(file.buffer);
  });
}

const cut = (v, n) => String(v || "").trim().slice(0, n);

router.post("/", (req, res) => {
  upload.single("proof")(req, res, async (upErr) => {
    if (upErr) return res.status(400).json({ success: false, message: upErr.message });
    const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.ip;
    if (limited(ip)) return res.status(429).json({ success: false, message: "Too many requests. Please try again later." });

    const b = req.body || {};
    if (!cut(b.name, 120) || !cut(b.phone, 40) || !cut(b.txn, 80)) {
      return res.status(400).json({ success: false, message: "Name, phone and transaction ID are required." });
    }
    if (!req.file) return res.status(400).json({ success: false, message: "Please attach the payment screenshot." });

    try {
      const up = await toCloudinary(req.file);
      const d = new Date(Date.now() + 5 * 3600 * 1000);
      const ref = "DP-" + String(d.getUTCDate()).padStart(2, "0") + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + Math.floor(1000 + Math.random() * 9000);
      let id = null;
      try {
        await ensureTable();
        const [r] = await pool.query(
          "INSERT INTO diet_requests (ref,name,phone,email,goal,txn,payer,proof_url,details) VALUES (?,?,?,?,?,?,?,?,?)",
          [ref, cut(b.name, 120), cut(b.phone, 40), cut(b.email, 160), cut(b.goal, 80), cut(b.txn, 80), cut(b.payer, 120), up.secure_url, cut(b.details, 4000)]
        );
        id = r.insertId;
      } catch (dbErr) {
        console.error("diet_requests save failed:", dbErr.message);
      }
      res.json({ success: true, ref, id, proof_url: up.secure_url });
    } catch (err) {
      console.error("diet upload failed:", err.message);
      res.status(500).json({ success: false, message: "Could not upload the screenshot. Please send it on WhatsApp." });
    }
  });
});

export default router;
