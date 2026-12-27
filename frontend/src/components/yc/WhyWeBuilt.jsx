import { IMG } from "@/data/images";
import { useCatalog } from "@/context/CatalogContext";
import { mediaSrc } from "@/lib/media";
const POINTS = [
  { t: "No ten tabs", d: "Gift card price, cashback and final cost on one screen." },
  { t: "No expired codes", d: "Gift cards are value you already hold, not a code that may fail." },
  { t: "No guesswork", d: "You see the effective price before you spend a rupee." },
];

export default function WhyWeBuilt() {
  const b = useCatalog().banner("why-we-built");
  return (
    <section id="why-we-built" data-testid="why-we-built-section" className="scroll-mt-24 py-14 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="overline">{b.overline || "Why we built YuktiCart"}</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">{b.title || "Every rupee has a story behind it."}</h2>
          <div className="font-sub mt-6 space-y-4 text-base leading-relaxed text-[#475569] sm:text-lg">
            <p>A school bag, the weekly groceries, a gift for your mother, a phone you saved months for. Most of what we buy is ordinary, everyday shopping for the people we love, paid for with money we worked hard to earn.</p>
            <p>Yet saving on it often means juggling ten tabs, copying codes that turn out to be expired, and guessing whether cashback will ever show up. Most people give up and simply pay full price.</p>
            <p className="font-semibold text-[#172536]">{b.subtitle || "YuktiCart puts the smart way in one place: a discounted gift card, cashback on top, and your real price shown clearly before you pay."}</p>
          </div>
        </div>
        <div className="space-y-3 self-center sm:space-y-4">
          <img data-testid="why-we-built-image" src={b.image_url ? mediaSrc(b.image_url) : IMG.family2} alt="A family shopping together at a market" loading="lazy"
            className="h-48 w-full rounded-3xl object-cover object-[center_15%] sm:h-64 sm:rounded-[2rem]" />
        <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:grid-cols-1">
          {POINTS.map((p, i) => (
            <div key={p.t} data-testid={`why-point-${i}`} className="flex flex-col gap-2 rounded-2xl border border-[#E2DDD6] bg-white p-3 sm:rounded-3xl sm:p-5 lg:flex-row lg:gap-4">
              <span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: i === 1 ? "#F7B282" : "#2E936A" }} />
              <div>
                <p className="font-display text-sm font-bold text-[#172536] sm:text-lg">{p.t}</p>
                <p className="font-sub mt-1 text-xs sm:text-sm text-[#475569]">{p.d}</p>
              </div>
            </div>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
