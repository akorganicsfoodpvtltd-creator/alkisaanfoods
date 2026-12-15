// Turns a plan from dietPlan.js into a professional A4 PDF (pdfkit).
import PDFDocument from "pdfkit";
import path from "path";
import { fileURLToPath } from "url";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets", "diet");
const F = (n) => path.join(dir, n);

const NAVY = "#16235f", NAVY2 = "#2b3f9a", GOLD = "#d9a521", GREEN = "#1f8a3b", RED = "#c8102e", INK = "#1c2340", MUTED = "#5b6478", LINE = "#e3e6f0", SOFT = "#f4f6fb";
const W = 595.28, H = 841.89, M = 40, CW = W - 2 * M, FOOT = 46;

export function planPdf(plan, ref, out) {
  const doc = new PDFDocument({ size: "A4", margins: { top: M, bottom: 0, left: M, right: M }, info: { Title: `Al Kissan Diet Plan ${ref}`, Author: "Al Kissan Foods - Dr. Saira (AI Nutritionist)" } });
  doc.registerFont("h", F("montserrat-latin-800-normal.woff"));
  doc.registerFont("h7", F("montserrat-latin-700-normal.woff"));
  doc.registerFont("r", F("inter-latin-400-normal.woff"));
  doc.registerFont("s", F("inter-latin-600-normal.woff"));
  doc.registerFont("b", F("inter-latin-700-normal.woff"));
  doc.registerFont("sig", F("great-vibes-latin-400-normal.woff"));
  doc.pipe(out);

  const date = new Date(plan.made || Date.now()).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Karachi" });
  let y = 0, pageNo = 1;

  const footer = () => {
    doc.save();
    doc.moveTo(M, H - FOOT).lineTo(W - M, H - FOOT).lineWidth(0.6).strokeColor(LINE).stroke();
    doc.font("r").fontSize(8).fillColor(MUTED)
      .text(`Al Kissan Foods · AK Organics Food Pvt. Ltd · alkissanfoods.com · WhatsApp 0300-4809083 · Plan ${ref}`, M, H - FOOT + 10, { width: CW - 60, lineBreak: false });
    doc.text(`Page ${pageNo}`, W - M - 60, H - FOOT + 10, { width: 60, align: "right", lineBreak: false });
    doc.restore();
  };
  const newPage = () => { footer(); doc.addPage(); pageNo++; y = M; miniHeader(); };
  const need = (h) => { if (y + h > H - FOOT - 14) newPage(); };
  const miniHeader = () => {
    doc.image(F("logo.png"), M, y - 6, { width: 30 });
    doc.font("h7").fontSize(11).fillColor(NAVY).text("Al Kissan Foods · Personal Diet Plan", M + 38, y + 2, { lineBreak: false });
    doc.font("r").fontSize(9).fillColor(MUTED).text(`${plan.person.name} · ${ref}`, M, y + 4, { width: CW, align: "right", lineBreak: false });
    y += 34;
    doc.moveTo(M, y).lineTo(W - M, y).lineWidth(1).strokeColor(GOLD).stroke();
    y += 14;
  };
  const h2 = (t, color = NAVY) => {
    need(40);
    doc.font("h").fontSize(13).fillColor(color).text(t, M, y);
    y = doc.y + 3;
    doc.rect(M, y, 36, 3).fill(GOLD);
    y += 12;
  };
  const bullets = (items, x, w, color = GREEN) => {
    let yy = y;
    items.forEach((t) => {
      const hh = doc.font("r").fontSize(9.5).heightOfString(t, { width: w - 14 });
      doc.circle(x + 3, yy + 5.5, 2.4).fill(color);
      doc.fillColor(INK).text(t, x + 12, yy, { width: w - 14 });
      yy += hh + 5;
    });
    return yy;
  };

  /* ---------- page 1: cover band ---------- */
  doc.rect(0, 0, W, 150).fill(NAVY);
  doc.rect(0, 150, W, 5).fill(GOLD);
  doc.circle(M + 42, 72, 44).fill("#ffffff");
  doc.image(F("logo.png"), M + 6, 36, { width: 72 });
  doc.font("h").fontSize(24).fillColor("#ffffff").text("Personal Diet Plan", M + 104, 40);
  doc.font("s").fontSize(11).fillColor("#d7defa").text("Prepared by Dr. Saira · Al Kissan AI Nutritionist", M + 104, 72);
  doc.font("r").fontSize(10).fillColor("#d7defa").text(`Plan no. ${ref}   ·   ${date}`, M + 104, 92);
  doc.font("b").fontSize(10).fillColor(GOLD).text("Al Kissan Foods · Pakistan's First Sugar Free Multigrain Atta", M + 104, 114);
  y = 175;

  // client card
  const p = plan.person;
  doc.roundedRect(M, y, CW, 86, 10).fill(SOFT);
  const cells = [
    ["Name", p.name], ["Age", `${p.age} years`], ["Gender", p.gender],
    ["Height", `${p.heightCm} cm (${Math.floor(p.heightCm / 30.48)} ft ${Math.round((p.heightCm / 2.54) % 12)} in)`], ["Weight", `${p.weight} kg`], ["Activity", plan.activity],
    ["Goal", plan.goal], ["Health", plan.conditions.length ? plan.conditions.join(", ") : "None mentioned"],
  ];
  cells.forEach(([k, v], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = M + 14 + col * (CW / 3), yy = y + 12 + row * 25;
    const wdt = i === 7 ? CW * 2 / 3 - 20 : CW / 3 - 20;
    doc.font("r").fontSize(7.5).fillColor(MUTED).text(k.toUpperCase(), x, yy, { lineBreak: false });
    doc.font("s").fontSize(9.5).fillColor(INK).text(v, x, yy + 9, { width: wdt, height: 13, ellipsis: true, lineBreak: false });
  });
  y += 102;

  // stat tiles
  const s = plan.stats;
  const tiles = [
    ["BMI", `${s.bmi}`, s.cat],
    ["Daily calories", `${s.target}`, "kcal a day"],
    ["Healthy weight", `${s.ideal[0]}-${s.ideal[1]}`, "kg for your height"],
    ["Protein", `${s.proteinG} g`, "a day"],
    ["Water", `${s.waterL} L`, "a day"],
  ];
  const tw = (CW - 4 * 8) / 5;
  tiles.forEach(([k, v, sub], i) => {
    const x = M + i * (tw + 8);
    doc.roundedRect(x, y, tw, 64, 10).lineWidth(1).strokeColor(LINE).fillAndStroke("#ffffff", LINE);
    doc.font("r").fontSize(7.5).fillColor(MUTED).text(k.toUpperCase(), x, y + 9, { width: tw, align: "center" });
    doc.font("h").fontSize(16).fillColor(i === 0 ? (s.cat === "Healthy" ? GREEN : RED) : NAVY).text(v, x, y + 21, { width: tw, align: "center" });
    doc.font("r").fontSize(7.5).fillColor(MUTED).text(sub, x, y + 44, { width: tw, align: "center" });
  });
  y += 76;
  doc.font("r").fontSize(9).fillColor(MUTED).text(`Your calories are set ${s.why}. Carbohydrates about ${s.carbsG} g and fat about ${s.fatG} g a day. BMI uses the Asian ranges (healthy 18.5-22.9).`, M, y, { width: CW });
  y = doc.y + 12;

  // atta box
  doc.roundedRect(M, y, CW, 46, 10).fill("#fff7e0");
  doc.rect(M, y, 5, 46).fill(GOLD);
  doc.font("b").fontSize(9).fillColor("#8a6100").text("YOUR AL KISSAN ATTA", M + 16, y + 9);
  doc.font("s").fontSize(10).fillColor(INK).text(plan.atta, M + 16, y + 22, { width: CW - 30 });
  y += 60;

  // eat / avoid
  h2("Eat more of / Avoid");
  const half = (CW - 16) / 2;
  const top = y;
  doc.font("b").fontSize(10).fillColor(GREEN).text("EAT MORE OF", M, y);
  y += 16;
  const yA = bullets(plan.eat, M, half, GREEN);
  y = top;
  doc.font("b").fontSize(10).fillColor(RED).text("AVOID", M + half + 16, y);
  y += 16;
  const yB = bullets(plan.avoid, M + half + 16, half, RED);
  y = Math.max(yA, yB) + 8;

  // advice on page 1 when it fits there
  let tipsDone = false;
  function advice() {
    h2("Dr. Saira's advice for you");
    y = bullets(plan.tips, M, CW, NAVY2) + 4;
    tipsDone = true;
  }
  const tipsH = 50 + plan.tips.reduce((a, t) => a + doc.font("r").fontSize(9.5).heightOfString(t, { width: CW - 14 }) + 5, 0);
  if (y + 10 + tipsH < H - FOOT - 14) { y += 10; advice(); }

  /* ---------- 7-day meal plan ---------- */
  newPage();
  h2("Your 7-day meal plan");
  doc.font("r").fontSize(9).fillColor(MUTED).text("Repeat the week. You can swap one day's lunch with another day's lunch (and the same for other meals). Roti means a medium roti from about 35-40 g atta.", M, y, { width: CW });
  y = doc.y + 10;
  plan.days.forEach((d) => {
    const rows = d.meals.map(([k, v]) => doc.font("r").fontSize(9).heightOfString(v, { width: CW - 150 }) + 8);
    const hh = 24 + rows.reduce((a, b) => a + b, 0);
    need(hh + 8);
    doc.roundedRect(M, y, CW, hh, 8).lineWidth(0.8).strokeColor(LINE).stroke();
    doc.save().roundedRect(M, y, CW, 22, 8).clip().rect(M, y, CW, 22).fill(NAVY).restore();
    doc.font("h7").fontSize(10).fillColor("#ffffff").text(d.day, M + 12, y + 6, { lineBreak: false });
    let yy = y + 24;
    d.meals.forEach(([k, v], i) => {
      if (i % 2 === 1) doc.rect(M + 1, yy, CW - 2, rows[i]).fill(SOFT);
      doc.font("b").fontSize(8.5).fillColor(NAVY2).text(k, M + 12, yy + 4, { width: 128 });
      doc.font("r").fontSize(9).fillColor(INK).text(v, M + 140, yy + 4, { width: CW - 150 });
      yy += rows[i];
    });
    y += hh + 8;
  });

  /* ---------- tips + sign-off ---------- */
  y += 4;
  if (!tipsDone) advice();
  if (plan.notes) {
    need(40);
    doc.font("b").fontSize(9).fillColor(MUTED).text("YOUR NOTE TO US", M, y);
    doc.font("r").fontSize(9).fillColor(INK).text(plan.notes, M, doc.y + 2, { width: CW });
    y = doc.y + 8;
  }
  need(40);
  doc.roundedRect(M, y, CW, 30, 8).fill("#eaf7ee");
  doc.font("s").fontSize(9.5).fillColor("#14532d").text(plan.followUp, M + 12, y + 9, { width: CW - 24 });
  y += 44;

  // signature + stamp
  need(150);
  const sy = y;
  doc.font("sig").fontSize(34).fillColor(NAVY).text("Dr. Saira", M, sy + 6, { lineBreak: false });
  doc.moveTo(M, sy + 56).lineTo(M + 210, sy + 56).lineWidth(0.8).strokeColor(INK).stroke();
  doc.font("b").fontSize(10).fillColor(INK).text("Dr. Saira", M, sy + 62);
  doc.font("r").fontSize(9).fillColor(MUTED).text("AI Nutritionist, Al Kissan Foods", M, sy + 76);
  doc.text(`Issued ${date} · Plan ${ref}`, M, sy + 89);
  stamp(doc, W - M - 70, sy + 58, 60, date);
  y = sy + 132;

  need(70);
  doc.roundedRect(M, y, CW, 62, 8).fill(SOFT);
  doc.font("b").fontSize(8).fillColor(MUTED).text("IMPORTANT", M + 12, y + 9);
  doc.font("r").fontSize(8).fillColor(MUTED).text(
    "Dr. Saira is Al Kissan's AI nutritionist: this plan was made by AI from the details you gave. It is general food guidance, not a medical diagnosis or treatment. Do not stop or change any medicine without your doctor. If you are pregnant, a child, or have kidney, liver or heart disease, show this plan to your doctor first. Questions: WhatsApp 0300-4809083.",
    M + 12, y + 21, { width: CW - 24 });

  footer();
  doc.end();
}

function stamp(doc, cx, cy, r, date) {
  doc.save();
  doc.opacity(0.85);
  doc.circle(cx, cy, r).lineWidth(2.4).strokeColor(RED).stroke();
  doc.circle(cx, cy, r - 6).lineWidth(0.8).strokeColor(RED).stroke();
  doc.circle(cx, cy, r - 19).lineWidth(0.8).strokeColor(RED).stroke();
  const txt = "AL KISSAN FOODS  ·  AK ORGANICS FOOD PVT LTD  ·  ";
  const step = 360 / txt.length;
  doc.font("b").fontSize(7).fillColor(RED);
  for (let i = 0; i < txt.length; i++) {
    const a = (-90 + i * step) * Math.PI / 180;
    const x = cx + (r - 13) * Math.cos(a), y = cy + (r - 13) * Math.sin(a);
    doc.save();
    doc.translate(x, y).rotate(-90 + i * step + 90);
    doc.text(txt[i], -3, -4, { width: 6, align: "center", lineBreak: false });
    doc.restore();
  }
  doc.font("h").fontSize(9).fillColor(RED).text("AI DIET", cx - 30, cy - 14, { width: 60, align: "center" });
  doc.text("PLAN", cx - 30, cy - 3, { width: 60, align: "center" });
  doc.font("b").fontSize(6.5).text(date.toUpperCase(), cx - 30, cy + 10, { width: 60, align: "center" });
  doc.restore();
}
