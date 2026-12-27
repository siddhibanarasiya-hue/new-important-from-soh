import { tintFor } from "./GiftCardArt";
import { mediaSrc } from "@/lib/media";
export const LogoIcon = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="20" fill="#172536" />
    <g stroke="#fff" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M11.2 12.4 H13.2 L16.6 25 H27.6" />
      <path d="M14.9 15.6 Q16.9 21.4 21.3 21.4 Q25.9 21.4 27.3 13.4 H28.9" />
    </g>
    <circle cx="17.6" cy="30.2" r="2.3" fill="#2E936A" />
    <circle cx="23.4" cy="30.2" r="2.3" fill="#F7B282" />
  </svg>
);

export const Logo = ({ testId = "brand-logo", light = false, size = 36 }) => (
  <a href="/" data-testid={testId} className="flex shrink-0 items-center gap-2.5">
    <span className={light ? "rounded-full ring-2 ring-white/25" : ""}><LogoIcon size={size} /></span>
    <span className={`font-logo text-[22px] font-bold leading-none tracking-tight ${light ? "text-white" : "text-[#172536]"}`}>
      Yukti<span className={`keep-brand ${light ? "text-[#F7B282]" : "text-[#A0552B]"}`}>Cart</span>
    </span>
  </a>
);

export const BrandMark = ({ brand, size = "md" }) => {
  const cls = size === "lg" ? "h-14 w-14 text-lg rounded-2xl" : size === "sm" ? "h-8 w-8 text-[11px] rounded-lg" : "h-11 w-11 text-sm rounded-xl";
  return (
    <span data-testid={`brand-mark-${brand.slug}`} className={`${cls} keep-light grid place-items-center overflow-hidden font-display font-bold text-[#172536] shrink-0 ring-1 ring-[#172536]/10`} style={{ background: brand.logo ? "#FFFFFF" : tintFor(brand).bg }}>
      {brand.logo ? <img src={mediaSrc(brand.logo)} alt={`${brand.name} logo`} className="h-full w-full object-contain p-1" /> : brand.initials}
    </span>
  );
};

export const StackPill = ({ stackable, testId }) =>
  stackable ? (
    <span data-testid={testId} className="inline-flex shrink-0 items-center rounded-full bg-[#E8F5EF] px-2 py-0.5 text-[10px] sm:px-2.5 sm:py-1 sm:text-xs font-semibold text-[#2E936A]">Stackable</span>
  ) : (
    <span data-testid={testId} className="inline-flex shrink-0 items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] sm:px-2.5 sm:py-1 sm:text-xs font-semibold text-[#64748B]">One offer at a time</span>
  );
