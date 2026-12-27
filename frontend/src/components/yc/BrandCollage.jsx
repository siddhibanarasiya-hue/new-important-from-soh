import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useCatalog } from "@/context/CatalogContext";
import { mediaSrc } from "@/lib/media";

// x/y = card centre in % of the stage, w = width in %, r = rotation, z = layer, bg/edge = card surface.
const CARDS = [
  { slug: "bigbasket", x: 36, y: 22, w: 25, r: -7, z: 10, bg: "#F8F5EC", float: 1 },
  { slug: "croma", x: 65, y: 19, w: 25, r: 6, z: 12, bg: "#0B1428", edge: "rgba(255,255,255,0.12)" },
  { slug: "flipkart", x: 19, y: 48, w: 26, r: -9, z: 20, bg: "#2874F0", edge: "rgba(255,255,255,0.18)", float: 2 },
  { slug: "myntra", x: 81, y: 45, w: 26, r: 8, z: 20, bg: "#FFFFFF", float: 3 },
  { slug: "amazon", x: 50, y: 49, w: 38, r: -2, z: 30, bg: "#FFFFFF", logo: "/brand-logos/amazon-wordmark.svg", wide: true },
  { slug: "swiggy", x: 34, y: 78, w: 25, r: 6, z: 24, bg: "#FC8019", edge: "rgba(255,255,255,0.2)", float: 1 },
  { slug: "nykaa", x: 59, y: 81, w: 24, r: -5, z: 22, bg: "#F8F5EC" },
  { slug: "emergent", x: 80, y: 72, w: 22, r: 9, z: 18, bg: "#0B1428", edge: "rgba(255,255,255,0.12)", logo: "/brand-logos/emergent.png", float: 2 },
];
const FLOAT = { 1: "6.5s", 2: "7.5s", 3: "8.5s" };

const Card = ({ c, b, i, still }) => {
  const src = c.logo || b.art || b.logo;
  return (
    <motion.div className="absolute" style={{ left: `${c.x}%`, top: `${c.y}%`, width: `${c.w}%`, zIndex: c.z, x: "-50%", y: "-50%", rotate: c.r }}
      initial={still ? false : { opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.25 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}>
      <div className={c.float && !still ? "yc-collage-float" : ""} style={c.float ? { animationDuration: FLOAT[c.float], animationDelay: `${i * -1.1}s` } : undefined}>
        <Link to={`/brands/${b.slug}`} data-testid={`hero-collage-card-${b.slug}`} aria-label={`${b.name}: ${b.gc}% off gift card${b.cb ? `, up to ${b.cb}% cashback` : ""}`}
          className="group relative grid aspect-[4/3] place-items-center rounded-2xl border shadow-[0_18px_36px_-16px_rgba(0,0,0,0.55),0_2px_6px_rgba(0,0,0,0.18)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_26px_44px_-18px_rgba(0,0,0,0.6),0_2px_8px_rgba(0,0,0,0.2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4A982]"
          style={{ background: c.bg, borderColor: c.edge || "rgba(20,33,61,0.08)" }}>
          {src
            ? <img src={mediaSrc(src)} alt={b.name} draggable="false" className={`${c.wide ? "h-[34%] w-[70%]" : "h-[46%] w-[46%] rounded-xl"} object-contain`} />
            : <span className="font-display text-xl font-extrabold text-white">{b.initials}</span>}
          <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-1 rounded-b-2xl bg-[#0B1428]/85 py-1 text-center text-[11px] font-semibold text-white opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
            {b.gc}% off{b.stackable ? ` + ${b.cb}%` : ""}
          </span>
        </Link>
      </div>
    </motion.div>
  );
};

export default function BrandCollage() {
  const still = useReducedMotion();
  const { brands } = useCatalog();
  const bySlug = Object.fromEntries((brands || []).map((b) => [b.slug, b]));
  const cards = CARDS.filter((c) => bySlug[c.slug]);
  if (!cards.length) return null;
  return (
    <div data-testid="brands-hero-collage" className="relative isolate mx-auto aspect-[10/9] w-full max-w-[560px]">
      <div aria-hidden="true" className="absolute inset-[8%] -z-10 rounded-full" style={{ background: "radial-gradient(closest-side, rgba(244,169,130,0.14), rgba(212,175,55,0.06) 55%, transparent)" }} />
      <svg aria-hidden="true" viewBox="0 0 100 90" preserveAspectRatio="none" className="absolute inset-0 -z-10 h-full w-full">
        <path d="M 2 70 C 22 88, 34 30, 56 36 S 86 14, 98 20" fill="none" stroke="#D4AF37" strokeOpacity="0.7" strokeWidth="1.25" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        <path d="M 4 78 C 24 94, 38 38, 58 43 S 88 22, 98 28" fill="none" stroke="#D4AF37" strokeOpacity="0.25" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      </svg>
      {cards.map((c, i) => <Card key={c.slug} c={c} b={bySlug[c.slug]} i={i} still={still} />)}
    </div>
  );
}
