import { useState } from "react";
import { mediaSrc } from "@/lib/media";

export const BRAND_IMAGE_RATIO = "16:9";
const artSrc = (brand) => mediaSrc(brand.art);
const isBanner = (brand) => brand.art && brand.fit !== "contain";
const TINTS = [
  { bg: "#EEF6F1", band: "#BFE0CF" },
  { bg: "#FBF1E8", band: "#F3D2B8" },
  { bg: "#F1F3F6", band: "#D5DBE3" },
];

export const tintFor = (brand) => TINTS[[...brand.slug].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

const LogoTile = ({ brand }) => {
  const [bad, setBad] = useState(false);
  const logo = brand.art || brand.logo;
  return (
    <span data-testid={`brand-logo-tile-${brand.slug}`} className="relative grid aspect-square h-[64%] place-items-center overflow-hidden rounded-2xl border border-[#172536]/10 bg-white shadow-[0_8px_20px_-12px_rgba(23,37,54,0.35)] transition-transform duration-500 group-hover:scale-105">
      {logo && !bad ? <img src={mediaSrc(logo)} onError={() => setBad(true)} alt={brand.name} loading="lazy" className="h-full w-full object-contain p-[16%]" />
        : <span className="grid h-full w-full place-items-center font-display text-2xl font-extrabold text-white" style={{ background: brand.color }}>{brand.initials}</span>}
    </span>
  );
};

export const GiftCardArt = ({ brand, className = "rounded-2xl", compact = false }) => {
  const t = tintFor(brand);
  if (!compact && !isBanner(brand))
    return (
      <div data-testid={`giftcard-art-${brand.slug}`} className={`keep-light relative grid aspect-[16/9] w-full place-items-center overflow-hidden ${className}`} style={{ background: t.bg }}>
        <LogoTile brand={brand} />
      </div>
    );
  if (!compact)
    return (
      <div data-testid={`giftcard-art-${brand.slug}`} className={`keep-light relative aspect-[16/9] w-full overflow-hidden bg-[#F1ECE5] ${className}`}>
        <img src={artSrc(brand)} alt={`${brand.name}`} loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105" />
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
