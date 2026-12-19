import express from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import pool from "../config/db.js";
import "../config/cloudinaryConfig.js";
import { buildPlan } from "../utils/dietPlan.js";
import { planPdf } from "../utils/dietPdf.js";

// Diet plan requests from alkissanfoods.com/diet-plan.
// After the form + payment screenshot, the plan is made at once (utils/dietPlan.js, by "Dr. Saira",
// Al Kissan's AI nutritionist) and the customer downloads it as a PDF:
//   POST /api/diet-plan/pdf  (form fields: ref, phone = the WhatsApp number used in the form)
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
      .then(() => pool.query("ALTER TABLE diet_requests ADD COLUMN plan MEDIUMTEXT").catch(() => {}))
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
      // Photos are shrunk on upload (max 1200px, compressed) so storage stays small; PDFs are kept as they are
      file.mimetype === "application/pdf"
        ? { folder: "diet-payments", resource_type: "auto" }
        : { folder: "diet-payments", resource_type: "image", transformation: [{ width: 1200, height: 1200, crop: "limit", quality: "auto:eco" }] },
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
      let conditions = [];
      try { conditions = JSON.parse(b.conditions || "[]"); } catch {}
      const plan = buildPlan({
        name: cut(b.name, 80), age: b.age, gender: b.gender, heightCm: b.heightCm, weight: b.weight,
        activity: b.activity, goal: cut(b.goalKey, 20), conditions: Array.isArray(conditions) ? conditions.slice(0, 10) : [], notes: cut(b.notes, 300),
      });
      let saved = false;
      try {
        await ensureTable();
        await pool.query(
          "INSERT INTO diet_requests (ref,name,phone,email,goal,txn,payer,proof_url,details,plan) VALUES (?,?,?,?,?,?,?,?,?,?)",
          [ref, cut(b.name, 120), cut(b.phone, 40), cut(b.email, 160), cut(b.goal, 80), cut(b.txn, 80), cut(b.payer, 120), up.secure_url, cut(b.details, 4000), JSON.stringify(plan)]
        );
        saved = true;
      } catch (dbErr) {
        console.error("diet_requests save failed:", dbErr.message);
      }
      res.json({ success: true, ref, saved, proof_url: up.secure_url, pdf: saved });
    } catch (err) {
      console.error("diet upload failed:", err.message);
      res.status(500).json({ success: false, message: "Could not upload the screenshot. Please send it on WhatsApp." });
    }
  });
});

const digits = (v) => String(v || "").replace(/\D/g, "").slice(-10);

// Download the plan as PDF. The phone number from the form must match (last 10 digits).
// (sent as a form POST so the phone number never goes into a URL)
router.post("/pdf", express.urlencoded({ extended: false, limit: "4kb" }), async (req, res) => {
  const ref = cut(req.body?.ref, 20).toUpperCase();
  const phone = digits(req.body?.phone);
  if (!/^DP-\d{4}-\d{4}$/.test(ref) || phone.length < 10) return res.status(400).send("Please give the plan number and your WhatsApp number.");
  try {
    await ensureTable();
    const [[row]] = await pool.query("SELECT phone, plan FROM diet_requests WHERE ref = ? ORDER BY id DESC LIMIT 1", [ref]);
    if (!row || !row.plan || digits(row.phone) !== phone) return res.status(404).send("No plan found for this plan number and phone number.");
    const plan = JSON.parse(row.plan);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="Al-Kissan-Diet-Plan-${ref}.pdf"`);
    planPdf(plan, ref, res);
  } catch (err) {
    console.error("diet pdf failed:", err.message);
    res.status(500).send("Could not make the PDF right now. Please try again or WhatsApp 0300-4809083.");
  }
});

export default router;
