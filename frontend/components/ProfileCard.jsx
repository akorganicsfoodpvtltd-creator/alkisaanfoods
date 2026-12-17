"use client";

import { useEffect, useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "https://alkisaanfoods-production-34db.up.railway.app";

// Customer profile: Google picture + name come in from the Gmail login;
// the customer can change picture, name, phone, city and address and save them for next orders.
export default function ProfileCard({ user, onLogout }) {
  const [p, setP] = useState({ name: user?.name || "", phone: "", city: "", address: "", photo: user?.picture || "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ t: "", ok: true });
  const file = useRef(null);
  const token = () => localStorage.getItem("authToken") || "";

  const remember = (v) => {
    try { localStorage.setItem("ak-profile", JSON.stringify({ n: v.name, ph: v.phone, c: v.city, a: v.address })); } catch {}
  };

  useEffect(() => {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem("ak-profile") || "{}") || {}; } catch {}
    fetch(`${API}/api/profile`, { headers: { Authorization: `Bearer ${token()}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const v = {
          name: d?.name || saved.n || user?.name || "",
          phone: d?.phone || saved.ph || "",
          city: d?.city || saved.c || "",
          address: d?.address || saved.a || "",
          photo: d?.photo || user?.picture || "",
        };
        setP(v);
        remember(v);
      })
      .catch(() => setP((o) => ({ ...o, name: o.name || saved.n || "", phone: saved.ph || "", city: saved.c || "", address: saved.a || "" })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg({ t: "", ok: true });
    remember(p);
    try {
      const r = await fetch(`${API}/api/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ name: p.name, phone: p.phone, city: p.city, address: p.address }),
      });
      if (!r.ok) throw new Error();
      setMsg({ t: "Saved. Your details will fill in automatically on your next order.", ok: true });
    } catch {
      setMsg({ t: "Saved on this phone. We could not reach the server, please try again later.", ok: false });
    }
    setBusy(false);
  };

  const pickPhoto = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) return setMsg({ t: "Please choose a photo smaller than 4 MB.", ok: false });
    setBusy(true);
    setMsg({ t: "Uploading photo…", ok: true });
    try {
      const fd = new FormData();
      fd.append("photo", f);
      const r = await fetch(`${API}/api/profile/photo`, { method: "POST", headers: { Authorization: `Bearer ${token()}` }, body: fd });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.photo) throw new Error(d.message);
      setP((o) => ({ ...o, photo: d.photo }));
      setMsg({ t: "Photo updated.", ok: true });
    } catch (err) {
      setMsg({ t: err.message || "Could not upload the photo.", ok: false });
    }
    setBusy(false);
  };

  const input = "mt-1 min-h-[48px] w-full rounded-xl border border-gray-300 px-4 text-base outline-none focus:border-[#1b2a6b] focus:ring-2 focus:ring-[#1b2a6b]/20";
  const initial = (p.name || user?.email || "?").trim().charAt(0).toUpperCase();

  return (
    <section className="mb-8 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-gray-100">
      <div className="flex flex-wrap items-center gap-4 bg-gradient-to-r from-[#14205a] to-[#24408f] p-6 text-white">
        <div className="relative">
          {p.photo ? (
            <img src={p.photo} alt="Profile" referrerPolicy="no-referrer" className="h-20 w-20 rounded-full border-4 border-white/80 object-cover" />
          ) : (
            <div className="grid h-20 w-20 place-items-center rounded-full border-4 border-white/80 bg-[#F5C518] text-3xl font-extrabold text-[#1b2a6b]">{initial}</div>
          )}
          <button type="button" onClick={() => file.current?.click()} disabled={busy} className="absolute -bottom-1 -right-1 rounded-full bg-white px-2 py-1 text-xs font-bold text-[#1b2a6b] shadow">
            Edit
          </button>
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={pickPhoto} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-white/70">My Al Kissan Account</p>
          <h1 className="break-words text-2xl font-extrabold leading-tight">{p.name || "Welcome"}</h1>
          <p className="break-all text-sm text-white/80">{user?.email}</p>
        </div>
        {onLogout && (
          <button type="button" onClick={onLogout} className="rounded-full border border-white/50 px-4 py-2 text-sm font-semibold">Log out</button>
        )}
      </div>
      <form onSubmit={save} className="grid gap-4 p-6 sm:grid-cols-2">
        <label className="text-sm font-semibold text-[#1c2340]">Full name<input className={input} value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} autoComplete="name" /></label>
        <label className="text-sm font-semibold text-[#1c2340]">Phone / WhatsApp<input className={input} value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="03XX-XXXXXXX" /></label>
        <label className="text-sm font-semibold text-[#1c2340]">City<input className={input} value={p.city} onChange={(e) => setP({ ...p, city: e.target.value })} autoComplete="address-level2" /></label>
        <label className="text-sm font-semibold text-[#1c2340] sm:col-span-2">Full address<textarea rows={2} className={`${input} py-3`} value={p.address} onChange={(e) => setP({ ...p, address: e.target.value })} autoComplete="street-address" /></label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button disabled={busy} className="min-h-[48px] rounded-full bg-[#1b2a6b] px-8 font-bold text-white disabled:opacity-60">{busy ? "Saving…" : "Save My Details"}</button>
          {msg.t && <span role="status" className={`text-sm ${msg.ok ? "text-[#14532d]" : "text-[#9b1c1c]"}`}>{msg.t}</span>}
        </div>
      </form>
    </section>
  );
}
