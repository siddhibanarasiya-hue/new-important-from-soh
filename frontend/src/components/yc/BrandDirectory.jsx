import { Link } from "react-router-dom";
import { ArrowRight, Layers, Crown, Shirt, Cpu, ShoppingBasket, Plane } from "lucide-react";
import { calc } from "@/data/brands";
import { GiftCardArt } from "./GiftCardArt";

export const combinedPct = (b) => Math.round(calc(1000, b.gc, b.cb, b.stackable).saved) / 10;
export const bestSingle = (b) => Math.max(b.gc, b.cb);
export const savingScore = (b) => (b.stackable ? combinedPct(b) : bestSingle(b));

export const LIFESTYLE = [
  { key: "style", name: "Style & Beauty", cats: ["Fashion", "Clothing", "Beauty"], I: Shirt },
  { key: "essentials", name: "Everyday Essentials", cats: ["Groceries", "Healthcare"], I: ShoppingBasket },
  { key: "tech", name: "Tech & Money", cats: ["Electronics", "Finance"], I: Cpu },
  { key: "more", name: "Shopping, Food & Travel", cats: ["Other"], I: Plane },
];

const Badge = ({ gold, I, children, testId }) => (
  <span data-testid={testId} className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${gold ? "bg-[#E8C96A] text-[#14213D]" : "bg-[#E8F5EF] text-[#1F6F4F]"}`}><I className="h-3 w-3" />{children}</span>
);

export const DirectoryCard = ({ b, best, prefix = "directory" }) => (
  <Link to={`/brands/${b.slug}`} data-testid={`${prefix}-card-${b.slug}`}
    className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2DDD6] bg-white transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#14213D]/30 hover:shadow-[0_20px_40px_-24px_rgba(20,33,61,0.5)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D]">
    <div className="overflow-hidden"><div className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"><GiftCardArt brand={b} className="rounded-none" /></div></div>
    <div className="flex flex-1 flex-col p-4">
      <div className="flex min-h-[22px] flex-wrap gap-1.5">
        {b.stackable && <Badge I={Layers} testId={`${prefix}-stack-${b.slug}`}>Stack &amp; Save</Badge>}
        {best && <Badge gold I={Crown} testId={`${prefix}-best-${b.slug}`}>Best Saving Path</Badge>}
      </div>
      <p className="mt-2 truncate font-display text-lg font-bold text-[#172536]">{b.name}</p>
      <p className="text-xs text-[#64748B]">{b.category}</p>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg bg-[#FAF6F1] px-2.5 py-2"><dt className="text-[#64748B]">Gift card</dt><dd data-testid={`${prefix}-gc-${b.slug}`} className="font-display text-base font-bold text-[#172536]">{b.gc}% off</dd></div>
        <div className="rounded-lg bg-[#FAF6F1] px-2.5 py-2"><dt className="text-[#64748B]">Cashback</dt><dd data-testid={`${prefix}-cb-${b.slug}`} className="font-display text-base font-bold text-[#2E936A]">{b.cb}%</dd></div>
      </dl>
      <p data-testid={`${prefix}-combined-${b.slug}`} className="mt-2.5 text-xs text-[#475569]">
        {b.stackable ? <>Combined saving <b className="text-[#172536]">~{combinedPct(b)}%</b> when stacked</> : <>One offer at a time: gift card <i>or</i> cashback</>}
      </p>
      <span className="mt-auto flex items-center justify-between pt-4 text-sm font-semibold text-[#172536]">Explore Offers<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
    </div>
  </Link>
);

export const MiniBrand = ({ b, metric, prefix }) => (
  <Link to={`/brands/${b.slug}`} data-testid={`${prefix}-${b.slug}`}
    className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3 transition-colors hover:border-[#E8C96A]/60 hover:bg-white/[0.08]">
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-xs font-bold text-white" style={{ background: b.color }}>{b.initials}</span>
    <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-white">{b.name}</span><span className="block truncate text-xs text-slate-300">{metric}</span></span>
    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#E8C96A]" />
  </Link>
);

export const DiscoveryBlock = ({ title, I, sub, children, testId }) => (
  <section data-testid={testId} className="rounded-2xl bg-[#14213D] p-5 sm:p-6">
    <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white sm:text-xl"><I className="h-5 w-5 text-[#E8C96A]" />{title}</h2>
    <p className="font-sub mt-1 text-sm text-slate-300">{sub}</p>
    <div className="mt-4 grid gap-2.5">{children}</div>
  </section>
);
