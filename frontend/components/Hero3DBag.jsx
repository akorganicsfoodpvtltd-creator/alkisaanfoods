"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring, useMotionValue, AnimatePresence } from "framer-motion";
import { FaMapMarkerAlt, FaWhatsapp, FaTruck } from "react-icons/fa";

// One entry per flour. Bag images live in /public/bags (front + back cut-outs).
const BAGS = [
  {
    id: "mg25",
    name: "Multigrain Flour",
    ur: "ملٹی گرین آٹا",
    size: "2.5 KG",
    note: "9 natural grains · helps control sugar",
    front: "/bags/mg25-front.webp",
    back: "/bags/mg25-back.webp",
    glow: "#F5B800",
    bg: "linear-gradient(160deg,#FFF6D6 0%,#FBE3A0 55%,#F4C84B 100%)",
  },
  {
    id: "gf",
    name: "Gluten Free Flour",
    ur: "گلوٹین فری آٹا",
    size: "2 KG",
    note: "Wheat-free · 8 natural grains",
    front: "/bags/gf-front.webp",
    back: "/bags/gf-back.webp",
    glow: "#3DBE29",
    bg: "linear-gradient(160deg,#ECFBE4 0%,#C6EFB2 55%,#7ED65A 100%)",
  },
  {
    id: "barley",
    name: "Barley Flour",
    ur: "جو کا آٹا",
    size: "1 KG",
    note: "High fibre · good for heart & digestion",
    front: "/bags/barley-front.webp",
    back: "/bags/barley-back.webp",
    glow: "#2B3A9C",
    bg: "linear-gradient(160deg,#E9ECFF 0%,#C5CCF5 55%,#8C98E6 100%)",
  },
  {
    id: "mg5",
    name: "Multigrain Flour",
    ur: "ملٹی گرین آٹا",
    size: "5 KG",
    note: "Family pack · 9 natural grains",
    front: "/bags/mg5-front.webp",
    back: "/bags/mg5-back.webp",
    glow: "#F59E0B",
    bg: "linear-gradient(160deg,#FFF3DC 0%,#FBD9A0 55%,#F2B35A 100%)",
  },
  {
    id: "corn",
    name: "Corn Flour",
    ur: "مکئی کا آٹا",
    size: "2 KG",
    note: "Coming soon",
    soon: true,
    front: "/bags/corn-front.webp",
    back: "/bags/corn-back.webp",
    glow: "#9BD12C",
    bg: "linear-gradient(160deg,#EEF9DD 0%,#D7EFA6 55%,#A9D94F 100%)",
  },
  {
    id: "chakki",
    name: "Chakki Atta",
    ur: "چکی آٹا",
    size: "5 KG",
    note: "Coming soon",
    soon: true,
    front: "/bags/chakki-front.webp",
    back: "/bags/chakki-back.webp",
    glow: "#E2662B",
    bg: "linear-gradient(160deg,#FFEDE0 0%,#F8C9A5 55%,#E9925C 100%)",
  },
];

const GRAINS = ["گندم", "مکئی", "مورنگا", "قنواہ", "السی", "جوار", "باجرا", "جو", "کالے چنے"];

export default function Hero3DBag() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const dragMV = useMotionValue(0);
  const swayMV = useMotionValue(0);
  const dragStart = useRef(null);
  const bag = BAGS[active];

  // Scroll through the hero = the bag turns round (front → back → front).
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const spin = useTransform(scrollYProgress, [0, 1], [0, 360]);
  const rotateY = useSpring(spin, { stiffness: 80, damping: 20 });
  const lift = useTransform(scrollYProgress, [0, 1], [0, -60]);

  // Gentle idle sway so the bag feels alive before the visitor scrolls.
  useEffect(() => {
    let raf, t0 = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const tick = (t) => { swayMV.set(Math.sin((t - t0) / 1400) * 12); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [swayMV]);
  const turn = useTransform([rotateY, swayMV, dragMV], ([a, b, c]) => a + b + c);

  // Auto-cycle flours every 6s.
  useEffect(() => {
    const id = setInterval(() => setActive((a) => (a + 1) % BAGS.length), 6000);
    return () => clearInterval(id);
  }, []);

  const onDown = (e) => { dragStart.current = { x: e.clientX, base: dragMV.get() }; };
  const onMove = (e) => { if (dragStart.current) dragMV.set(dragStart.current.base + (e.clientX - dragStart.current.x) * 0.6); };
  const onUp = () => { dragStart.current = null; };

  return (
    <section
      ref={ref}
      className="relative overflow-hidden"
      style={{ background: bag.bg, transition: "background 0.8s ease" }}
    >
      {/* floating grain names */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {GRAINS.map((g, i) => (
          <motion.span
            key={g}
            className="absolute select-none text-[#5b4a12]/10"
            style={{
              left: `${(i * 11 + 5) % 95}%`,
              top: `${(i * 23 + 8) % 85}%`,
              fontFamily: "'Noto Nastaliq Urdu', serif",
              fontSize: `${22 + (i % 3) * 10}px`,
            }}
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 5 + (i % 4), repeat: Infinity, ease: "easeInOut" }}
          >
            {g}
          </motion.span>
        ))}
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-14 pt-10 md:grid-cols-2 md:gap-12 md:pb-24 md:pt-16">
        {/* text */}
        <div className="order-2 text-center md:order-1 md:text-left">
          <p className="mb-2 text-lg text-[#3b3311]" style={{ fontFamily: "'Noto Nastaliq Urdu', serif", lineHeight: 2 }}>
            قدرتی اجزاء، صحت مند زندگی
          </p>
          <h1 className="text-4xl font-extrabold leading-[1.05] text-[#1b2a6b] md:text-6xl">
            Live Natural.<br />Eat Natural.<br />Stay Healthy.
          </h1>
          <AnimatePresence mode="wait">
            <motion.p
              key={bag.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-4 text-lg text-[#2c2a1c]"
            >
              <strong>Al Kissan {bag.name}</strong> · {bag.size} — {bag.note}
              {bag.soon && <span className="ml-2 inline-block rounded-full bg-[#E2662B] px-3 py-0.5 text-sm font-bold text-white">Coming Soon</span>}
            </motion.p>
          </AnimatePresence>

          <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
            <Link
              href="#find-store"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1b2a6b] px-6 py-3 font-semibold text-white shadow-lg transition hover:bg-[#13205a]"
            >
              <FaMapMarkerAlt /> Find Nearest Store
            </Link>
            <Link
              href="#products"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-[#1b2a6b] shadow-lg transition hover:bg-[#fff8e0]"
            >
              Order Online · Free Delivery
            </Link>
            <a
              href="https://wa.me/923004809083"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 font-semibold text-white shadow-lg"
              aria-label="Order on WhatsApp"
            >
              <FaWhatsapp size={20} />
            </a>
          </div>

          {/* flour switcher */}
          <div className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0" role="tablist" aria-label="Choose flour">
            {BAGS.map((b, i) => (
              <button
                key={b.id}
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={`min-h-[44px] shrink-0 rounded-full border-2 px-4 py-2 text-sm font-semibold transition ${
                  i === active ? "border-[#1b2a6b] bg-[#1b2a6b] text-white" : "border-[#1b2a6b]/30 bg-white/70 text-[#1b2a6b]"
                }`}
              >
                {b.name} {b.size}{b.soon ? " · Soon" : ""}
              </button>
            ))}
          </div>
        </div>

        {/* 3D bag */}
        <div className="order-1 flex justify-center md:order-2">
          <div
            className="relative h-[360px] w-[280px] cursor-grab touch-pan-y select-none active:cursor-grabbing md:h-[520px] md:w-[400px]"
            style={{ perspective: "1400px" }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={onUp}
            title="Drag to turn the bag"
          >
            {/* floor shadow */}
            <div
              className="absolute bottom-[-18px] left-1/2 h-8 w-3/4 -translate-x-1/2 rounded-[50%] blur-xl"
              style={{ background: "rgba(0,0,0,0.25)" }}
            />
            {/* glow */}
            <div
              className="absolute inset-8 rounded-full blur-3xl opacity-60"
              style={{ background: bag.glow, transition: "background 0.8s" }}
            />
            <AnimatePresence mode="wait">
              <motion.div
                key={bag.id}
                initial={{ opacity: 0, scale: 0.8, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85, y: -30 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0"
                style={{ y: lift }}
              >
                <motion.div
                  className="relative h-full w-full"
                  style={{
                    transformStyle: "preserve-3d",
                    rotateY: turn,
                  }}
                >
                  {/* front */}
                  <img
                    src={bag.front}
                    alt={`Al Kissan ${bag.name} ${bag.size} bag, front`}
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-contain drop-shadow-2xl"
                    style={{ backfaceVisibility: "hidden" }}
                  />
                  {/* back */}
                  <img
                    src={bag.back}
                    alt={`Al Kissan ${bag.name} ${bag.size} bag, back with nutrition facts`}
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-contain drop-shadow-2xl"
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                  />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
      <div className="bg-[#1b2a6b] py-3 text-center text-sm font-semibold text-white md:text-base">
        <FaTruck className="mr-2 inline" aria-hidden="true" />Free Delivery all over Pakistan · Cash on Delivery · 14-day money-back guarantee
      </div>
    </section>
  );
}
