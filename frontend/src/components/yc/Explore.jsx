import { ArrowUpRight, Flame, Coins, Gift, Layers, Store } from "lucide-react";
import { BRANDS, CATEGORIES, calc, inr } from "@/data/brands";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { BrandMark } from "./Logo";

const top3 = [...BRANDS].map((b) => ({ b, s: calc(5000, b.gc, b.cb, b.stackable).saved })).sort((x, y) => y.s - x.s).slice(0, 3);

const Tile = ({ testId, icon: I, title, text, onClick, tint }) => (
  <button data-testid={testId} onClick={onClick}
    className="group relative flex flex-col rounded-2xl border border-[#E2DDD6] p-3 text-left sm:rounded-3xl sm:p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-20px_rgba(23,37,54,0.3)]"
    style={{ background: tint }}>
    <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#172536] sm:h-10 sm:w-10"><I className="h-4 w-4 sm:h-5 sm:w-5" /></span>
    <ArrowUpRight className="absolute right-3 top-3 h-4 w-4 sm:right-5 sm:top-5 text-[#64748B] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    <p className="mt-3 font-display text-sm font-bold text-[#172536] sm:mt-5 sm:text-lg">{title}</p>
    <p className="mt-1 text-[11px] text-[#475569] sm:text-sm">{text}</p>
  </button>
);

export default function Explore() {
  const { setCatalog } = useApp();
  const navigate = useNavigate();
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const count = (c) => BRANDS.filter((b) => b.category === c).length;

  return (
    <section data-testid="explore-section" className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="overline">How to save on</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">How to save on everyday shopping</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-[1.4fr_1fr_1fr] lg:grid-rows-2">
          <button data-testid="explore-biggest-savings" onClick={() => jump("offers")}
            className="col-span-2 flex flex-col justify-between rounded-3xl bg-[#172536] p-4 text-left sm:p-6 lg:col-span-1 lg:row-span-2">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#F7B282] text-[#172536]"><Flame className="h-5 w-5" /></span>
            <div className="my-6 space-y-2.5">
              {top3.map(({ b, s }, i) => (
                <div key={b.slug} className="flex items-center gap-3 rounded-2xl bg-white/5 px-3 py-2.5" style={{ marginLeft: i * 20 }}>
                  <span className="w-6 text-xs font-bold text-[#F7B282]">#{i + 1}</span>
                  <BrandMark brand={b} size="sm" />
                  <span className="flex-1 text-sm font-semibold text-white">{b.name}</span>
                  <span className="text-sm font-bold text-[#2E936A]">save {inr(s)}</span>
                </div>
              ))}
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-white">Biggest savings right now</p>
              <p className="mt-1 text-sm text-slate-300">Stores ranked by total saving on a ₹5,000 order.</p>
            </div>
          </button>
          <Tile testId="explore-earn-cashback" icon={Coins} title="Earn cashback" text="Shop via YuktiCart and track money back in your Wallet." onClick={() => jump("how-it-works")} tint="#FFFFFF" />
          <Tile testId="explore-gift-cards" icon={Gift} title="Discounted gift cards" text="Pay less than face value, instantly." onClick={() => navigate("/brands")} tint="#E8F5EF" />
          <Tile testId="explore-stack-save" icon={Layers} title="Stack & save double" text="Gift card plus cashback where the store allows." onClick={() => jump("offers")} tint="#FFF4EA" />
          <Tile testId="explore-all-brands" icon={Store} title="All brands A–Z" text={`Every store on YuktiCart, ${BRANDS.length} so far.`} onClick={() => setCatalog({ open: true, query: "" })} tint="#FFFFFF" />
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button key={c} data-testid={`explore-category-${c.toLowerCase()}`} onClick={() => setCatalog({ open: true, query: "", category: c })}
              className="flex items-center gap-2 rounded-full border border-[#E2DDD6] bg-white px-4 py-2 text-sm font-medium text-[#172536] transition-colors hover:border-[#172536]">
              {c}<span className="text-xs text-[#64748B]">{count(c)}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
