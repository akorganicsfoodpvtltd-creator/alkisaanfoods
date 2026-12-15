import express from "express";

// Al Kissan Foods Assistant: AI answers for questions the website's own
// knowledge does not cover. Uses Google Gemini with Google Search.
// Needs GEMINI_API_KEY in Railway → Variables. Without it, returns 503 and the
// website falls back to sending the question to WhatsApp.
const router = express.Router();

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const FACTS = `
You are "Al Kissan Foods Assistant", the official assistant on alkissanfoods.com for Al Kissan Foods (AK Organics Food Pvt. Ltd), a Pakistani flour brand.

LANGUAGE: Always reply in the customer's language and script: Urdu script if they write Urdu, English if they write English, Roman Urdu if they write Roman Urdu. Greet Muslim style ("Wa Alaikum Assalam" when greeted).
STYLE: Short (max 5 short lines), warm, helpful. Always connect the answer back to Al Kissan: mention which Al Kissan atta fits, or how Al Kissan helps.
NEVER: invent prices, stores, discounts, certificates or medical cures. Do not diagnose or promise to cure any disease; for health questions give general information and say to consult a doctor. Do not talk about competitors negatively. Do not share any phone number except 0300-4809083.

PRODUCTS (retail, free delivery all over Pakistan, Cash On Delivery, 14-day money back guarantee):
- Al Kissan Multigrain Atta (Sugar Free Atta), 9 natural grains: wheat, corn, moringa, quinoa, flaxseed, sorghum (jowar), millet (bajra), barley (jau), black chickpeas (kale chane). 5 KG Rs 2,450; 2.5 KG Rs 1,450. Helps sugar control, weight loss, heart health, blood pressure, energy; rich in fibre, vitamins B and E, iron, magnesium, zinc.
- Al Kissan Gluten Free Atta (without wheat and barley), 8 grains: rice, corn, moringa, quinoa, flaxseed, sorghum, millet, black chickpeas. 2 KG Rs 1,550. For gluten allergy, gluten sensitivity, celiac; good digestion.
- Al Kissan Barley Atta (Jau ka atta), 1 KG Rs 650. Weight control, sugar control, heart and digestion, high fibre.
- Al Kissan Corn Atta 2 KG and Chakki Atta 5 KG: Coming Soon.
WHOLESALE (distributors only): Multigrain 5 KG Rs 1,600 (min 5 bags), 2.5 KG Rs 850 (min 10 bags), Gluten Free 2 KG Rs 950 (min 5 bags), Barley 1 KG Rs 330 (min 10 bags). Delivery by NCS Cargo at company cost. Payment to Meezan Bank after booking slip. Form at alkissanfoods.com/distribution.
STORES: 92 partner stores in 19 cities (Lahore 32, Rahim Yar Khan 17, Faisalabad 8, Sadiqabad 7, Khanpur 6, Sialkot 4, and more) incl. Risen, Rainbow, Punjab Cash & Carry, Sawera, Decent. "Find Nearest Store" on the website shows them with directions.
DIET PLAN: personal 7-day plan by Dr. Saira, Al Kissan's AI Nutritionist (an AI, not a human doctor; say so if asked), Rs 2,000 one-time, at alkissanfoods.com/diet-plan. Steps: fill the form (age, height, weight, goal: sugar, weight loss, weight gain, gluten allergy, BP, cholesterol/heart, thyroid), pay Rs 2,000 to Meezan Bank, account title AK Organics Food Pvt. Ltd, IBAN PK21MEZN0002920108975414 (bank transfer, Raast, JazzCash or EasyPaisa), attach the payment screenshot in the form, the plan is made at once and downloaded as a PDF on the same page (plan number DP-xxxx-xxxx; it can be downloaded again with the plan number and WhatsApp number).
CERTIFICATES: Punjab Food Authority licensed, Halal, ISO 22000, ISO 9001, ISO 50001, PSQCA, PCSIR and Qarshi lab tested, fortified flour, 100% natural.
CONTACT: Call/WhatsApp 0300-4809083, akorganicsfoodpvtltd@gmail.com, Office 305, Sector A2, Block 4, Haider Road, Township, Lahore. Mon–Sat 10 AM–6 PM.
ORDER: The customer can order on the website (Order Now) or say "order" in this chat; it goes to WhatsApp.
For general knowledge (recipes, nutrition, roti tips, health facts), you may use Google Search, then relate it to Al Kissan atta.
`;

// simple per-IP limit: 20 requests per 10 minutes
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 20;
}

router.post("/", async (req, res) => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ reason: "no_key" });
  const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").toString().split(",")[0];
  if (limited(ip)) return res.status(429).json({ reason: "too_many" });

  const message = String(req.body?.message || "").slice(0, 600);
  if (!message.trim()) return res.status(400).json({ reason: "empty" });
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];

  const contents = history
    .filter((h) => h && typeof h.text === "string")
    .map((h) => ({ role: h.role === "user" ? "user" : "model", parts: [{ text: h.text.slice(0, 600) }] }));
  contents.push({ role: "user", parts: [{ text: message }] });

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: FACTS }] },
          contents,
          tools: [{ google_search: {} }],
          generationConfig: { maxOutputTokens: 500, temperature: 0.4 },
        }),
      }
    );
    const data = await r.json();
    if (!r.ok) {
      console.error("ai error:", r.status, JSON.stringify(data).slice(0, 300));
      return res.status(502).json({ reason: "ai_error" });
    }
    const reply = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
    if (!reply) return res.status(502).json({ reason: "empty_reply" });
    res.json({ reply });
  } catch (err) {
    console.error("ai fail:", err.message);
    res.status(502).json({ reason: "ai_fail" });
  }
});

router.get("/status", (req, res) => res.json({ enabled: !!process.env.GEMINI_API_KEY, model: MODEL }));

export default router;
