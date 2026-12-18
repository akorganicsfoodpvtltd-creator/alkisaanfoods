"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FaWhatsapp, FaCopy, FaCheck, FaLeaf, FaUserMd, FaClipboardList, FaUniversity } from "react-icons/fa";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://alkisaanfoods-production.up.railway.app";
const FEE = 2000;
const BANK = {
  bank: "Meezan Bank",
  title: "AK Organics Food Pvt. Ltd",
  iban: "PK21MEZN0002920108975414",
};
const WHATSAPP = "923004809083";
const DOCTOR = { name: "Dr. Saira", title: "Al Kissan AI Nutritionist", degree: "AI-made plan, ready right after payment", photo: "/dietician.png" };

const VIDEOS = [
  { id: "Fc-TfW6UlLc", title: "Al Kissan Multigrain Flour" },
  { id: "2t-Zy4bw8Xw", title: "Al Kissan Gluten Free Flour" },
];

const GOALS = [
  { v: "sugar", en: "Sugar / Diabetes", ur: "شوگر کنٹرول" },
  { v: "lose", en: "Weight loss", ur: "وزن کم کرنا" },
  { v: "gain", en: "Weight gain", ur: "وزن بڑھانا" },
  { v: "gluten", en: "Gluten allergy", ur: "گلوٹن الرجی" },
  { v: "bp", en: "Blood pressure", ur: "بلڈ پریشر" },
  { v: "chol", en: "Cholesterol & heart", ur: "کولیسٹرول / دل" },
  { v: "thyroid", en: "Thyroid", ur: "تھائیرائیڈ" },
];
const CONDITIONS = ["Diabetes / Sugar", "Blood pressure", "Cholesterol", "Thyroid", "Gluten / wheat allergy", "Pregnancy / feeding"];
const ACTIVITY = [
  { v: 1.2, en: "Little or no exercise" },
  { v: 1.375, en: "Light (1–3 days a week)" },
  { v: 1.55, en: "Moderate (3–5 days a week)" },
  { v: 1.725, en: "Very active (6–7 days)" },
];

function bmiCategory(b) {
  if (b < 18.5) return { en: "Underweight", ur: "کم وزن", color: "#2563eb" };
  if (b < 23) return { en: "Healthy", ur: "صحت مند", color: "#15803d" };
  if (b < 27.5) return { en: "Overweight", ur: "زیادہ وزن", color: "#b45309" };
  return { en: "Obese", ur: "موٹاپا", color: "#b91c1c" };
}

export default function DietPlanPage() {
  const [f, setF] = useState({
    name: "", phone: "", email: "", age: "", gender: "female",
    ft: "", inch: "", weight: "", activity: 1.2, goal: "lose", conditions: [], notes: "",
  });
  useEffect(() => {
    const g = new URLSearchParams(window.location.search).get("goal");
    if (g) { const first = g.split(",")[0]; if (GOALS.some((x) => x.v === first)) setF((o) => ({ ...o, goal: first, conditions: first === "gluten" ? [...o.conditions, "Gluten / wheat allergy"] : o.conditions })); }
  }, []);
  const [step, setStep] = useState(1);
  const [txn, setTxn] = useState("");
  const [payer, setPayer] = useState("");
  const [proof, setProof] = useState(null);
  const [ref, setRef] = useState("");
  const [planReady, setPlanReady] = useState(false);
  const [waMsg, setWaMsg] = useState("");
  const [look, setLook] = useState({ ref: "", phone: "" });
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (c) => setF({ ...f, conditions: f.conditions.includes(c) ? f.conditions.filter((x) => x !== c) : [...f.conditions, c] });

  const stats = useMemo(() => {
    const h = (Number(f.ft) * 12 + Number(f.inch || 0)) * 2.54;
    const w = Number(f.weight), a = Number(f.age);
    if (!h || !w || !a) return null;
    const bmi = w / (h / 100) ** 2;
    const bmr = 10 * w + 6.25 * h - 5 * a + (f.gender === "male" ? 5 : -161);
    let kcal = bmr * Number(f.activity);
    if (["lose", "sugar", "chol"].includes(f.goal)) kcal -= 400;
    if (f.goal === "gain") kcal += 300;
    const gluten = f.goal === "gluten" || f.conditions.includes("Gluten / wheat allergy");
    const flour = gluten
      ? "Al Kissan Gluten Free Flour"
      : f.goal === "sugar" || f.conditions.includes("Diabetes / Sugar")
      ? "Al Kissan Multigrain Flour + Barley Flour"
      : "Al Kissan Multigrain Flour";
    return { h: Math.round(h), bmi, cat: bmiCategory(bmi), kcal: Math.round(kcal / 50) * 50, flour };
  }, [f]);

  const step1Ok = f.name.trim() && f.phone.trim() && /\S+@\S+\.\S+/.test(f.email) && stats;

  const summary = () =>
    [
      `Diet plan request – Rs ${FEE} paid`,
      `Name: ${f.name}`,
      `WhatsApp: ${f.phone}`,
      `Email: ${f.email}`,
      `Age: ${f.age} · Gender: ${f.gender}`,
      `Height: ${f.ft} ft ${f.inch || 0} in (${stats?.h} cm) · Weight: ${f.weight} kg`,
      `BMI: ${stats?.bmi.toFixed(1)} (${stats?.cat.en}) · Approx. ${stats?.kcal} kcal/day`,
      `Activity: ${ACTIVITY.find((x) => String(x.v) === String(f.activity))?.en}`,
      `Goal: ${GOALS.find((g) => g.v === f.goal)?.en}`,
      `Health: ${f.conditions.join(", ") || "None"}`,
      `Notes: ${f.notes || "-"}`,
      `Payment: ${BANK.bank} · Txn ID ${txn} · Paid by ${payer}`,
    ].join("\n");

  const pickProof = (e) => {
    setErr("");
    const file = e.target.files?.[0] || null;
    if (file && file.size > 6 * 1024 * 1024) { setProof(null); e.target.value = ""; return setErr("The screenshot is larger than 6 MB. Please attach a smaller photo."); }
    setProof(file);
  };

  const submit = async () => {
    setErr("");
    if (!txn.trim() || !payer.trim()) return setErr("Please enter the transaction ID and the name on the paying account.");
    if (!proof) return setErr("Please attach your payment screenshot (photo or PDF).");
    setSending(true);
    let refNo = "", link = "", ready = false;
    try {
      const fd = new FormData();
      fd.append("proof", proof);
      fd.append("name", f.name);
      fd.append("phone", f.phone);
      fd.append("email", f.email);
      fd.append("goal", GOALS.find((g) => g.v === f.goal)?.en || f.goal);
      fd.append("txn", txn);
      fd.append("payer", payer);
      fd.append("details", summary());
      fd.append("age", f.age);
      fd.append("gender", f.gender);
      fd.append("heightCm", String(stats?.h || ""));
      fd.append("weight", f.weight);
      fd.append("activity", String(f.activity));
      fd.append("goalKey", f.goal);
      fd.append("conditions", JSON.stringify(f.conditions));
      fd.append("notes", f.notes || "");
      const r = await fetch(`${API_URL}/api/diet-plan`, { method: "POST", body: fd });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.success) { refNo = d.ref; link = d.proof_url; ready = !!d.pdf; setRef(d.ref); setPlanReady(ready); }
    } catch {
      /* WhatsApp below still carries the request */
    }
    try {
      await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: f.name, email: f.email, subject: "Diet Plan Request (Rs 2,000)", message: summary() }),
      });
    } catch {
      /* WhatsApp below still carries the request */
    }
    const msg = (refNo ? `*DIET PLAN ${refNo}*\n` : "") + summary() + (link ? `\nPayment screenshot: ${link}` : "\n(Payment screenshot: attaching here in WhatsApp)");
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    setWaMsg(url);
    if (!ready) window.open(url, "_blank", "noopener");
    try { if (window.fbq) window.fbq("track", "Lead", { value: FEE, currency: "PKR" }); if (window.gtag) window.gtag("event", "generate_lead", { value: FEE, currency: "PKR" }); } catch {}
    setSending(false);
    setSent(true);
    setStep(3);
  };

  const copyIban = async () => {
    try { await navigator.clipboard.writeText(BANK.iban); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };

  const input = "mt-1 min-h-[48px] w-full rounded-xl border border-gray-300 bg-white px-4 text-base outline-none focus:border-[#1b2a6b] focus:ring-2 focus:ring-[#1b2a6b]/20";
  const label = "block text-sm font-semibold text-[#1c2340]";

  return (
    <main className="bg-[#f7f8fc]">
      {/* hero */}
      <section className="bg-gradient-to-br from-[#14205a] via-[#1b2a6b] to-[#24408f] text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div>
            <p className="text-lg text-[#F5C518]" style={{ fontFamily: "'Noto Nastaliq Urdu', serif", lineHeight: 2 }}>
              اپنا ذاتی ڈائٹ پلان بنوائیں
            </p>
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">Make your own diet plan</h1>
            <p className="mt-4 max-w-xl text-lg text-white/85">
              Tell us your age, height, weight and goal. <strong>Dr. Saira</strong>, Al Kissan&apos;s AI Nutritionist, makes your personal
              7-day diet plan right after payment. Download it as a PDF and keep or share it.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                [FaClipboardList, "1. Fill your details"],
                [FaUniversity, `2. Pay Rs ${FEE.toLocaleString()}`],
                [FaUserMd, "3. Download your plan"],
              ].map(([Icon, t]) => (
                <li key={t} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 font-semibold">
                  <Icon className="text-[#F5C518]" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="self-center rounded-3xl bg-white/10 p-6 text-center">
            <p className="text-sm uppercase tracking-wide text-white/70">Personal diet plan fee</p>
            <p className="mt-1 text-5xl font-extrabold text-[#F5C518]">Rs {FEE.toLocaleString()}</p>
            <p className="mt-2 text-white/80">Made by our AI Nutritionist · PDF download right after payment</p>
          </div>
        </div>
      </section>

      {/* form */}
      <section className="mx-auto max-w-5xl px-5 py-12">
        <ol className="mb-8 flex gap-2 text-sm font-semibold" aria-label="Steps">
          {["Your details", "Payment", "Done"].map((s, i) => (
            <li
              key={s}
              className={`flex-1 rounded-full px-4 py-2 text-center ${step > i ? "bg-[#1b2a6b] text-white" : "bg-white text-gray-500"}`}
            >
              {s}
            </li>
          ))}
        </ol>

        {step === 1 && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <form className="rounded-3xl bg-white p-6 shadow-sm md:p-8" onSubmit={(e) => { e.preventDefault(); if (step1Ok) setStep(2); }}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={label}>Full name<input className={input} value={f.name} onChange={set("name")} required autoComplete="name" /></label>
                <label className={label}>WhatsApp number<input className={input} value={f.phone} onChange={set("phone")} required inputMode="tel" placeholder="03xx xxxxxxx" autoComplete="tel" /></label>
                <label className={`${label} sm:col-span-2`}>Email<input className={input} type="email" value={f.email} onChange={set("email")} required autoComplete="email" /></label>
                <label className={label}>Age (years)<input className={input} type="number" min="5" max="100" value={f.age} onChange={set("age")} required /></label>
                <fieldset>
                  <legend className={label}>Gender</legend>
                  <div className="mt-1 flex gap-2">
                    {[["female", "Female"], ["male", "Male"]].map(([v, t]) => (
                      <label key={v} className={`flex min-h-[48px] flex-1 cursor-pointer items-center justify-center rounded-xl border font-semibold ${f.gender === v ? "border-[#1b2a6b] bg-[#eef1ff] text-[#1b2a6b]" : "border-gray-300"}`}>
                        <input type="radio" name="gender" value={v} checked={f.gender === v} onChange={set("gender")} className="sr-only" />
                        {t}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="grid grid-cols-2 gap-2">
                  <label className={label}>Height (feet)<input className={input} type="number" min="3" max="7" value={f.ft} onChange={set("ft")} required /></label>
                  <label className={label}>Inches<input className={input} type="number" min="0" max="11" value={f.inch} onChange={set("inch")} /></label>
                </div>
                <label className={label}>Weight (kg)<input className={input} type="number" min="15" max="250" step="0.5" value={f.weight} onChange={set("weight")} required /></label>
                <label className={`${label} sm:col-span-2`}>Daily activity
                  <select className={input} value={f.activity} onChange={set("activity")}>
                    {ACTIVITY.map((a) => <option key={a.v} value={a.v}>{a.en}</option>)}
                  </select>
                </label>
              </div>

              <fieldset className="mt-6">
                <legend className={label}>Your goal</legend>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {GOALS.map((g) => (
                    <label key={g.v} className={`flex min-h-[64px] cursor-pointer flex-col items-center justify-center rounded-xl border px-2 text-center text-sm font-semibold ${f.goal === g.v ? "border-[#1b2a6b] bg-[#eef1ff] text-[#1b2a6b]" : "border-gray-300"}`}>
                      <input type="radio" name="goal" value={g.v} checked={f.goal === g.v} onChange={set("goal")} className="sr-only" />
                      {g.en}
                      <span className="text-xs font-normal" style={{ fontFamily: "'Noto Nastaliq Urdu', serif" }}>{g.ur}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-6">
                <legend className={label}>Health conditions (if any)</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CONDITIONS.map((c) => (
                    <label key={c} className={`min-h-[44px] cursor-pointer rounded-full border px-4 py-2 text-sm ${f.conditions.includes(c) ? "border-[#1b2a6b] bg-[#1b2a6b] text-white" : "border-gray-300"}`}>
                      <input type="checkbox" checked={f.conditions.includes(c)} onChange={() => toggle(c)} className="sr-only" />
                      {c}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className={`${label} mt-6`}>Anything else? (medicines, food you dislike, routine)
                <textarea className={`${input} min-h-[96px] py-3`} value={f.notes} onChange={set("notes")} maxLength={500} />
              </label>

              <button type="submit" disabled={!step1Ok} className="mt-6 min-h-[52px] w-full rounded-full bg-[#1b2a6b] text-lg font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-40">
                Continue to payment
              </button>
            </form>

            {/* dietitian + live result */}
            <aside className="flex h-fit flex-col gap-6 lg:sticky lg:top-28">
            <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
              <div className="relative">
                <img src={DOCTOR.photo} alt={`Illustration of ${DOCTOR.name}, ${DOCTOR.title}`} className="aspect-[4/3] w-full object-cover object-top" />
                <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] text-white">AI illustration</span>
              </div>
              <div className="p-6">
                <p className="text-sm font-semibold uppercase tracking-wide text-[#3DBE29]">Your plan is made by</p>
                <h2 className="text-2xl font-extrabold text-[#1c2340]">{DOCTOR.name}</h2>
                <p className="text-gray-600">{DOCTOR.title} · {DOCTOR.degree}</p>
                <p className="mt-3 text-sm text-gray-600">Personal 7-day plans for sugar, weight, BP, cholesterol, thyroid and gluten allergy, built around simple Pakistani meals and Al Kissan flours. Our team also reads the plans.</p>
                <a href={`https://wa.me/${WHATSAPP}`} className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#25D366] px-5 font-semibold text-white">
                  <FaWhatsapp /> 0300-4809083
                </a>
              </div>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
              <h2 className="text-xl font-extrabold text-[#1c2340]">Your quick health check</h2>
              {stats ? (
                <>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#f7f8fc] p-4">
                      <p className="text-sm text-gray-500">BMI</p>
                      <p className="text-3xl font-extrabold" style={{ color: stats.cat.color }}>{stats.bmi.toFixed(1)}</p>
                      <p className="text-sm font-semibold" style={{ color: stats.cat.color }}>{stats.cat.en} · {stats.cat.ur}</p>
                    </div>
                    <div className="rounded-2xl bg-[#f7f8fc] p-4">
                      <p className="text-sm text-gray-500">About</p>
                      <p className="text-3xl font-extrabold text-[#1b2a6b]">{stats.kcal.toLocaleString()}</p>
                      <p className="text-sm font-semibold text-[#1b2a6b]">calories / day</p>
                    </div>
                  </div>
                  <p className="mt-4 flex gap-2 rounded-2xl bg-[#fff8e0] p-4 text-sm text-[#5b4a12]">
                    <FaLeaf className="mt-0.5 shrink-0 text-[#3DBE29]" aria-hidden="true" />
                    <span>Suggested flour for you: <strong>{stats.flour}</strong></span>
                  </p>
                  <p className="mt-3 text-xs text-gray-500">
                    This is a general estimate (Asian BMI ranges). Your full 7-day plan is made by Dr. Saira, our AI Nutritionist, from your details.
                    Always follow your own doctor’s advice on medicines.
                  </p>
                </>
              ) : (
                <p className="mt-3 text-gray-500">Enter your age, height and weight to see your BMI and daily calorie estimate.</p>
              )}
            </div>
            </aside>
          </div>
        )}

        {step === 2 && !sent && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
              <h2 className="text-2xl font-extrabold text-[#1c2340]">Pay Rs {FEE.toLocaleString()}</h2>
              <p className="mt-1 text-gray-600">Send the fee by bank transfer, Raast, JazzCash or EasyPaisa to this account:</p>
              <div className="mt-5 rounded-2xl border-2 border-[#00794d]/30 bg-[#f2faf6] p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#00794d] text-xl font-extrabold text-white" aria-hidden="true">M</span>
                  <div>
                    <p className="text-lg font-extrabold text-[#00794d]">{BANK.bank}</p>
                    <p className="text-sm text-gray-600">Account title: <img src="/lp/img/ak-organics-128.webp" alt="AK Organics Food Pvt. Ltd logo" width="24" height="24" className="inline-block align-middle mr-1" /><strong>{BANK.title}</strong></p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-gray-500">IBAN</p>
                <div className="flex flex-wrap items-center gap-3">
                  <code className="break-all text-lg font-bold tracking-wide text-[#1c2340]">{BANK.iban}</code>
                  <button onClick={copyIban} className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#00794d] px-4 text-sm font-semibold text-[#00794d]">
                    {copied ? <><FaCheck /> Copied</> : <><FaCopy /> Copy</>}
                  </button>
                </div>
              </div>
              <p className="mt-4 text-sm text-gray-500">Keep the transaction ID or screenshot from your bank app.</p>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
              <h2 className="text-2xl font-extrabold text-[#1c2340]">Confirm your payment</h2>
              <label className={`${label} mt-5`}>Transaction ID / reference no.<input className={input} value={txn} onChange={(e) => setTxn(e.target.value)} /></label>
              <label className={`${label} mt-4`}>Name on the paying account<input className={input} value={payer} onChange={(e) => setPayer(e.target.value)} /></label>
              <label className={`${label} mt-4`}>
                Payment screenshot (photo or PDF)
                <span className={`mt-1 flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed px-4 ${proof ? "border-[#25D366] bg-[#effcf3]" : "border-gray-300 bg-white"}`}>
                  <span className="rounded-full bg-[#1b2a6b] px-4 py-2 text-sm font-bold text-white">{proof ? "Change" : "Attach"}</span>
                  <span className="truncate text-sm font-normal text-gray-600">{proof ? `✓ ${proof.name}` : "Tap to choose the screenshot from your phone"}</span>
                  <input type="file" accept="image/*,application/pdf" className="sr-only" onChange={pickProof} />
                </span>
              </label>
              {err && <p className="mt-3 text-sm font-semibold text-red-700">{err}</p>}
              <button onClick={submit} disabled={sending} className="mt-6 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-lg font-bold text-white disabled:opacity-50">
                {sending ? "Making your plan…" : "Submit & get my diet plan"}
              </button>
              <button onClick={() => setStep(1)} className="mt-3 min-h-[44px] w-full rounded-full text-sm font-semibold text-[#1b2a6b]">← Edit my details</button>
              <p className="mt-2 text-xs text-gray-500">Your screenshot is saved with your request. Your 7-day plan is made right away and you can download it as a PDF.</p>
            </div>
          </div>
        )}

        {sent && (
          <div className="mt-6 rounded-3xl bg-[#e9f9ee] p-6 text-center text-[#14532d]" role="status">
            <p className="text-xl font-extrabold">Thank you, {f.name.split(" ")[0]}!</p>
            {planReady ? (
              <>
                <p className="mt-1">Your personal 7-day diet plan is ready.</p>
                <p className="mt-2 text-lg font-extrabold">Plan number: {ref}</p>
                <form method="POST" action={`${API_URL}/api/diet-plan/pdf`} target="_blank" className="mt-4">
                  <input type="hidden" name="ref" value={ref} />
                  <input type="hidden" name="phone" value={f.phone} />
                  <button className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-[#1b2a6b] px-8 text-lg font-bold text-white shadow-lg">
                    ⬇ Download My Diet Plan (PDF)
                  </button>
                </form>
                <p className="mt-3 text-sm">Keep your plan number. You can download the plan again any time below with this number and your WhatsApp number.</p>
                {waMsg && (
                  <a href={waMsg} target="_blank" rel="noopener" className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#25D366] px-5 text-sm font-semibold text-[#14532d]">
                    <FaWhatsapp /> Questions? Message us on WhatsApp
                  </a>
                )}
              </>
            ) : (
              <p className="mt-1">
                {ref && <strong>Request number: {ref}. </strong>}
                We could not make the PDF right now. WhatsApp has opened with your details: press Send there and our team will send your plan. You can also message{" "}
                <a className="font-bold underline" href={waMsg || `https://wa.me/${WHATSAPP}`}>0300-4809083</a>.
              </p>
            )}
          </div>
        )}
      </section>

      {/* download again */}
      <section className="mx-auto max-w-5xl px-5 pb-12">
        <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-xl font-extrabold text-[#1c2340]">Already have a plan? Download it again</h2>
          <p className="mt-1 text-sm text-gray-600">Enter your plan number (like DP-1512-1234) and the WhatsApp number you gave in the form.</p>
          <form method="POST" action={`${API_URL}/api/diet-plan/pdf`} target="_blank" className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <input name="ref" required placeholder="Plan number" value={look.ref} onChange={(e) => setLook({ ...look, ref: e.target.value.toUpperCase() })} className={input} aria-label="Plan number" />
            <input name="phone" required inputMode="tel" placeholder="03xx xxxxxxx" value={look.phone} onChange={(e) => setLook({ ...look, phone: e.target.value })} className={input} aria-label="WhatsApp number" />
            <button className="mt-1 min-h-[48px] rounded-full bg-[#1b2a6b] px-6 font-bold text-white">Download PDF</button>
          </form>
        </div>
      </section>

      {/* videos */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-5">
          <h2 className="text-3xl font-extrabold text-[#1c2340]">Watch & learn</h2>
          <p className="mt-1 text-gray-600">Healthy eating with Al Kissan flours.</p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {VIDEOS.map((v) => (
              <div key={v.id} className="overflow-hidden rounded-3xl bg-black shadow">
                <iframe
                  className="aspect-video w-full"
                  src={`https://www.youtube.com/embed/${v.id}`}
                  title={v.title}
                  loading="lazy"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ))}
          </div>
          <p className="mt-8 text-center">
            <Link href="/#products" className="inline-flex min-h-[48px] items-center rounded-full bg-[#1b2a6b] px-7 font-semibold text-white">
              Shop Al Kissan flours
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
