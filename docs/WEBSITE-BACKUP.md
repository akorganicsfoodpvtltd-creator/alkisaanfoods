# Al Kissan Foods Website: Full Backup & Details

**Company:** AK Organics Food Pvt. Ltd (Al Kissan Foods)
**Website:** https://alkissanfoods.com (www.alkissanfoods.com redirects here)
**Last updated:** 11 December 2026
**Company contact (only number used on the site):** 0300-4809083 (Call / WhatsApp)

---

## 1. Where everything lives

| Part | Where | Notes |
|---|---|---|
| Code (backup) | GitHub: `akorganicsfoodpvtltd-creator/alkisaanfoods`, branch `main` | Every change is a commit here, so any old version can be restored |
| Website frontend | Next.js on **Vercel** (project `alkisaanfoods`) | Every commit to `main` goes live automatically in 1–2 minutes |
| Backend (orders, admin) | Express + MySQL on **Railway** (`backend/` folder) | Not changed in this redesign |
| Store logos | Cloudinary (`res.cloudinary.com/drq7cljyn`) | Links are inside `stores.json` |
| Domain | alkissanfoods.com + www.alkissanfoods.com | Both added in Vercel → Domains. www redirects (308) to the main domain |

## 2. How the pages are served

The new homepage and the Wholesale page are plain HTML files inside `frontend/public/lp/`.
`frontend/next.config.ts` maps the addresses:

```
/              →  /lp/index.html          (homepage)
/distribution  →  /lp/distribution.html   (Wholesale & Distribution)
```

All other old pages (`/stores`, `/products`, `/diet-plan`, `/checkout`, admin) are still the original Next.js pages and were not touched.
`frontend/app/sitemap.ts` also lists `/distribution` for Google.

## 3. Homepage sections (top to bottom), `lp/index.html`

1. **Top bar**: social links (Facebook, Instagram, Pinterest, TikTok, YouTube, Threads, Snapchat, Google) + "Free Delivery All Over Pakistan · Cash On Delivery".
2. **Header / menu** (one line): Shop · Stores · Diet Plan · Videos · About · Contact · **Wholesale & Distribution** (green button, last). On mobile it becomes a ☰ menu. No WhatsApp button in the header.
3. **"Available At" store strip**: slowly moving row of all 92 partner stores with their logos, plus a red **Find Nearest Store** button.
4. **Hero**
   - Background: blurred wheat-field/farm photo (`img/farm-bg.webp`) under a dark blue layer. No video, no light beam, no shadow or reflection behind the product.
   - Left side (kept short): heading "Pure Grains. Soft Rotis. Real Health.", the line **"Pakistan's First Sugar Free Multigrain Atta"**, and two buttons: **Order Now · Free Delivery** (WhatsApp) and red **Find Nearest Store**.
   - Right side: big HD product display (`stand-hd/*.webp`, about 1670px wide, made from the 5000px pack artwork). Products change one by one with a soft fade; the dots on top can be tapped to choose a product. The pack turns slowly in 3D (about ±11°); on a laptop it also tilts toward the mouse.
   - Under the product: its name in big white capitals (e.g. MULTIGRAIN ATTA) and a gold pill with size and price (e.g. 5 KG · Rs 2,450, or Coming Soon).
5. **Why order** row: Free Delivery · Cash On Delivery · 14-Day Guarantee · Halal & ISO.
6. **Nine Natural Grains**: heading + Urdu "قدرتی اجزاء، صحت مند زندگی", moving grain circles that turn in 3D.
7. **Shop Al Kissan Flours**: 6 product cards (stand photo, size, Urdu name, ingredients, 3 benefits, "See All Benefits" popup with the forest photo, price, Order Now). Corn and Chakki have a red **Coming Soon** badge. Then the Corn "Coming Soon" banner and the kitchen line-up video banner.
8. **Licensed And Certified**: 10 badges in two rows of 5 (2 per row on mobile), light shade, tap to flip: Punjab Food Authority, Halal, ISO 22000, ISO 9001, ISO 50001, Pakistan Standards (PSQCA), PCSIR, Qarshi Research, Fortified Flour, 100% Natural.
9. **Stores**
   - Blue strip: "Find A Store Near You That Sells Al Kissan Flour" and the red **Find Al Kissan Flour Near Me** button on one line; the "Allow location…" sentence on its own line below.
   - Heading "Find Nearest Store That Sells Al Kissan Flour" + Urdu "اپنے قریب الکسان آٹا یہاں سے خریدیں".
   - City buttons (All, Lahore, Rahim Yar Khan, …) + "Show All 19 Cities", search box, list of stores with logo and Google Maps directions.
   - Wording: these are **partner stores that sell Al Kissan**, not company stores.
10. **Diet Plan**: Dr. Saira Hayat, Rs 2,000 one-time fee, "Make My Diet Plan" + "Ask On WhatsApp" (company number only).
11. **Videos**: Farm-to-roti film, "Abba Ji's Sugar Test" cartoon ad, and 2 YouTube cards (if a thumbnail can't load, the card shows a blue background with the play button).
12. **About**: Vision, Mission, Goals.
13. **Footer**: address, company number, email, hours, social links, Wholesale & Distribution link.
14. **Floating WhatsApp button** in the bottom corner on every page.

## 4. Wholesale & Distribution page, `lp/distribution.html`

- **Wholesale rates only** (retail/online rates are different and are NOT shown here):

| Product | Wholesale rate | Minimum order |
|---|---|---|
| Multigrain (Sugar Free Atta) 5 KG | Rs 1,600 | 5 bags |
| Multigrain (Sugar Free Atta) 2.5 KG | Rs 850 | 10 bags |
| Gluten Free (without wheat and barley) 2 KG | Rs 950 | 5 bags |
| Barley 1 KG | Rs 330 | 10 bags |

- **Agreement terms**
  1. Minimum order per product: **Multigrain 5 KG 5 bags, Multigrain 2.5 KG 10 bags, Gluten Free 2 KG 5 bags, Barley 1 KG 10 bags**. Orders below this are not accepted.
  2. Delivery by **NCS Cargo**; booking cost paid by the company.
  3. Payment immediately after the booking slip is shared, to **Meezan Bank, AK Organics Food Pvt. Ltd, IBAN PK21MEZN0002920108975414**.
  4. Company is responsible **only** for bags torn in transit and expired bags.
  5. Distributor responsibilities, territory, 1-year term with 30 days notice, signatures.
- **Form**: name, CNIC, business, NTN, address, city, area, phone, email, type, shops, 4 boxes showing the minimum order of each product, quantities (the form will not send below the minimum), agree box. The total is calculated live. "Send Form On WhatsApp" sends everything to 0300-4809083. There is also a Call button and "Print / Save As PDF".

## 5. Retail prices shown on the homepage

| Product | Price (free delivery) |
|---|---|
| Multigrain 5 KG | Rs 2,450 |
| Multigrain 2.5 KG | Rs 1,450 |
| Gluten Free 2 KG | Rs 1,550 |
| Barley 1 KG | Rs 650 |
| Corn 2 KG, Chakki 5 KG | Coming Soon |

Prices and benefits are in the `BAGS` list near the bottom of `lp/index.html`.

## 6. Files and folders in `frontend/public/lp/`

| Folder / file | What it is |
|---|---|
| `index.html` | Homepage (all text, styles and scripts in one file) |
| `distribution.html` | Wholesale & Distribution page |
| `stores.json` | All 92 partner stores: name, city, address, map location, logo link |
| `stand-hd/` | HD product-on-stand photos for the hero (about 1670px) |
| `stand/` | Product-on-stand photos for the product cards (900px). Edges cleaned so no white outline |
| `forest/` | Forest promo photos used in the "See All Benefits" popup |
| `png/` | Front pack photos (wholesale rate table) |
| `grain/` | The 9 grain circle photos |
| `cert/` | Certificate logos |
| `img/` | Logo, farm background, doctor photo, corn banner, line-up photo |
| `video/` | farm.mp4, sugar.mp4 (cartoon ad), lineup.mp4 + their cover images |

## 7. How to change something later

- **Text, prices, benefits**: edit `frontend/public/lp/index.html` on GitHub (pencil icon) → Commit to `main` → live in 1–2 minutes.
- **Add a store**: add one entry to `frontend/public/lp/stores.json` (same format as the others).
- **Replace a photo**: upload a file with the **same name** into the same folder.
- **Go back to an older version**: on GitHub open the file → History → pick the old version → restore it, or ask Claude to revert a commit.

## 8. Change log (this redesign)

| Date | Change |
|---|---|
| Dec 2026 | New homepage (v1–v3): navy design, product stage, grains, product cards, certificates, stores finder, videos, About |
| Dec 2026 | Wholesale & Distribution page with agreement form via WhatsApp |
| Dec 2026 | www.alkissanfoods.com fixed (redirect to main domain) |
| 11 Dec 2026 | Farm background in hero, centred stand photos, big white product names |
| 11 Dec 2026 | Stand photo edges cleaned (no white outline); light beam, glow, dust and shadow behind product removed; slow 3D turn added |
| 11 Dec 2026 | "Where To Buy" changed back to **Find Nearest Store** (red); Wholesale & Distribution button made **green** |
| 11 Dec 2026 | Hero redesigned: less text, much bigger HD product, "Pakistan's First Sugar Free Multigrain Atta", name + size + price shown with each product, size buttons removed |
| 11 Dec 2026 | Wholesale page: minimum order per product (5 KG 5 bags, 2.5 KG 10, Gluten Free 5, Barley 10) in the rate table, terms and form |
| 11 Dec 2026 | Lighter shade behind certificate logos; location strip: heading + button on one line, "Allow location" line below; YouTube card fallback; smaller Urdu line on mobile |

## 9. Safety notes

- Only the company number 0300-4809083 is shown on the site. The doctor's personal number, WhatsApp and email are never shown.
- Never paste passwords or API keys in chat or in these files.
- The Cloudinary secret that was in the repo earlier should be regenerated in Cloudinary settings (if not done yet).

## Update 11 Dec 2026 (afternoon)
- Header: white background, "Al Kissan Foods" in dark blue (#16235f), Menu button dark blue with white "Menu" text; nav links dark blue; Wholesale button green with white text. Store strip stays navy with white store names, and is no longer sticky (it scrolls away with the page, so it does not jump over the cities section).
- Phone dark mode cannot change site colours (`color-scheme: only light`). Mobile sideways scroll locked (`overflow-x:hidden`).
- Grains: 9 circles zoom/tilt inside the circle with a gold glow, no cropping.
- Diet section on homepage: 7 goal buttons (Sugar/Diabetes, Weight Loss, Weight Gain, Gluten Allergy, Blood Pressure, Cholesterol & Heart, Thyroid). Chosen goals go into the WhatsApp message and into /diet-plan?goal=… . "Make My Diet Plan" dark blue/white, "Ask On WhatsApp" WhatsApp green/white.
- /diet-plan page: same 7 goals; reads ?goal= from the link.
- Assistant (`public/lp/assistant.js`, also loaded on all Next pages via app/layout.tsx): name "Al Kissan Foods Assistant"; answers in Urdu script, English or Roman Urdu; "Wa Alaikum Assalam" for greetings; full order inside the chat (product → packs → name → phone → city → address → order ID AK-DDMM-NNNN → WhatsApp 923004809083).
- AI answers: backend `routes/ai.js` (POST /api/ai, GET /api/ai/status) uses Google Gemini with Google Search. It stays OFF until `GEMINI_API_KEY` is set in Railway → backend service → Variables (key from aistudio.google.com, free tier). Never put the key in code or chat.
- Visitor counter (top-left): shows the REAL all-time total ("1.2k visitors so far" style), today's real count on hover. Data: /api/visits (table site_visits).
- Checkout (/checkout): every order also opens WhatsApp with the full order.

## Update 15 Dec 2026
- Diet plan form (/diet-plan): step 2 now has "Payment screenshot (photo or PDF)" (required, max 6 MB). On submit the screenshot uploads to backend POST /api/diet-plan (routes/diet.js) → Cloudinary folder `diet-payments` → saved in MySQL table `diet_requests` (ref DP-DDMM-NNNN, name, phone, email, goal, txn, payer, proof_url, details, status). WhatsApp 0300-4809083 then opens with all details + request number + screenshot link. Email copy still goes through /api/contact.
- Assistant (public/lp/assistant.js): built-in knowledge (KB list) answers without AI: gluten in multigrain, which atta for whom, sugar-free meaning, not a cure, roti/kneading tips, storage/expiry, kids/family, pregnancy, BP/cholesterol/heart/thyroid, order status, complaints, company info, natural/no mixing, jobs, abroad delivery, corn/chakki coming soon, diet plan fee/steps, delivery time, 1-pack minimum. Main answers in Roman Urdu, English and Urdu script (by the customer's language).
- AI (Gemini + Google Search) still needs GEMINI_API_KEY in Railway → Variables; until then unknown questions go to WhatsApp.
- Inner pages (Next.js) use the home page header/store strip/footer via public/lp/chrome.js (<ak-top>, <ak-header>, <ak-strip>, <ak-footer>), also on /distribution.
- Fixed broken share image (og:image) and Organization logo URL in the home page structured data (Google logo/favicon); favicon files: app/favicon.ico, app/icon.png.

## Update 15 Dec 2026 (night): automatic diet plan PDF
- "Dr. Saira" is Al Kissan's AI Nutritionist (an AI character, labelled as AI on the site, in the assistant and in the PDF). Human degrees (M.Phil, Senior Dietitian) and the surname were removed.
- After the form + payment screenshot, backend POST /api/diet-plan makes the plan at once (backend/utils/dietPlan.js: BMI, Asian ranges, calories by Mifflin-St Jeor, goal and health conditions, 7-day Pakistani meal plan with Al Kissan atta, eat/avoid, tips) and saves it as JSON in diet_requests.plan.
- PDF: backend/utils/dietPdf.js (pdfkit, fonts + logo in backend/assets/diet): cover band, client card, BMI/calorie tiles, atta box, eat/avoid, 7 days, advice, signature "Dr. Saira, AI Nutritionist", red "AI DIET PLAN" stamp, AI disclaimer.
- Download: POST /api/diet-plan/pdf with form fields ref + phone (must match the form's WhatsApp number). The diet page shows "Download My Diet Plan (PDF)" right after submit, and a "Download it again" box (plan number + WhatsApp number).
- If the upload or plan fails, WhatsApp opens with all details so nothing is lost.
- Live test on 15 Dec: plan DP-1512-2634 (name "TEST Claude (ignore)", phone 03000000001) is a test row.

## Update 17 Dec 2026
- Intro: plain PNG logo rises from below; ayat Al-Ma'idah 5:88 + Al-Jumu'ah 62:11 with Urdu/English translation; auto lifts after ~7 s, tap to pause, tap again to continue. Fitted for portrait, landscape and desktop.
- Hero slogan: "صحت، شفا اور غذا ایک ساتھ" / "Health, Healing and Nutrition, All in One"; "Soft Rotti"; Google title "Al Kissan Foods | Sehat, Shifa aur Ghiza Ek Saath – Sugar Free Multigrain Atta".
- TM after "Al Kissan Foods" everywhere, ® after "AK Organics Food Pvt. Ltd"; footer: brand of AK Organics Food Pvt. Ltd®, registered with SECP.
- Certificates flip instantly; back shows AK Organics Food Pvt. Ltd® and "Status: Active".
- Mobile top bar in one line; social order FB, Instagram, YouTube, TikTok, Threads, Pinterest, Snapchat, location.
- Login (/login): Google or email code; menu link "Login" / "My Account". My Account (/user/dashboard): profile card (photo upload, name, phone, city, address) via backend /api/profile (table customer_profiles, photos in Cloudinary "profiles"), then orders. Saved details fill order forms and checkout.
- Distribution form: quantities can never go below the minimum (5/10/5/10 bags).
- Not done yet: Apple and Facebook login (need company developer accounts); GEMINI_API_KEY in Railway.
