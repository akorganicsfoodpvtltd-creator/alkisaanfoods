# Al Kissan Foods Website: Full Handover (for the next Claude chat)

**Written:** 17 December 2026, 23:30 PKT
**Purpose:** The owner is moving all work to the AK Organics Claude account. Paste this whole file into the new chat as the first message, together with the backup zip, and continue from section 9 ("What is left to do").

---

## 0. How to work with the owner (read first)

- **Language:** the owner writes Roman Urdu or Hindi/Urdu script (often voice-typed). **Always reply in Roman Urdu.**
- **Live immediately:** every change must go live at once ("sath sath live karo"). Test, then deploy, then check the live site.
- **Quality:** very quality-sensitive on mobile (portrait and landscape) and laptop. Test both before saying "done".
- **Short, clear answers.** Tell the owner exactly where to click when only they can do a step.
- **Rules that must be kept:**
  - Never type passwords, API keys, OTPs or card numbers. The owner pastes secrets and adds cards himself. Never ask for secrets in chat.
  - Show only the company number **0300-4809083** on the site. Never a doctor's or person's private number.
  - No fake numbers. No fake visitor counts or fake reviews; the visitor counter shows only real totals.
  - "Dr. Saira" is an **AI Nutritionist** character (AI-made diet plans). Never present her as a real doctor; no real degrees.
  - Don't break pages that already work.
  - Keep backups only on Al Kissan accounts (akorganicsfoodpvtltd@gmail.com). Never use personal accounts.
  - The owner wants a scholar to check the Quran translations on the intro screen.

## 1. Company and brand

- **Brand:** Al Kissan Foods™ (TM after the name everywhere, small black superscript).
- **Company:** AK Organics Food Pvt. Ltd® (® after it; SECP registered; umbrella company for all products). The bank account title on the diet page is written without ®.
- **Products:** Sugar Free Multigrain Atta 5 KG (Rs 2,200) and 2.5 KG (Rs 1,200), Gluten Free Flour 2 KG (Rs 1,400), Barley Flour 1 KG (Rs 550). Corn and Chakki "Coming Soon".
- **Slogan:** "صحت، شفا اور غذا ایک ساتھ" / "Health, Healing and Nutrition, All in One". Hero line "Pakistan's First Sugar Free Multigrain Atta". Use "Soft Rotti" (not "Rotis").
- **Phone/WhatsApp:** 0300-4809083. Orders, the wholesale form and diet questions go to this WhatsApp.
- **Bank (shown on the diet page and the distribution page):** Meezan Bank, AK Organics Food Pvt. Ltd, IBAN PK21MEZN0002920108975414.
- **Footer:** "© 2026 Al Kissan Foods™ | Developed by A2Z Digital Lab".

## 2. Tools and accounts (what holds what)

| Tool | What it does | Account | What data is in it |
|---|---|---|---|
| **GitHub** | All code (frontend + backend). Every commit is a backup. | `akorganicsfoodpvtltd-creator`, repo `alkisaanfoods`, branch `main` | Code, `docs/`, `backend/backup-data/` (products.json, stores.json, stores.csv, image-urls.txt) |
| **Vercel** | Hosts the website (Next.js). Every push to `main` goes live in 1–2 min. | Al Kissan account, project `alkisaanfoods` | Website build. Domains: alkissanfoods.com and www (www redirects) |
| **Railway (NEW, Al Kissan account)** | Backend API (Express) + MySQL database | Al Kissan Foods workspace, **Hobby plan ($5/month), paid 17 Dec 2026 by the owner** | Orders, users, profiles, diet requests, visitors, stores, products |
| Railway (OLD, bcsm-s22-060@superior.edu.pk) | Old backend `alkisaanfoods-production-34db.up.railway.app` | Old account; **the owner says it is no longer used**; nothing to copy from it | Not needed |
| **Cloudinary** | Images: logos, products, store logos, diet payment screenshots (folder `diet-payments`), profile photos (folder `profiles`) | cloud `drq7cljyn` | Images. **The API secret was once committed to the repo: the owner should regenerate it.** |
| **Google Cloud (OAuth)** | "Login with Google" | Must be made again in the Al Kissan Google account (see section 9) | Client ID / Secret |
| Google Analytics 4 | Visitor stats | `G-8G5VFWP8SH` | – |
| Facebook Pixel | Ads tracking | `1886819212100847` | – |
| Gemini (Google AI Studio) | Optional AI answers for the chat assistant (`/api/ai`) | Key must come from the **Al Kissan Google account** (not abuzarshaheen55) | `GEMINI_API_KEY` not set yet; assistant works without it from its built-in knowledge |

## 3. New Railway setup (done 17 Dec 2026)

- **Project:** `ravishing-transformation`. IDs: project `cccbee22-21f4-4bb3-8e3c-5d388d6e8601`, environment `ba5c95ae-2b2e-4a76-a20f-2fa52c33da57`.
- **Service `alkisaanfoods`:** id `0c61ded9-6536-4d86-a273-4c283f6cff78`, from GitHub repo, **Root Directory `/backend`**, port 8080.
- **Public URL:** `https://alkisaanfoods-production.up.railway.app`
- **MySQL** service with a volume (`mysql-volume`).
- **Variables already set on the backend service:**
  - `DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME` = references `${{MySQL.*}}`
  - `DB_SSL=false`, `FRONTEND_URL=https://www.alkissanfoods.com`, `GEMINI_MODEL=gemini-2.5-flash`
- **Fresh start:** the owner said start with an empty database, nothing from the old account. On every start, `backend/scripts/schema.js` does three things:
  - Creates all tables (`users, products, cart, orders, stores_branches, chatbot_knowledge, app_settings`); the routes create `customer_profiles, diet_requests, site_visits, email_verifications` themselves.
  - Loads the 4 products and 92 stores from `backend/backup-data/` when those tables are empty.
  - Makes the login secret (JWT) once and keeps it in table `app_settings` if `JWT_SECRET` is not set, so nobody has to type a secret.
- **Check page:** `https://alkisaanfoods-production.up.railway.app/api/setup-status` should show `done:true, seeded {products:4, stores:92}`.
- If Railway does not auto-deploy a new commit, deploy from the browser console on railway.com (signed in):
  `fetch('https://backboard.railway.com/graphql/internal',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({query:'mutation{serviceInstanceDeployV2(serviceId:"0c61ded9-6536-4d86-a273-4c283f6cff78",environmentId:"ba5c95ae-2b2e-4a76-a20f-2fa52c33da57")}'})})`

## 4. Code structure

### Frontend (`frontend/`, Next.js on Vercel)
- Homepage and Wholesale page are **plain HTML** in `frontend/public/lp/`:
  - `index.html` (home), `distribution.html` (wholesale).
  - `assistant.js` (chat assistant).
  - `chrome.js` (shared header/top bar/store strip/footer for inner pages).
  - `stores.json`, plus the image folders `img/ png/ grain/ cert/ stand/ stand-hd/ forest/ video/`.
- `next.config.ts` rewrites `/` → `/lp/index.html` and `/distribution` → `/lp/distribution.html`.
- **Next.js pages:**
  - `app/diet-plan` (diet form + payment screenshot upload + PDF download).
  - `app/login` (Google + email code).
  - `app/user/dashboard` (My Account with `components/ProfileCard.jsx`: photo, name, phone, city, address).
  - `app/checkout` (fills in from the saved profile).
  - `app/stores`, `app/products`, `app/product`, `app/find-nearest-store`, `app/admin`.
- **Inner pages** use `<ak-top> <ak-header> <ak-strip> <ak-footer>` from `/lp/chrome.js` (shadow DOM).
- **Backend address used by the frontend:**
  - `assistant.js` and `chrome.js` have `API` hardcoded.
  - Next pages use `process.env.NEXT_PUBLIC_API_URL`, defaulting to the OLD URL `https://alkisaanfoods-production-34db.up.railway.app`.
  - **These must be switched to the new Railway URL (section 9).**

### Working copies (in the backup zip)
- `akp3/`: preview source of the HTML pages (relative paths). The live copy in `frontend/public/lp/` is made from it with this conversion:
  ```
  s=re.sub(r'''(["'`(])(png|img|grain|cert|stand-hd|stand|forest|video)/''',r'\1/lp/\2/',s)
  s=s.replace("fetch('stores.json')","fetch('/lp/stores.json')").replace('href="distribution.html"','href="/distribution"').replace('distribution.html','/distribution').replace('href="index.html','href="/')
  s=s.replace('<script src="assistant.js" data-stores="stores.json"','<script src="/lp/assistant.js" data-stores="/lp/stores.json"').replace('<script src="chrome.js">','<script src="/lp/chrome.js">')
  ```
- `gen/mkchrome.py`: rebuilds `chrome.js` from `akp3/index.html` (finds sections by markers: topbar, header, avail, wafab, footer). Run it after any header or footer change.
- `gen/marks.py`: adds `<sup class="tm">TM</sup>` and `<sup class="rg">®</sup>` to text only.
- `gen/kb.js`: assistant knowledge base.
- `gen/dietpage.py`: diet page generator.
- `tools/*.py`: Playwright test scripts (mobile, landscape, certificates, inner pages, end-to-end, profile, distribution).

### Backend (`backend/`, Express + MySQL)
- `server.js`: routes `/api/products, /api/orders, /api/stores, /api/auth, /api/email, /api/cart, /api/chatbot, /api/contact, /api/diet-plan, /api/profile, /api/ai, /api/visits, /api/health, /api/setup-status`.
- `config/db.js`: MySQL pool; SSL off when `DB_SSL=false`.
- `config/passport.js`: Google login is only turned on when `GOOGLE_CLIENT_ID` is set, so the server never crashes without it.
- **Login redirect:** the callback URL is `https://api.alkissanfoods.com/api/auth/google/callback`; `routes/authRoutes.js` redirects to `${FRONTEND_URL}/login?token=…`. The JWT carries name + picture.
- `routes/profile.js`: `customer_profiles` table; photo goes to Cloudinary `profiles`.
- `routes/diet.js` + `utils/dietPlan.js` + `utils/dietPdf.js`: automatic 7-day plan and PDF (pdfkit). Fonts and logo are in `assets/diet/`. Payment screenshot goes to Cloudinary `diet-payments`. PDF download: `POST /api/diet-plan/pdf` with fields `ref`, `phone`.
- **Line endings:** files are CRLF; edit with Python `newline=''`.

## 5. Features that are live on alkissanfoods.com

- **Intro screen:**
  - The PNG logo rises from below.
  - Ayat Al-Ma'idah 5:88 and Al-Jumu'ah 62:11 with Urdu/English translation, zooming in from 0.
  - The intro lifts by itself after about 7.5 s; tap pauses it, tap again continues.
  - Fits portrait, landscape and desktop.
- **Header and top bar:**
  - White header, navy "Al Kissan Foods™", navy Menu button with white text.
  - Top bar social order: FB, Instagram, YouTube, TikTok, Threads, Pinterest, Snapchat, Google location.
  - The menu has Login, or "My Account" when logged in.
- **Store strip:** 3–4 stores visible, smooth scroll, red "Find Nearest Store".
- **Visitor counter:** real all-time total ("X visitors so far").
- **Hero, grains, products, certificates:**
  - 10 certificate badges that flip instantly.
  - The back of each badge shows "AK Organics Food Pvt. Ltd®" and "Status: Active". Fortified Flour has no status.
- **Partner stores:** stores list, diet section, videos, about, footer, WhatsApp button.
- **Al Kissan Foods™ Assistant (chat):**
  - Answers in Urdu, English or Roman Urdu with a large built-in knowledge base.
  - Takes a full order inside the chat and sends it to WhatsApp.
  - Fills in details from the saved profile.
- **Diet plan:**
  - 7 goals: sugar, weight loss, weight gain, gluten, BP, cholesterol/heart, thyroid. Rs 2,000.
  - The customer uploads the payment screenshot in the form and gets an automatic 7-day plan.
  - PDF with logo, signature "Dr. Saira, AI Nutritionist", red "AI DIET PLAN" stamp and AI disclaimer.
  - "Download again" box (plan number + phone).
- **Wholesale page:**
  - Wholesale rates: 5 KG Rs 1,600; 2.5 KG Rs 850; Gluten Free Rs 950; Barley Rs 330.
  - Minimums: 5 / 10 / 5 / 10 bags; typing a smaller number jumps to the minimum.
  - Form is sent on WhatsApp.
- **Login and My Account:**
  - Login with Google and an email code.
  - My Account: photo, name, phone, city, address (saved in the database), used to fill in checkout and chat orders.
- **Google search title:** "Al Kissan Foods | Sehat, Shifa aur Ghiza Ek Saath – Sugar Free Multigrain Atta". Favicon is the Kissan logo.

## 6. How to deploy (method used so far)

There is no git push from the work machine. Use **GitHub web upload in the browser** (signed in as akorganicsfoodpvtltd-creator):
1. Open `https://github.com/akorganicsfoodpvtltd-creator/alkisaanfoods/upload/main/<folder>`.
2. Put the file into the "Choose your files" input.
3. Fill in the commit message, choose "Commit directly to main", and click "Commit changes".
4. **Wait about 8–10 s** before leaving the page; once a commit was lost by navigating away too early.
5. Check `api.github.com/repos/akorganicsfoodpvtltd-creator/alkisaanfoods/commits`.

Vercel then goes live by itself. For Railway, check the deployment; if it does not start, use the deploy call in section 3.

Before deploying frontend changes, run `npx next build` locally. Stub `next/font/google` in `app/layout.tsx` because there is no internet for fonts, then restore the file.

## 7. Railway plan and costs

- **Hobby plan: $5/month, which includes $5 of usage.** Paid by the owner's card on 17 Dec 2026.
- The workspace had been restricted ("free trial already used") until the plan was bought.
- Check usage at Railway → Usage.

## 8. Known items and warnings

- **Cloudinary:** the API secret appeared in the repo history; it should be regenerated in Cloudinary. After that, the new key goes only into Railway variables.
- **Apple and Facebook login** need company developer accounts (not done).
- **Gmail login** with name and picture has not been tested by a real user yet.
- **Ayah translations:** ask a scholar to check them.

## 9. What is left to do (continue from here)

1. **New backend is running (checked 17 Dec 23:30):** `/api/setup-status` returned `done:true, seeded {products:4, stores:92}, jwt from database`. If MySQL shows "offline" in Railway, redeploy the MySQL service (id `ef14a2a5-ddef-4cda-a2d6-4104e8b9ec04`) and then the backend.
2. **Cloudinary keys on the new Railway:** the owner pastes `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` into service `alkisaanfoods` → Variables, ideally after regenerating the secret. Without these, the diet screenshot upload and profile photo upload fail.
3. **Google login (new, in the Al Kissan Google account):**
   - In Google Cloud Console → APIs & Services → Credentials → Create OAuth client (Web).
   - Authorized redirect URI: `https://api.alkissanfoods.com/api/auth/google/callback`. Also add `https://alkisaanfoods-production.up.railway.app/api/auth/google/callback` if the custom domain is not ready yet; then the callbackURL in `backend/config/passport.js` must match.
   - The owner pastes `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` into the Railway Variables.
4. **Email (optional):** `EMAIL_HOST/EMAIL_PORT/EMAIL_USER/EMAIL_PASSWORD` or `RESEND_API_KEY`, needed for login codes and order emails. The owner pastes them.
5. **Point the website to the new backend:**
   - Either add custom domain `api.alkissanfoods.com` to the new Railway service (Settings → Networking → Custom Domain) and change its DNS CNAME at the domain provider to the value Railway shows;
   - and/or replace the old URL `alkisaanfoods-production-34db.up.railway.app` with `alkisaanfoods-production.up.railway.app` (or `api.alkissanfoods.com`) in:
     - `frontend/public/lp/assistant.js` and `chrome.js`;
     - also `akp3/` and `gen/mkchrome.py`, then rebuild;
     - the Next pages' `NEXT_PUBLIC_API_URL` defaults (diet-plan, login, ProfileCard, checkout, user/dashboard, stores, products);
     - and set `NEXT_PUBLIC_API_URL` in Vercel → Settings → Environment Variables.
   - Then run a full live test: order, chat order, diet plan with PDF, login, profile, stores, visitor counter.
6. **Gemini (optional):** the owner adds `GEMINI_API_KEY` from the Al Kissan Google account in Railway.
7. **Backups:** after the switch, take a database backup (.sql) and send it to the owner. Keep `docs/WEBSITE-BACKUP.md` up to date.
8. **Clean-up:** `backend/scripts/copyFromOld.js` is no longer used (fresh start) and can be deleted.

## 10. Owner's message history (short)

Over many sessions the owner asked for:
- the full homepage redesign, distribution page, store strip, certificates, intro with ayat, assistant, diet plan with automatic PDF, login and profile, TM/® marks, and the footer credit;
- on 17 Dec: move the backend to the Al Kissan Railway account, start fresh (no old data), pay for the plan himself (done: Hobby), keep a proper record of all tools;
- then hand everything over to the AK Organics Claude account, where the next Claude should sign in to the tools, make a browser group with GitHub, Vercel, Railway, Cloudinary and Google Cloud open, and continue the work.
