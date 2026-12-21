import { tickerColumns } from "@/data/brands";
import { BrandMark } from "./Logo";

const Cell = ({ brand, kind }) => (
  <div className="flex h-14 items-center gap-2.5 rounded-2xl border border-[#E2DDD6] bg-white px-3">
    <BrandMark brand={brand} size="sm" />
    <div className="min-w-0 leading-tight">
      <p className="truncate text-sm font-semibold text-[#172536]">{brand.name}</p>
      {kind === "gc"
        ? <p className="text-xs text-[#64748B]">Gift card · <b className="text-[#172536]">{brand.gc}% off</b></p>
        : <p className="text-xs text-[#64748B]">Cashback · <b className="text-[#2E936A]">+{brand.cb}%</b></p>}
    </div>
  </div>
);

const Column = ({ col }) => (
  <div data-testid={`ticker-col-${col.key}`} className="relative mr-3 flex w-52 shrink-0 flex-col gap-3">
    <Cell brand={col.top} kind="gc" />
    {col.paired && <span className="absolute left-1/2 top-14 h-3 w-0.5 -translate-x-1/2 bg-[#2E936A]" />}
    <Cell brand={col.bottom} kind="cb" />
  </div>
);

export default function Ticker() {
  const cols = tickerColumns();
  return (
    <div data-testid="brand-ticker" className="flex gap-4">
      <div className="hidden w-28 shrink-0 flex-col gap-3 sm:flex">
        <p className="flex h-14 items-center text-xs font-bold uppercase tracking-wider text-[#172536]">Gift Cards</p>
        <p className="flex h-14 items-center text-xs font-bold uppercase tracking-wider text-[#2E936A]">Cashback Stores</p>
      </div>
      <div className="yc-ticker relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
        <div className="yc-ticker-track">
          {[...cols, ...cols].map((c, i) => <Column key={`${c.key}-${i}`} col={c} />)}
        </div>
      </div>
    </div>
  );
}
