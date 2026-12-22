import { brandImage } from "@/data/images";
import { mediaSrc } from "@/lib/media";

export const BRAND_IMAGE_RATIO = "16:9";
const artSrc = (brand) => (brand.art ? mediaSrc(brand.art) : brandImage(brand.slug));
const fallback = (brand) => (e) => { const f = brandImage(brand.slug); if (e.currentTarget.src !== f) e.currentTarget.src = f; };
const TINTS = [
  { bg: "#EEF6F1", band: "#BFE0CF" },
  { bg: "#FBF1E8", band: "#F3D2B8" },
  { bg: "#F1F3F6", band: "#D5DBE3" },
];

export const tintFor = (brand) => TINTS[[...brand.slug].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

export const GiftCardArt = ({ brand, className = "rounded-2xl", compact = false }) => {
  const t = tintFor(brand);
  if (!compact)
    return (
      <div data-testid={`giftcard-art-${brand.slug}`} className={`keep-light relative aspect-[16/9] w-full overflow-hidden ${brand.art && brand.fit === "contain" ? "bg-white" : "bg-[#F1ECE5]"} ${className}`}>
        <img src={artSrc(brand)} onError={fallback(brand)} alt={`${brand.name}`} loading="lazy"
          className={`absolute inset-0 h-full w-full object-center transition-transform duration-500 group-hover:scale-105 ${brand.art && brand.fit === "contain" ? "object-contain p-[10%]" : "object-cover"}`} />
      </div>
    );
  return (
    <div className={`keep-light relative overflow-hidden rounded-2xl border border-[#172536]/5 ${className}`} style={{ background: t.bg }}>
      <span className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/60" />
      <span className="absolute inset-y-0 left-[12%] w-1.5" style={{ background: t.band }} />
      <div className="relative flex h-full flex-col items-center justify-center px-3 text-center text-[#172536]">
        <p className="font-display text-[11px] font-bold leading-none tracking-tight sm:text-sm">{brand.name}</p>
      </div>
    </div>
  );
};
