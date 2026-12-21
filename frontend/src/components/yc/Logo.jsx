export const LogoIcon = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="20" fill="#172536" />
    <path d="M12 9.5 L19.5 17.5 L27 9.5 M19.5 17.5 V20.5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M10.5 20.5 H29 L26.6 26.5 H13 Z" fill="#fff" />
    <circle cx="15.2" cy="30" r="2.6" fill="#2E936A" />
    <circle cx="24.6" cy="30" r="2.6" fill="#F7B282" />
  </svg>
);

export const Logo = ({ testId = "brand-logo", light = false }) => (
  <a href="#top" data-testid={testId} className="flex items-center gap-2.5 shrink-0">
    <LogoIcon />
    <span className={`font-display text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-[#172536]"}`}>
      Yukti<span className="text-[#2E936A]">Cart</span>
    </span>
  </a>
);

export const BrandMark = ({ brand, size = "md" }) => {
  const cls = size === "lg" ? "h-14 w-14 text-lg rounded-2xl" : size === "sm" ? "h-8 w-8 text-[11px] rounded-lg" : "h-11 w-11 text-sm rounded-xl";
  return (
    <span className={`${cls} grid place-items-center font-display font-bold text-white shrink-0`} style={{ background: brand.color }}>
      {brand.initials}
    </span>
  );
};

export const StackPill = ({ stackable, testId }) =>
  stackable ? (
    <span data-testid={testId} className="inline-flex items-center rounded-full bg-[#E8F5EF] px-2.5 py-1 text-xs font-semibold text-[#2E936A]">Stackable</span>
  ) : (
    <span data-testid={testId} className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#64748B]">One offer at a time</span>
  );
