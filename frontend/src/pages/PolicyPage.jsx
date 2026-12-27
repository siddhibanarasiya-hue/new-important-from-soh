import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { FileText, AlertTriangle } from "lucide-react";
import { POLICIES, POLICY_EFFECTIVE, POLICY_VERSION, LINKS } from "@/data/policies";
import BackButton from "@/components/yc/BackButton";

export const POLICY_NAV = [
  ["Gift Card Redemption Guide", LINKS.guide], ["Gift Card Terms & Conditions", LINKS.giftTerms], ["Cashback Terms & Conditions", LINKS.cashback],
  ["Privacy Policy", LINKS.privacy], ["Refund & Cancellation Policy", LINKS.refund], ["Terms & Conditions", LINKS.terms],
];

export const PolicyNav = ({ current }) => (
  <nav aria-label="Policies" data-testid="policy-nav" className="rounded-2xl border border-[#E2DDD6] bg-white p-4">
    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#64748B]">Policies</p>
    <ul className="mt-3 space-y-1">
      {POLICY_NAV.map(([l, to]) => (
        <li key={to}><Link to={to} data-testid={`policy-nav-${to.split("/").pop()}`}
          className={`block rounded-lg px-3 py-2 text-sm transition-colors ${current === to ? "bg-[#14213D] font-semibold text-white" : "text-[#475569] hover:bg-[#FAF6F1] hover:text-[#172536]"}`}>{l}</Link></li>
      ))}
    </ul>
  </nav>
);

export const PolicyShell = ({ title, intro, current, children, testId }) => {
  useEffect(() => { window.scrollTo(0, 0); }, [current]);
  return (
    <main data-testid={testId} className="mx-auto max-w-6xl px-5 pb-24 pt-28 sm:px-8 sm:pt-32">
      <BackButton />
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_260px]">
        <article className="min-w-0">
          <p className="overline flex items-center gap-2"><FileText className="h-4 w-4" />YuktiCart policies</p>
          <h1 data-testid="policy-title" className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl">{title}</h1>
          <p className="font-sub mt-3 max-w-2xl text-base leading-relaxed text-[#475569]">{intro}</p>
          <p className="mt-3 text-xs text-[#64748B]">Effective {POLICY_EFFECTIVE} · Version {POLICY_VERSION}</p>
          {children}
        </article>
        <aside className="lg:sticky lg:top-28 lg:self-start"><PolicyNav current={current} /></aside>
      </div>
    </main>
  );
};

export default function PolicyPage() {
  const { slug } = useParams();
  const p = POLICIES[slug];
  if (!p) return <PolicyShell title="Policy not found" intro="This policy page doesn't exist." current="" testId="policy-not-found" />;
  return (
    <PolicyShell title={p.title} intro={p.intro} current={`/policies/${slug}`} testId={`policy-page-${slug}`}>
      {p.draft && (
        <p data-testid="policy-draft-note" className="mt-6 flex gap-2 rounded-xl border border-[#E8C96A] bg-[#FBF6E4] p-4 text-sm text-[#172536]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7B12]" />Some parts of this policy still need YuktiCart's final legal wording and are marked "to be confirmed".
        </p>
      )}
      <div className="mt-8 space-y-8">
        {p.sections.map((s) => (
          <section key={s.h} className="border-t border-[#E2DDD6] pt-6">
            <h2 className="font-display text-lg font-bold text-[#172536] sm:text-xl">{s.h}</h2>
            <ul className="mt-3 space-y-2">
              {s.items.map((t) => <li key={t} className="font-sub flex gap-3 text-[15px] leading-relaxed text-[#334155]"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />{t}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </PolicyShell>
  );
}
