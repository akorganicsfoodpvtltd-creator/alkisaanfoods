"use client";

import { useEffect, useState } from "react";
import { FaGoogle, FaEnvelope, FaUserCircle } from "react-icons/fa";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://alkisaanfoods-production.up.railway.app";

function readToken(t) {
  try {
    const p = JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (p.exp && p.exp * 1000 < Date.now()) return null;
    return p;
  } catch {
    return null;
  }
}

export default function LoginPage() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState("start");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ t: "", ok: false });

  const goAccount = (p) => {
    window.location.href = p && p.role === "admin" ? "/admin/dashboard" : "/user/dashboard";
  };

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = q.get("token");
    if (t && readToken(t)) {
      localStorage.setItem("authToken", t);
      window.history.replaceState(null, "", "/login");
      goAccount(readToken(t));
      return;
    }
    if (q.get("error") === "google_not_ready") setMsg({ t: "Google login is being set up. Please try the email code, or order on WhatsApp 0300-4809083.", ok: false });
    else if (q.get("error")) setMsg({ t: "Login did not finish. Please try again.", ok: false });
    const saved = localStorage.getItem("authToken");
    const p = saved && readToken(saved);
    if (p) setUser(p);
    else if (saved) localStorage.removeItem("authToken");
  }, []);

  const google = () => {
    window.location.href = `${API_URL}/api/auth/google`;
  };

  const sendCode = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg({ t: "Please enter a correct email address.", ok: false });
    setBusy(true);
    setMsg({ t: "", ok: false });
    try {
      const r = await fetch(`${API_URL}/api/auth/send-code`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ email }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.success === false) throw new Error(d.message || "Could not send the code.");
      setStep("code");
      setMsg({ t: `We sent a 6-digit code to ${email}. Check your inbox (and spam).`, ok: true });
    } catch (err) {
      setMsg({ t: err.message || "Could not send the code. Please try again.", ok: false });
    }
    setBusy(false);
  };

  const verify = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg({ t: "", ok: false });
    try {
      const r = await fetch(`${API_URL}/api/auth/verify-code`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ email, code: code.trim() }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.token) throw new Error(d.message || "Wrong or expired code.");
      localStorage.setItem("authToken", d.token);
      goAccount(readToken(d.token));
    } catch (err) {
      setMsg({ t: err.message || "Wrong or expired code.", ok: false });
    }
    setBusy(false);
  };

  const logout = async () => {
    try { await fetch(`${API_URL}/api/auth/logout`, { method: "POST", credentials: "include" }); } catch {}
    localStorage.removeItem("authToken");
    setUser(null);
  };

  const card = "mx-auto w-full max-w-md rounded-3xl bg-white p-7 shadow-xl md:p-9";
  const btn = "flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full px-6 text-base font-bold";
  const input = "mt-1 min-h-[50px] w-full rounded-xl border border-gray-300 px-4 text-base outline-none focus:border-[#1b2a6b] focus:ring-2 focus:ring-[#1b2a6b]/20";

  return (
    <main className="min-h-[75vh] bg-gradient-to-br from-[#14205a] via-[#1b2a6b] to-[#24408f] px-5 py-14">
      <div className={card}>
        <img src="/lp/img/logo-intro.png" alt="Al Kissan Foods" className="mx-auto h-20 w-auto" />
        {user ? (
          <>
            <h1 className="mt-4 text-center text-2xl font-extrabold text-[#1c2340]">Assalam-o-Alaikum, {user.name || user.email}</h1>
            <p className="mt-1 text-center text-gray-600">You are logged in with {user.email}.</p>
            <button onClick={() => goAccount(user)} className={`${btn} mt-6 bg-[#1b2a6b] text-white`}>
              <FaUserCircle /> My Account & Orders
            </button>
            <button onClick={logout} className={`${btn} mt-3 border border-gray-300 text-[#1c2340]`}>Log out</button>
          </>
        ) : (
          <>
            <h1 className="mt-4 text-center text-2xl font-extrabold text-[#1c2340]">Login / Create Account</h1>
            <p className="mt-1 text-center text-gray-600">Save your details, see your orders and order faster with Al Kissan.</p>

            <button onClick={google} className={`${btn} mt-6 border border-gray-300 bg-white text-[#1c2340] shadow-sm hover:bg-gray-50`}>
              <FaGoogle className="text-[#EA4335]" /> Continue with Google (Gmail)
            </button>

            <div className="my-5 flex items-center gap-3 text-sm text-gray-400">
              <span className="h-px flex-1 bg-gray-200" /> or with email <span className="h-px flex-1 bg-gray-200" />
            </div>

            {step === "start" ? (
              <form onSubmit={sendCode}>
                <label className="text-sm font-semibold text-[#1c2340]">
                  Email address
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={input} autoComplete="email" />
                </label>
                <button disabled={busy} className={`${btn} mt-4 bg-[#1b2a6b] text-white disabled:opacity-60`}>
                  <FaEnvelope /> {busy ? "Sending…" : "Send Login Code"}
                </button>
              </form>
            ) : (
              <form onSubmit={verify}>
                <label className="text-sm font-semibold text-[#1c2340]">
                  6-digit code
                  <input inputMode="numeric" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" className={`${input} text-center text-xl tracking-[.4em]`} autoComplete="one-time-code" />
                </label>
                <button disabled={busy} className={`${btn} mt-4 bg-[#1b2a6b] text-white disabled:opacity-60`}>{busy ? "Checking…" : "Login"}</button>
                <button type="button" onClick={() => { setStep("start"); setCode(""); setMsg({ t: "", ok: false }); }} className="mt-3 w-full text-sm font-semibold text-[#1b2a6b]">← Use another email</button>
              </form>
            )}
          </>
        )}
        {msg.t && <p role="status" className={`mt-4 rounded-xl p-3 text-sm ${msg.ok ? "bg-[#e9f9ee] text-[#14532d]" : "bg-[#fde8e8] text-[#9b1c1c]"}`}>{msg.t}</p>}
        <p className="mt-6 text-center text-xs text-gray-500">By continuing you agree to share your name and email with Al Kissan Foods™ for orders and updates.</p>
      </div>
    </main>
  );
}
