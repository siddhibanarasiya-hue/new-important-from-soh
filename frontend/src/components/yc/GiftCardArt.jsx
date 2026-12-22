import { brandImage } from "@/data/images";
import { mediaSrc } from "@/lib/media";

const artSrc = (brand) => (brand.art ? mediaSrc(brand.art) : brandImage(brand.slug));
const fallback = (brand) => (e) => { const f = brandImage(brand.slug); if (e.currentTarget.src !== f) e.currentTarget.src = f; };
const TINTS = [
  { bg: "#EEF6F1", band: "#BFE0CF" },
  { bg: "#FBF1E8", band: "#F3D2B8" },
  { bg: "#F1F3F6", band: "#D5DBE3" },
];

export const tintFor = (brand) => TINTS[[...brand.slug].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

export const GiftCardArt = ({ brand, className = "h-28", compact = false }) => {
  const t = tintFor(brand);
  if (!compact)
    return (
      <div data-testid={`giftcard-art-${brand.slug}`} className={`relative overflow-hidden rounded-2xl bg-[#172536] ${className}`}>
        <img src={artSrc(brand)} onError={fallback(brand)} alt={`${brand.name} gift card`} loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <span className="absolute inset-0 bg-gradient-to-t from-[#172536]/85 via-[#172536]/35 to-transparent" />
        {brand.logo && <img src={mediaSrc(brand.logo)} alt="" className="absolute right-2.5 top-2.5 h-7 w-7 rounded-full bg-white object-contain p-0.5 shadow sm:h-9 sm:w-9" />}
        <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: t.band }} />
        <div className="absolute inset-x-0 bottom-0 px-3 pb-2.5 text-white sm:px-4 sm:pb-3">
          <p className="font-display text-base font-bold leading-none tracking-tight sm:text-xl">{brand.name}</p>
          <p className="mt-1 text-[8px] font-semibold tracking-[0.25em] text-white/80 sm:text-[10px] sm:tracking-[0.3em]">GIFT CARD</p>
        </div>
      </div>
    );
  return (
    <div className={`keep-light relative overflow-hidden rounded-2xl border border-[#172536]/5 ${className}`} style={{ background: t.bg }}>
      <span className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/60" />
      <span className="absolute inset-y-0 left-[12%] w-1.5" style={{ background: t.band }} />
      <div className="relative flex h-full flex-col items-center justify-center px-3 text-center text-[#172536]">
        <p className={`font-display font-bold leading-none tracking-tight ${compact ? "text-[11px] sm:text-sm" : "text-base sm:text-xl"}`}>{brand.name}</p>
        {!compact && <p className="mt-1 text-[8px] font-semibold tracking-[0.25em] sm:mt-1.5 sm:text-[10px] sm:tracking-[0.3em] text-[#64748B]">GIFT CARD</p>}
      </div>
    </div>
  );
};
