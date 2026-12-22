import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Sparkles, CreditCard, Crown, Landmark, UtensilsCrossed, Shirt } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { useCatalog } from "@/context/CatalogContext";
import { mediaSrc } from "@/lib/media";

export const THEMES = { mint: { bg: "#EEF6F1", accent: "#2E936A" }, peach: { bg: "#FBF1E8", accent: "#F7B282" }, mist: { bg: "#F1F3F6", accent: "#172536" } };
const ICONS = { emergent: Sparkles, sbi: CreditCard, timesprime: Crown, zet: Landmark, swiggy: UtensilsCrossed, myntra: Shirt };

const FALLBACK = [
  { key: "emergent", partner: "Emergent", value: "100%", unit: "cashback", line: "On Emergent, when you go via YuktiCart", tag: "Partner offer", theme: "mint", button_label: "Grab Deal", button_link: "/brands/emergent" },
  { key: "sbi", partner: "SBI Cashback Card", value: "₹1,200", unit: "cashback", line: "When you get and use an SBI Cashback Card", tag: "Card offer", theme: "peach" },
  { key: "timesprime", partner: "TimesPrime", value: "₹400", unit: "cashback", line: "On a TimesPrime membership", tag: "Membership", theme: "mist", button_label: "Grab Deal", button_link: "/brands/timesprime" },
  { key: "zet", partner: "Zet FD-based Credit Card", value: "Flat ₹2,500", unit: "cashback", line: "On FD funding above ₹50,000", tag: "Card offer", theme: "mint" },
  { key: "swiggy", partner: "Swiggy", unit: "saved", tag: "Stackable", theme: "peach", button_label: "Grab Deal", button_link: "/brands/swiggy", brand_slug: "swiggy" },
  { key: "myntra", partner: "Myntra", unit: "saved", tag: "Stackable", theme: "mist", button_label: "Grab Deal", button_link: "/brands/myntra", brand_slug: "myntra" },
];

export const resolveOffer = (o, brand) => {
  if (!brand || (o.value && o.line)) return o;
  const auto = brand.stackable ? { value: `${brand.gc + brand.cb}%`, line: `${brand.gc}% off + ${brand.cb}% cashback, stacked` }
    : { value: `${Math.max(brand.gc, brand.cb)}%`, line: `${brand.gc}% off or ${brand.cb}% cashback, one at a time` };
  return { ...o, value: o.value || auto.value, line: o.line || auto.line };
};

const SmartLink = ({ to, children, ...p }) => (to.startsWith("http") ? <a href={to} target="_blank" rel="noreferrer" {...p}>{children}</a> : <Link to={to} {...p}>{children}</Link>);

export const OfferCard = ({ o }) => {
  const t = THEMES[o.theme] || THEMES.mint;
  const I = ICONS[o.key] || Sparkles;
  return (
    <div data-testid={`spotlight-offer-${o.key}`} className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-[#E2DDD6] bg-white">
      <div data-testid={`spotlight-panel-${o.key}`} className="keep-light relative h-36 overflow-hidden p-3 sm:aspect-[16/9] sm:h-auto sm:p-6" style={{ background: t.bg }}>
        {o.image_url ? (
          <>
            <img data-testid={`spotlight-bg-${o.key}`} src={mediaSrc(o.image_url)} alt="" className="absolute inset-0 h-full w-full object-cover" />
            {!o.image_only && <span className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${t.bg} 0%, ${t.bg}E6 45%, ${t.bg}33 100%)` }} />}
          </>
        ) : (
          <>
            <span className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/70" />
            <span className="absolute -bottom-16 left-1/3 h-32 w-32 rounded-full border-[14px] border-white/60" />
          </>
        )}
        <span className="absolute bottom-0 left-0 top-0 w-1.5" style={{ background: t.accent }} />
        {!(o.image_only && o.image_url) && <>
        <div className="relative flex items-center justify-between">
          <span data-testid={`brand-logo-slot-${o.key}`} className="grid h-9 w-9 place-items-center overflow-hidden rounded-full border-2 border-white bg-white text-[#172536] shadow-sm sm:h-14 sm:w-14">
            {o.logo_url ? <img data-testid={`brand-logo-img-${o.key}`} src={mediaSrc(o.logo_url)} alt={`${o.partner} logo`} className="h-full w-full object-cover" /> : <I className="h-4 w-4 sm:h-6 sm:w-6" />}
          </span>
          {o.tag && <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-[#172536] sm:px-3 sm:py-1 sm:text-xs">{o.tag}</span>}
        </div>
        <div className="relative mt-4 sm:mt-5">
          <p className="font-display text-2xl font-extrabold leading-none tracking-tight text-[#172536] sm:text-5xl">{o.value}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#2E936A] sm:text-sm">{o.unit}</p>
        </div>
        </>}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-6">
        <p className="font-display text-sm font-bold text-[#172536] sm:text-xl">{o.partner}</p>
        <p className="font-sub mt-1 text-[11px] text-[#475569] sm:text-sm">{o.line}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3 sm:pt-5">
          {o.button_link ? <SmartLink to={o.button_link} data-testid={`spotlight-view-${o.key}`} className="text-xs font-semibold text-[#172536] hover:underline sm:text-sm">View offer →</SmartLink>
            : <span className="text-[10px] text-[#64748B] sm:text-xs">Terms shared at launch</span>}
          {o.button_link && o.button_label ? (
            <SmartLink to={o.button_link} data-testid={`spotlight-grab-deal-${o.key}`}
              className="rounded-full bg-[#172536] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#22364d] sm:px-4 sm:py-2 sm:text-sm">{o.button_label}</SmartLink>
          ) : <span className="rounded-full bg-[#F7B282]/40 px-2 py-1 text-[10px] font-semibold text-[#172536] sm:px-3 sm:py-1.5 sm:text-xs">Going live soon</span>}
        </div>
      </div>
    </div>
  );
};

export default function SpotlightCarousel() {
  const { brandBySlug, spotlight, section } = useCatalog();
  const s = section("spotlight", { overline: "Brand Spotlight", title: "Top deals right now", subtitle: "Partner offers and the biggest stacked savings, in one place." });
  const offers = (spotlight?.length ? spotlight : FALLBACK).map((o) => resolveOffer(o, o.brand_slug && brandBySlug(o.brand_slug)));
  const [emb, setEmb] = useState(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!emb || paused) return;
    const t = setInterval(() => emb.scrollNext(), 5000);
    return () => clearInterval(t);
  }, [emb, paused]);

  const arrow = "absolute top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 sm:h-12 sm:w-12 place-items-center rounded-full border border-[#E2DDD6] bg-white text-[#172536] shadow-[0_10px_30px_-10px_rgba(23,37,54,0.35)] transition-colors hover:bg-[#172536] hover:text-white";
  return (
    <section id="spotlight" data-testid="brand-spotlight-section" className="scroll-mt-24 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="overline">{s.overline}</p>
        <h2 data-testid="spotlight-title" className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">{s.title}</h2>
        <p className="mt-3 max-w-2xl text-base text-[#475569]">{s.subtitle}</p>
        <div className="relative mt-10 sm:px-14" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <button data-testid="spotlight-prev" onClick={() => emb?.scrollPrev()} className={`${arrow} -left-3 sm:left-0`} aria-label="Previous offer"><ChevronLeft className="h-5 w-5" /></button>
          <Carousel setApi={setEmb} opts={{ loop: true, align: "start", duration: 30 }}>
            <CarouselContent className="-ml-3 sm:-ml-6">
              {offers.map((o) => <CarouselItem key={o.key} className="basis-1/2 pl-3 sm:pl-6 lg:basis-1/3"><OfferCard o={o} /></CarouselItem>)}
            </CarouselContent>
          </Carousel>
          <button data-testid="spotlight-next" onClick={() => emb?.scrollNext()} className={`${arrow} -right-3 sm:right-0`} aria-label="Next offer"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>
    </section>
  );
}
