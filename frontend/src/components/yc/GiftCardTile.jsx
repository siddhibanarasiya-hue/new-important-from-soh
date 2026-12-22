import { StackPill } from "./Logo";
import { GiftCardArt } from "./GiftCardArt";
import { inr } from "@/data/brands";
import { useApp } from "@/context/AppContext";

export default function GiftCardTile({ brand, prefix = "giftcard" }) {
  const { openBuy } = useApp();
  return (
    <div data-testid={`${prefix}-card-${brand.slug}`}
      className="flex flex-col rounded-2xl border border-[#E2DDD6] bg-white p-3 sm:rounded-3xl sm:p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(23,37,54,0.25)]">
      <GiftCardArt brand={brand} className="rounded-xl sm:rounded-2xl" />
      <div className="mt-3 flex items-center justify-between gap-2 sm:mt-4">
        <h3 className="truncate font-display text-sm sm:text-lg font-bold text-[#172536]">{brand.name}</h3>
        <span className="hidden rounded-full bg-[#FAF6F1] px-2.5 py-1 text-xs font-medium text-[#64748B] sm:inline">{brand.category}</span>
      </div>
      <p className="mt-0.5 text-[11px] text-[#64748B] sm:text-sm">From {inr(brand.denoms[0])} · {brand.denoms.length} values</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 sm:mt-4 sm:gap-2">
        <span className="font-display text-lg sm:text-2xl font-extrabold text-[#172536]">{brand.gc}% <span className="text-sm font-semibold text-[#64748B]">off</span></span>
        <StackPill stackable={brand.stackable} />
      </div>
      <button data-testid={`${prefix}-buy-${brand.slug}`} onClick={() => openBuy(brand)}
        className="mt-3 rounded-full bg-[#172536] py-2 text-xs font-semibold sm:mt-5 sm:py-2.5 sm:text-sm text-white transition-colors hover:bg-[#22364d]">Buy Gift Card</button>
    </div>
  );
}
