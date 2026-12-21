const TINTS = [
  { bg: "#EEF6F1", band: "#BFE0CF" },
  { bg: "#FBF1E8", band: "#F3D2B8" },
  { bg: "#F1F3F6", band: "#D5DBE3" },
];

export const tintFor = (brand) => TINTS[[...brand.slug].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

export const GiftCardArt = ({ brand, className = "h-28", compact = false }) => {
  const t = tintFor(brand);
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-[#172536]/5 ${className}`} style={{ background: t.bg }}>
      <span className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/60" />
      <span className="absolute inset-y-0 left-[12%] w-1.5" style={{ background: t.band }} />
      <div className="relative flex h-full flex-col items-center justify-center px-3 text-center text-[#172536]">
        <p className={`font-display font-bold leading-none tracking-tight ${compact ? "text-[11px] sm:text-sm" : "text-base sm:text-xl"}`}>{brand.name}</p>
        {!compact && <p className="mt-1 text-[8px] font-semibold tracking-[0.25em] sm:mt-1.5 sm:text-[10px] sm:tracking-[0.3em] text-[#64748B]">GIFT CARD</p>}
      </div>
    </div>
  );
};
