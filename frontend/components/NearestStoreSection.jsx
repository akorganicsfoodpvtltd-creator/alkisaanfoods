"use client";
import { useEffect, useMemo, useState } from "react";
import { FaMapMarkerAlt, FaPhoneAlt, FaDirections, FaCrosshairs, FaSearch, FaStore } from "react-icons/fa";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://alkisaanfoods-production-34db.up.railway.app";

// Distance in km between two points (haversine)
function km(a, b) {
  const R = 6371, toR = (d) => (d * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
// "Rainbow Cash & Carry | Rawalpindi" → "Rainbow Cash & Carry"
const shortName = (s) => clean(s).split(/\s[|–-]\s|,\s/)[0];
const isValid = (s) =>
  Number.isFinite(s.lat) && Number.isFinite(s.lng) && s.lat > 23 && s.lat < 38 && s.lng > 60 && s.lng < 78;

export default function NearestStoreSection() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("All");
  const [q, setQ] = useState("");
  const [me, setMe] = useState(null);
  const [locMsg, setLocMsg] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/api/stores`)
      .then((r) => r.json())
      .then((data) => {
        const list = (Array.isArray(data) ? data : data.stores || [])
          .map((s) => ({
            id: s.id,
            name: clean(s.store_name),
            branch: clean(s.branch_name),
            city: clean(s.city),
            address: clean(s.address),
            phone: clean(s.phone),
            logo: s.store_image,
            lat: Number(s.latitude),
            lng: Number(s.longitude),
          }))
          .filter((s) => s.name);
        setStores(list);
      })
      .catch(() => setStores([]))
      .finally(() => setLoading(false));
  }, []);

  const cities = useMemo(() => {
    const count = {};
    stores.forEach((s) => (count[s.city] = (count[s.city] || 0) + 1));
    return Object.entries(count).sort((a, b) => b[1] - a[1]);
  }, [stores]);

  const logos = useMemo(() => {
    const seen = new Set();
    return stores.filter((s) => s.logo && !seen.has(shortName(s.name).toLowerCase()) && seen.add(shortName(s.name).toLowerCase()));
  }, [stores]);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    let list = stores.filter(
      (s) =>
        (city === "All" || s.city === city) &&
        (!t || `${s.name} ${s.branch} ${s.city} ${s.address}`.toLowerCase().includes(t))
    );
    if (me) {
      list = list
        .map((s) => ({ ...s, dist: isValid(s) ? km(me, s) : null }))
        .sort((a, b) => (a.dist ?? 1e9) - (b.dist ?? 1e9));
    }
    return list;
  }, [stores, city, q, me]);

  useEffect(() => {
    if (results.length && (!selected || !results.find((r) => r.id === selected.id))) setSelected(results[0]);
  }, [results]); // eslint-disable-line react-hooks/exhaustive-deps

  const locate = () => {
    if (!navigator.geolocation) return setLocMsg("Your browser cannot share location. Choose your city instead.");
    setLocMsg("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setMe({ lat: p.coords.latitude, lng: p.coords.longitude });
        setCity("All");
        setQ("");
        setLocMsg("Showing the stores closest to you.");
      },
      () => setLocMsg("Location permission was not given. Choose your city instead."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const mapSrc = selected && isValid(selected)
    ? `https://maps.google.com/maps?q=${selected.lat},${selected.lng}&z=15&output=embed`
    : `https://maps.google.com/maps?q=Al+Kissan+Foods+Lahore&z=6&output=embed`;

  return (
    <section id="find-store" className="bg-[#14205a] py-14 text-white md:py-20">
      <div className="mx-auto max-w-7xl px-5">
        {/* heading */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-lg text-[#F5C518]" style={{ fontFamily: "'Noto Nastaliq Urdu', serif", lineHeight: 2 }}>
              اپنے قریب ترین اسٹور تلاش کریں
            </p>
            <h2 className="text-3xl font-extrabold md:text-5xl">Find your nearest store</h2>
            <p className="mt-2 text-white/80">
              Al Kissan flours are on the shelves of {stores.length || "90+"} stores in {cities.length || "20+"} cities across Pakistan.
            </p>
          </div>
          <button
            onClick={locate}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#F5C518] px-7 py-3 text-lg font-bold text-[#14205a] shadow-xl transition hover:bg-[#ffd633]"
          >
            <FaCrosshairs /> Use my location
          </button>
        </div>
        {locMsg && <p className="mt-3 text-sm text-[#F5C518]" aria-live="polite">{locMsg}</p>}

        {/* store logo marquee */}
        {logos.length > 0 && (
          <div className="relative mt-8 overflow-hidden rounded-2xl bg-white/5 py-4" aria-label="Stores that sell Al Kissan">
            <div className="ak-marquee flex w-max gap-4">
              {[...logos, ...logos].map((s, i) => (
                <button
                  key={`${s.id}-${i}`}
                  onClick={() => { setCity("All"); setQ(shortName(s.name)); }}
                  className="flex min-h-[44px] items-center gap-3 rounded-full bg-white px-3 py-2 pr-5 text-sm font-semibold text-[#14205a]"
                  title={`Show ${shortName(s.name)} branches`}
                >
                  <img src={s.logo} alt="" loading="lazy" className="h-9 w-9 rounded-full object-cover" />
                  {shortName(s.name)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* city chips */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Choose city">
          {[["All", stores.length], ...cities].map(([c, n]) => (
            <button
              key={c}
              role="tab"
              aria-selected={city === c}
              onClick={() => { setCity(c); setMe(null); setLocMsg(""); }}
              className={`min-h-[44px] shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                city === c ? "border-[#F5C518] bg-[#F5C518] text-[#14205a]" : "border-white/30 text-white hover:bg-white/10"
              }`}
            >
              {c} <span className="opacity-70">({n})</span>
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          {/* list */}
          <div className="flex min-h-0 flex-col rounded-3xl bg-white p-4 text-[#1c2340]">
            <label className="flex items-center gap-2 rounded-full border border-gray-300 px-4">
              <FaSearch className="text-gray-400" aria-hidden="true" />
              <span className="sr-only">Search store, area or city</span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search store, area or city"
                className="min-h-[48px] w-full bg-transparent text-base outline-none"
              />
            </label>
            <p className="mt-3 px-1 text-sm text-gray-500">
              {loading ? "Loading stores…" : `${results.length} store${results.length === 1 ? "" : "s"}`}
            </p>
            <ul className="mt-2 max-h-[460px] space-y-2 overflow-y-auto pr-1">
              {results.map((s) => (
                <li key={s.id}>
                  <button
                    onClick={() => setSelected(s)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${
                      selected?.id === s.id ? "border-[#14205a] bg-[#eef1ff]" : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {s.logo ? (
                      <img src={s.logo} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100"><FaStore /></span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{shortName(s.name)}</span>
                      <span className="block text-sm text-gray-600">
                        {s.branch && s.branch !== "Main" ? `${s.branch}, ` : ""}{s.city}
                      </span>
                      <span className="block truncate text-xs text-gray-500">{s.address}</span>
                    </span>
                    {s.dist != null && (
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[#F5C518] px-2 py-1 text-xs font-bold text-[#14205a]">
                        {s.dist < 1 ? `${Math.round(s.dist * 1000)} m` : `${s.dist.toFixed(1)} km`}
                      </span>
                    )}
                  </button>
                </li>
              ))}
              {!loading && results.length === 0 && (
                <li className="p-6 text-center text-gray-500">No store found. Try another city or name.</li>
              )}
            </ul>
          </div>

          {/* map + details */}
          <div className="flex flex-col overflow-hidden rounded-3xl bg-white text-[#1c2340]">
            <iframe
              title={selected ? `Map of ${selected.name}` : "Map"}
              src={mapSrc}
              className="h-[320px] w-full border-0 md:h-[400px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            {selected && (
              <div className="flex flex-wrap items-center gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-extrabold">{shortName(selected.name)}</h3>
                  <p className="text-sm text-gray-600">
                    <FaMapMarkerAlt className="mr-1 inline" aria-hidden="true" />
                    {selected.address}
                  </p>
                  {selected.phone && <p className="mt-1 text-sm text-gray-600">{selected.phone}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {isValid(selected) && (
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#14205a] px-5 py-2 font-semibold text-white"
                    >
                      <FaDirections /> Directions
                    </a>
                  )}
                  {/^[\d\s()+-]{7,}$/.test(selected.phone) && (
                    <a
                      href={`tel:${selected.phone.replace(/[^\d+]/g, "")}`}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-[#14205a] px-5 py-2 font-semibold text-[#14205a]"
                    >
                      <FaPhoneAlt /> Call
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .ak-marquee{animation:ak-scroll 60s linear infinite}
        .ak-marquee:hover{animation-play-state:paused}
        @keyframes ak-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @media (prefers-reduced-motion:reduce){.ak-marquee{animation:none}}
      `}</style>
    </section>
  );
}
