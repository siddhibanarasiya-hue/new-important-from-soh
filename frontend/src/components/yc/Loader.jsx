import { useEffect, useState } from "react";

const MIN_MS = 3000;

export default function Loader() {
  const [phase, setPhase] = useState("show");

  useEffect(() => {
    const start = Date.now();
    let t;
    const done = () => { t = setTimeout(() => setPhase("hide"), Math.max(0, MIN_MS - (Date.now() - start))); };
    if (document.readyState === "complete") done(); else window.addEventListener("load", done, { once: true });
    return () => { clearTimeout(t); window.removeEventListener("load", done); };
  }, []);

  useEffect(() => {
    if (phase !== "hide") return;
    const t = setTimeout(() => setPhase("gone"), 500);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === "gone") return null;
  return (
    <div data-testid="app-loader" aria-label="Loading YuktiCart" role="status"
      className={`keep-light fixed inset-0 z-[100] grid place-items-center bg-[#FAF6F1] transition-opacity duration-500 ${phase === "hide" ? "opacity-0" : "opacity-100"}`}>
      <div className="flex flex-col items-center">
        <div className="yc-loader-ride">
          <svg width="112" height="112" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="20" fill="#172536" className="yc-loader-badge" />
            <g stroke="#fff" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M11.2 12.4 H13.2 L16.6 25 H27.6" pathLength="1" className="yc-loader-draw" />
              <path d="M14.9 15.6 Q16.9 21.4 21.3 21.4 Q25.9 21.4 27.3 13.4 H28.9" pathLength="1" className="yc-loader-draw yc-loader-draw-2" />
            </g>
            <circle cx="17.6" cy="30.2" r="2.3" fill="#2E936A" className="yc-loader-wheel" />
            <circle cx="23.4" cy="30.2" r="2.3" fill="#F7B282" className="yc-loader-wheel yc-loader-wheel-2" />
          </svg>
        </div>
        <p className="yc-loader-word mt-5 font-logo text-3xl font-bold text-[#172536]">Yukti<span className="text-[#A0552B]">Cart</span></p>
        <p className="yc-loader-word mt-1 text-sm text-[#64748B]" style={{ animationDelay: "1.1s" }}>Finding your best savings path…</p>
        <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-[#E2DDD6]"><div className="yc-loader-bar h-full rounded-full bg-gradient-to-r from-[#2E936A] to-[#F7B282]" /></div>
      </div>
    </div>
  );
}
