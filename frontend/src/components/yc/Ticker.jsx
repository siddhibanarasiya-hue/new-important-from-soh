import { tickerColumns } from "@/data/brands";
import { BrandMark } from "./Logo";
import { GiftCardArt } from "./GiftCardArt";

const GcCell = ({ brand }) => (
  <div className="h-[148px]">
    <GiftCardArt brand={brand} className="h-28" />
    <div className="mt-2 flex items-center justify-between px-1 text-sm">
      <span className="truncate font-semibold text-[#172536]">{brand.name}</span>
      <span className="font-bold text-[#2E936A]">{brand.gc}% off</span>
    </div>
  </div>
);

const CbCell = ({ brand }) => (
  <div className="flex h-16 items-center gap-2.5 rounded-2xl border border-[#E2DDD6] bg-white px-3">
    <BrandMark brand={brand} size="sm" />
    <div className="min-w-0 leading-tight">
      <p className="truncate text-sm font-semibold text-[#172536]">{brand.name}</p>
      <p className="text-xs font-semibold text-[#2E936A]">+{brand.cb}% cashback</p>
    </div>
  </div>
);

const Column = ({ col }) => (
  <div data-testid={`ticker-col-${col.key}`} className="relative mr-4 flex w-52 shrink-0 flex-col gap-4">
    <GcCell brand={col.top} />
    {col.paired && <span className="absolute left-1/2 top-[148px] h-4 w-0.5 -translate-x-1/2 bg-[#2E936A]" />}
    <CbCell brand={col.bottom} />
  </div>
);

export default function Ticker() {
  const cols = tickerColumns();
  return (
    <div data-testid="brand-ticker" className="flex gap-4">
      <div className="hidden w-32 shrink-0 flex-col gap-4 sm:flex">
        <p className="flex h-[148px] items-center text-xs font-bold uppercase tracking-wider text-[#172536]">Discounted<br />gift cards</p>
        <p className="flex h-16 items-center text-xs font-bold uppercase tracking-wider text-[#2E936A]">Cashback<br />stores</p>
      </div>
      <div className="yc-ticker relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
        <div className="yc-ticker-track">
          {[...cols, ...cols].map((c, i) => <Column key={`${c.key}-${i}`} col={c} />)}
        </div>
      </div>
    </div>
  );
}
