import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { AlertTriangle, ArrowRight, RotateCcw, X } from "lucide-react";
import { api, errMsg } from "@/lib/api";
import { mediaSrc } from "@/lib/media";
import { useApp } from "@/context/AppContext";
import { useCatalog } from "@/context/CatalogContext";
import { LogoIcon } from "./Logo";

export const DEFAULT_TIPS = ["🧭 Stay in this tab", "✋ Don't refresh or go back", "🎟️ Skip outside coupons", "🛒 Start with an empty cart", "🛡️ Pause ad blockers", "⚡ Finish in one visit"];
const DURATION = 3000;
const CURVE = "M 66 92 Q 150 -6 232 90";

const tipsFor = (b) => {
  const custom = (b.redirect_tips || "").split("\n").map((s) => s.trim()).filter(Boolean);
  return DEFAULT_TIPS.map((d, i) => custom[i] || d);
};

const BrandCircle = ({ b }) => {
  const [bad, setBad] = useState(false);
  const logo = b.art || b.logo;
  return logo && !bad
    ? <img src={mediaSrc(logo)} onError={() => setBad(true)} alt={b.name} className="h-full w-full rounded-full bg-white object-contain p-[18%]" />
    : <span className="grid h-full w-full place-items-center rounded-full font-display text-xl font-extrabold text-white" style={{ background: b.color }}>{b.initials}</span>;
};

const Arc = ({ still }) => (
  <svg viewBox="0 0 300 140" className="absolute inset-0 h-full w-full" aria-hidden="true">
    <defs>
      <marker id="yc-go-head" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#5EF2C2" /></marker>
      <radialGradient id="yc-go-spark"><stop offset="0" stopColor="#FFF3C4" /><stop offset="0.5" stopColor="#E8C96A" /><stop offset="1" stopColor="#D4AF37" stopOpacity="0" /></radialGradient>
    </defs>
    <path d={CURVE} fill="none" stroke="#5EF2C2" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="7 7" markerEnd="url(#yc-go-head)" className={still ? "" : "yc-go-dash"} />
    {!still && (
      <circle r="6" fill="url(#yc-go-spark)">
        <animateMotion dur="1.6s" repeatCount="indefinite" path={CURVE} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
      </circle>
    )}
  </svg>
);

const Center = ({ b, still }) => (
  <div data-testid="go-center" className="relative mx-auto aspect-[300/140] w-full max-w-[420px] [grid-area:c] md:self-center">
    <Arc still={still} />
    <span className="absolute bottom-[6%] left-[4%] aspect-square w-[22%]">
      <span className="grid h-full w-full place-items-center rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,0.08)]"><LogoIcon size={44} /></span>
    </span>
    <span data-testid="go-brand-logo" className="absolute bottom-[6%] right-[4%] aspect-square w-[22%]">
      <span className={`absolute -inset-[10%] rounded-full border-2 border-[#5EF2C2]/60 ${still ? "" : "yc-go-pulse"}`} />
      <span className="relative block h-full w-full overflow-hidden rounded-full shadow-[0_0_0_4px_rgba(255,255,255,0.08)]"><BrandCircle b={b} /></span>
    </span>
  </div>
);

const Tips = ({ tips, still }) => tips.map((t, i) => (
  <div key={i} data-testid={`go-tip-${i + 1}`} style={{ gridArea: `t${i + 1}`, animationDelay: `${i * 0.55}s`, animationDuration: `${3.2 + (i % 3) * 0.6}s` }}
    className={`flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-center text-xs font-medium leading-snug text-slate-100 sm:text-sm ${still ? "" : "yc-go-float"}`}>
    {t}
  </div>
));

export default function RedirectScreen() {
  const { slug } = useParams();
  const nav = useNavigate();
  const still = useReducedMotion();
  const { requireAuth } = useApp();
  const { brands: BRANDS } = useCatalog();
  const b = BRANDS.find((x) => x.slug === slug);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: "saving", url: "", error: "" });
  const [elapsed, setElapsed] = useState(0);
  const sent = useRef(false);

  useEffect(() => {
    if (!b) return undefined;
    let live = true;
    sent.current = false;
    setState({ status: "saving", url: "", error: "" });
    setElapsed(0);
    api.post("/clicks", { slug: b.slug })
      .then((r) => { if (live) setState({ status: "ready", url: r.data?.url || "", error: "" }); })
      .catch((e) => { if (live) setState({ status: "error", url: "", error: errMsg(e) }); });
    const t0 = performance.now();
    const id = setInterval(() => setElapsed(Math.min(DURATION, performance.now() - t0)), 100);
    return () => { live = false; clearInterval(id); };
  }, [b?.slug, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = useCallback(() => {
    if (sent.current || state.status !== "ready") return;
    sent.current = true;
    try {
      const u = new URL(state.url);
      if (!/^https?:$/.test(u.protocol)) throw new Error("bad");
      window.location.assign(u.href);
    } catch {
      sent.current = false;
      setState({ status: "error", url: "", error: `We couldn't open ${b.name}. Please try again.` });
    }
  }, [state, b]);

  useEffect(() => { if (state.status === "ready" && elapsed >= DURATION) go(); }, [state.status, elapsed, go]);

  if (!b) return null;
  const failed = state.status === "error";
  const pct = failed ? 100 : state.status === "ready" ? (elapsed / DURATION) * 100 : Math.min(elapsed / DURATION, 0.9) * 100;
  const label = elapsed < 1000 || state.status === "saving" ? "Saving your click…" : elapsed < 2000 ? "Switching on your rewards…" : `Opening ${b.name}…`;
  const retry = () => requireAuth(() => setAttempt((a) => a + 1));

  return (
    <div data-testid="redirect-screen" role="dialog" aria-modal="true" aria-labelledby="go-title" className="fixed inset-0 z-40 overflow-y-auto bg-[#0B1030] text-white">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0" style={{ background: "radial-gradient(60% 45% at 50% 50%, rgba(94,242,194,0.10), rgba(232,201,106,0.05) 45%, transparent 75%)" }} />
      <button data-testid="go-close-btn" onClick={() => nav(-1)} aria-label="Cancel and go back" className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white"><X className="h-5 w-5" /></button>
      <div className="relative mx-auto flex min-h-full max-w-4xl flex-col justify-center px-5 py-14 sm:px-8">
        <h1 id="go-title" data-testid="go-title" className="text-center font-display text-2xl font-extrabold tracking-tight sm:text-4xl">Taking you to {b.name} ✨</h1>
        <div data-testid="go-ring" className="yc-go-grid mt-8 sm:mt-10">
          <Tips tips={tipsFor(b)} still={still} />
          <Center b={b} still={still} />
        </div>
        <div className="mx-auto mt-10 w-full max-w-md" aria-live="polite">
          {failed ? (
            <div data-testid="go-error" role="alert" className="rounded-2xl border border-[#F7B282]/40 bg-[#F7B282]/10 p-4 text-center">
              <p className="flex items-center justify-center gap-2 text-sm font-semibold text-[#FBD3B5]"><AlertTriangle className="h-4 w-4" />{state.error || "Something went wrong."}</p>
              <button data-testid="go-retry-btn" onClick={retry} className="mt-3 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#0B1030] transition-transform hover:-translate-y-0.5"><RotateCcw className="h-4 w-4" />Try again</button>
            </div>
          ) : (
            <>
              <div className="h-1 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
                <div data-testid="go-progress" className="h-full rounded-full bg-gradient-to-r from-[#5EF2C2] to-[#E8C96A] transition-[width] duration-150 ease-linear" style={{ width: `${pct}%` }} />
              </div>
              <p data-testid="go-status" className="mt-3 text-center text-sm text-slate-300">{label}</p>
              <div className="mt-5 flex justify-center">
                <button data-testid="go-continue-btn" onClick={go} disabled={state.status !== "ready"}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition-[background-color,transform,opacity] hover:-translate-y-0.5 hover:bg-white/10 disabled:opacity-40 disabled:hover:translate-y-0">Continue now<ArrowRight className="h-4 w-4" /></button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
