export const GiftCardArt = ({ brand, className = "h-28", compact = false }) => (
  <div className={`relative overflow-hidden rounded-2xl ${className}`} style={{ background: brand.color }}>
    <span className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/15" />
    <span className="absolute -bottom-10 right-10 h-20 w-20 rounded-full bg-black/10" />
    <span className="absolute inset-y-0 left-[18%] w-2 bg-white/25" />
    <span className="absolute inset-x-0 top-[38%] h-2 bg-white/20" />
    <div className="relative flex h-full flex-col items-center justify-center px-3 text-center text-white">
      <p className={`font-display font-extrabold leading-none tracking-tight ${compact ? "text-sm" : "text-xl"}`}>{brand.name}</p>
      {!compact && <p className="mt-1.5 text-[10px] font-semibold tracking-[0.3em] text-white/80">GIFT CARD</p>}
    </div>
  </div>
);
