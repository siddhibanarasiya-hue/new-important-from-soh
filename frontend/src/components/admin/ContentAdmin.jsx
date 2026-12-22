import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { api, errMsg } from "@/lib/api";
import { IMG } from "@/data/images";
import MediaUploadField from "./MediaUploadField";
import { SPECS } from "./specs";
import { inputCls } from "./BrandsAdmin";

const SECTIONS = [
  ["hero", "Top of home page", { image: "hero", button: true }],
  ["spotlight", "Brand Spotlight heading", {}],
  ["categories", "Categories heading", {}],
  ["brands", "Brands heading", { button: true }],
  ["how-it-works", "How it works heading", {}],
  ["wallet", "Wallet banner", { image: "wallet", button: true }],
  ["why-we-built", "Why we built YuktiCart", { image: "why" }],
  ["reviews", "Reviews heading", { button: true }],
];
const CAT_FALLBACK = { "most-loved": IMG.family, beauty: IMG.beauty2, fashion: IMG.fashion, "health-personal-care": IMG.health, grocery: IMG.grocery2, electronics: IMG.electronics, "finance-credit-cards": IMG.card };
const Lbl = ({ children }) => <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#64748B]">{children}</span>;
const SaveBtn = ({ t, busy, onClick }) => (
  <button data-testid={`${t}-save`} onClick={onClick} disabled={busy}
    className="mt-1 self-start rounded-full bg-[#172536] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#22364d] disabled:opacity-50">{busy ? "Saving…" : "Save"}</button>
);

const useSave = (kind, key, onSaved) => {
  const [busy, setBusy] = useState(false);
  const save = async (body) => {
    setBusy(true);
    try { const r = await api.put(`/admin/${kind}/${key}`, body); onSaved(kind, r.data); toast.success("Saved and published"); }
    catch (x) { toast.error(errMsg(x)); }
    setBusy(false);
  };
  return [busy, save];
};

const SectionCard = ({ item, label, opts, onSaved }) => {
  const [f, setF] = useState({ overline: item.overline || "", title: item.title || "", subtitle: item.subtitle || "", button_label: item.button_label || "", image_url: item.image_url || "", active: item.active !== false });
  const [busy, save] = useSave("banners", item.key, onSaved);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const t = `admin-banner-${item.key}`;
  const body = { overline: f.overline, title: f.title, subtitle: f.subtitle, active: item.key === "hero" ? true : f.active, ...(opts.button && { button_label: f.button_label }), ...(opts.image && { image_url: f.image_url }) };
  return (
    <div data-testid={t} className="flex flex-col gap-3 rounded-3xl border border-[#E2DDD6] bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-bold text-[#172536]">{label}</p>
        {item.key !== "hero" && <div className="flex items-center gap-2"><span className="text-xs text-[#64748B]">Show section</span><Switch data-testid={`${t}-active`} checked={f.active} onCheckedChange={(v) => set("active", v)} /></div>}
      </div>
      <label><Lbl>Small label above</Lbl><input data-testid={`${t}-overline`} value={f.overline} onChange={(e) => set("overline", e.target.value)} className={inputCls} /></label>
      <label><Lbl>Title</Lbl><input data-testid={`${t}-title`} value={f.title} onChange={(e) => set("title", e.target.value)} className={inputCls} /></label>
      {item.key === "hero" && <p className="-mt-1.5 text-xs text-[#64748B]">Wrap words in *stars* to colour them peach, e.g. We do the math; *You keep the savings*.</p>}
      <label><Lbl>Subtitle</Lbl><textarea data-testid={`${t}-subtitle`} rows={2} value={f.subtitle} onChange={(e) => set("subtitle", e.target.value)} className={`${inputCls} resize-none`} /></label>
      {opts.button && <label><Lbl>Button text</Lbl><input data-testid={`${t}-button`} value={f.button_label} onChange={(e) => set("button_label", e.target.value)} className={inputCls} /></label>}
      {opts.image && <MediaUploadField label="Image" value={f.image_url} onChange={(v) => set("image_url", v)} testId={`${t}-image`} fallback={item.key === "why-we-built" ? IMG.family2 : undefined} spec={SPECS[opts.image]} />}
      <SaveBtn t={t} busy={busy} onClick={() => save(body)} />
    </div>
  );
};

const CategoryCard = ({ item, onSaved }) => {
  const [f, setF] = useState({ name: item.name, subtitle: item.subtitle || "", image_url: item.image_url || "", active: item.active !== false, order: item.order ?? 0 });
  const [busy, save] = useSave("categories", item.key, onSaved);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const t = `admin-category-${item.key}`;
  return (
    <div data-testid={t} className="flex flex-col gap-3 rounded-3xl border border-[#E2DDD6] bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-bold text-[#172536]">{item.name}</p>
        <div className="flex items-center gap-2"><span className="text-xs text-[#64748B]">Visible</span><Switch data-testid={`${t}-active`} checked={f.active} onCheckedChange={(v) => set("active", v)} /></div>
      </div>
      <label><Lbl>Name</Lbl><input data-testid={`${t}-title`} value={f.name} onChange={(e) => set("name", e.target.value)} className={inputCls} /></label>
      <label><Lbl>Subtitle</Lbl><textarea data-testid={`${t}-subtitle`} rows={2} value={f.subtitle} onChange={(e) => set("subtitle", e.target.value)} className={`${inputCls} resize-none`} /></label>
      <label className="w-28"><Lbl>Order</Lbl><input data-testid={`${t}-order`} type="number" min="0" max="100" value={f.order} onChange={(e) => set("order", e.target.value)} className={inputCls} /></label>
      <MediaUploadField label="Tile image" value={f.image_url} onChange={(v) => set("image_url", v)} testId={`${t}-image`} fallback={CAT_FALLBACK[item.key]} spec={SPECS.category} />
      <SaveBtn t={t} busy={busy} onClick={() => save({ ...f, order: Number(f.order) })} />
    </div>
  );
};

export function SectionsAdmin({ banners, onSaved }) {
  const byKey = Object.fromEntries(banners.map((b) => [b.key, b]));
  return (
    <div data-testid="admin-sections-tab" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {SECTIONS.filter(([k]) => byKey[k]).map(([k, label, opts]) => <SectionCard key={k} item={byKey[k]} label={label} opts={opts} onSaved={onSaved} />)}
    </div>
  );
}

export function CategoriesAdmin({ categories, onSaved }) {
  return (
    <div data-testid="admin-categories-tab" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {categories.map((c) => <CategoryCard key={c.key} item={c} onSaved={onSaved} />)}
    </div>
  );
}
