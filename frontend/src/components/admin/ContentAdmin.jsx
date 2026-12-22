import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { api, errMsg } from "@/lib/api";
import { IMG } from "@/data/images";
import MediaUploadField from "./MediaUploadField";
import { inputCls } from "./BrandsAdmin";

const BANNER_NAMES = { hero: "Home hero", wallet: "Wallet banner", "why-we-built": "Why we built YuktiCart" };
const CAT_FALLBACK = { "most-loved": IMG.family, beauty: IMG.beauty2, fashion: IMG.fashion, "health-personal-care": IMG.health, grocery: IMG.grocery2, electronics: IMG.electronics, "finance-credit-cards": IMG.card };
const BANNER_FALLBACK = { "why-we-built": IMG.family2 };

const ContentCard = ({ kind, item, onSaved }) => {
  const isCat = kind === "categories";
  const [f, setF] = useState({ title: isCat ? item.name : item.title, subtitle: item.subtitle || "", image_url: item.image_url || "", active: item.active !== false, order: item.order ?? 0 });
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const t = `admin-${isCat ? "category" : "banner"}-${item.key}`;

  const save = async () => {
    setBusy(true);
    try {
      const body = isCat ? { name: f.title, subtitle: f.subtitle, image_url: f.image_url, active: f.active, order: Number(f.order) }
        : { title: f.title, subtitle: f.subtitle, image_url: f.image_url, active: f.active };
      const r = await api.put(`/admin/${kind}/${item.key}`, body);
      onSaved(kind, r.data);
      toast.success("Saved and published");
    } catch (x) { toast.error(errMsg(x)); }
    setBusy(false);
  };

  return (
    <div data-testid={t} className="flex flex-col gap-3 rounded-3xl border border-[#E2DDD6] bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-bold text-[#172536]">{isCat ? item.name : BANNER_NAMES[item.key] || item.key}</p>
        <div className="flex items-center gap-2"><span className="text-xs text-[#64748B]">Visible</span><Switch data-testid={`${t}-active`} checked={f.active} onCheckedChange={(v) => set("active", v)} /></div>
      </div>
      <label><span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#64748B]">{isCat ? "Name" : "Title"}</span>
        <input data-testid={`${t}-title`} value={f.title} onChange={(e) => set("title", e.target.value)} className={inputCls} /></label>
      <label><span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#64748B]">Subtitle</span>
        <textarea data-testid={`${t}-subtitle`} rows={2} value={f.subtitle} onChange={(e) => set("subtitle", e.target.value)} className={`${inputCls} resize-none`} /></label>
      {isCat && (
        <label className="w-28"><span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#64748B]">Order</span>
          <input data-testid={`${t}-order`} type="number" min="0" max="100" value={f.order} onChange={(e) => set("order", e.target.value)} className={inputCls} /></label>
      )}
      <MediaUploadField label={isCat ? "Tile image" : "Banner image"} value={f.image_url} onChange={(v) => set("image_url", v)} testId={`${t}-image`}
        fallback={isCat ? CAT_FALLBACK[item.key] : BANNER_FALLBACK[item.key]} />
      <button data-testid={`${t}-save`} onClick={save} disabled={busy}
        className="mt-1 self-start rounded-full bg-[#172536] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#22364d] disabled:opacity-50">{busy ? "Saving…" : "Save"}</button>
    </div>
  );
};

export default function ContentAdmin({ banners, categories, onSaved }) {
  return (
    <div data-testid="admin-content-tab" className="space-y-10">
      <div>
        <p className="overline">Banners</p>
        <div className="mt-3 grid gap-4 lg:grid-cols-3">{banners.map((b) => <ContentCard key={b.key} kind="banners" item={b} onSaved={onSaved} />)}</div>
      </div>
      <div>
        <p className="overline">Categories</p>
        <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{categories.map((c) => <ContentCard key={c.key} kind="categories" item={c} onSaved={onSaved} />)}</div>
      </div>
    </div>
  );
}
