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
   - Heading "Pure Grains. Soft Rotis. Real Health." + hook line about the 9-grain sugar-free atta.
   - Product display: the stand photos (`stand/*.webp`) change one by one with a soft fade. The pack turns slowly in 3D (about ±11°); on a laptop it also tilts toward the mouse. Name in big white capitals (e.g. MULTIGRAIN ATTA) with a gold weight pill.
   - Size buttons (Multigrain 5 KG, 2.5 KG, Gluten Free 2 KG, Barley 1 KG, Corn 2 KG Soon, Chakki 5 KG Soon), the price, **Order Now · Free Delivery** (WhatsApp) and red **Find Nearest Store**.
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

| Product | Wholesale rate |
|---|---|
| Multigrain (Sugar Free Atta) 5 KG | Rs 1,600 |
| Multigrain (Sugar Free Atta) 2.5 KG | Rs 850 |
| Gluten Free (without wheat and barley) 2 KG | Rs 950 |
| Barley 1 KG | Rs 330 |

- **Agreement terms**
  1. Minimum order: **10 bags of each product**.
  2. Delivery by **NCS Cargo**; booking cost paid by the company.
  3. Payment immediately after the booking slip is shared, to **Meezan Bank, AK Organics Food Pvt. Ltd, IBAN PK21MEZN0002920108975414**.
  4. Company is responsible **only** for bags torn in transit and expired bags.
  5. Distributor responsibilities, territory, 1-year term with 30 days notice, signatures.
- **Form**: name, CNIC, business, NTN, address, city, area, phone, email, type, shops, quantities (min 10 each), agree box. The total is calculated live. "Send Form On WhatsApp" sends everything to 0300-4809083. There is also a Call button and "Print / Save As PDF".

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
| `stand/` | Product photos on the wooden stand (hero + product cards). Edges cleaned so no white outline |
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
| 11 Dec 2026 | Lighter shade behind certificate logos; location strip: heading + button on one line, "Allow location" line below; YouTube card fallback; smaller Urdu line on mobile |

## 9. Safety notes

- Only the company number 0300-4809083 is shown on the site. The doctor's personal number, WhatsApp and email are never shown.
- Never paste passwords or API keys in chat or in these files.
- The Cloudinary secret that was in the repo earlier should be regenerated in Cloudinary settings (if not done yet).
