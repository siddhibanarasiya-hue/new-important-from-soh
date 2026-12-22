import { useCallback, useEffect, useState } from "react";
import { ShieldCheck, Lock } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, errMsg } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { useCatalog } from "@/context/CatalogContext";
import AdminModeration from "@/components/yc/AdminModeration";
import BrandsAdmin from "@/components/admin/BrandsAdmin";
import { SectionsAdmin, CategoriesAdmin } from "@/components/admin/ContentAdmin";
import SpotlightAdmin from "@/components/admin/SpotlightAdmin";
import SizeGuide from "@/components/admin/SizeGuide";
import OrderClaimsAdmin from "@/components/admin/OrderClaimsAdmin";

const TABS = [["brands", "Brands"], ["spotlight", "Brand Spotlight"], ["sections", "Home Sections"], ["categories", "Categories"], ["reviews", "Reviews"], ["claims", "Order Claims"]];
const trig = "rounded-full px-4 py-2 text-sm font-semibold text-[#475569] data-[state=active]:bg-[#172536] data-[state=active]:text-white data-[state=active]:shadow-none dark:data-[state=active]:bg-[#F7B282] dark:data-[state=active]:text-[#172536]";

const Gate = ({ title, text, action }) => (
  <main data-testid="admin-gate" className="mx-auto max-w-xl px-5 pb-24 pt-36 text-center">
    <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF4EA] text-[#172536]"><Lock className="h-6 w-6" /></span>
    <h1 className="mt-5 font-display text-3xl font-bold text-[#172536]">{title}</h1>
    <p className="mt-3 text-[#475569]">{text}</p>
    {action}
  </main>
);

export default function AdminPage() {
  const { user, requireAuth } = useApp();
  const { refresh } = useCatalog();
  const [data, setData] = useState(null);

  const [spot, setSpot] = useState(null);
  const load = useCallback(() => {
    api.get("/admin/catalog").then((r) => setData(r.data)).catch((e) => toast.error(errMsg(e)));
    api.get("/admin/spotlight").then((r) => setSpot(r.data)).catch((e) => toast.error(errMsg(e)));
  }, []);
  useEffect(() => { if (user?.is_admin) load(); }, [user, load]);

  const onSaved = (kind, doc) => {
    const field = kind === "brands" ? "slug" : "key";
    setData((d) => ({ ...d, [kind]: d[kind].map((x) => (x[field] === doc[field] ? doc : x)) }));
    refresh();
  };

  if (!user) return <Gate title="Admin panel" text="Sign in with an admin mobile number to manage YuktiCart."
    action={<button data-testid="admin-signin-btn" onClick={() => requireAuth(() => {})} className="mt-6 rounded-full bg-[#172536] px-6 py-3 text-sm font-semibold text-white">Sign in</button>} />;
  if (!user.is_admin) return <Gate title="Admins only" text="This account does not have access to the admin panel." />;

  return (
    <main data-testid="admin-page" className="mx-auto max-w-7xl px-5 pb-24 pt-32 sm:px-8">
      <p className="overline flex items-center gap-2"><ShieldCheck className="h-4 w-4" />Admin panel</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl">Manage YuktiCart</h1>
      <p className="mt-2 max-w-2xl text-[#475569]">Changes save to the database and show on the site straight away. Empty images fall back to the built-in defaults.</p>
      <SizeGuide />
      <Tabs defaultValue="brands" className="mt-8">
        <TabsList className="h-auto flex-wrap justify-start gap-1 rounded-full border border-[#E2DDD6] bg-white p-1.5">
          {TABS.map(([v, l]) => <TabsTrigger key={v} value={v} data-testid={`admin-tab-${v}`} className={trig}>{l}</TabsTrigger>)}
        </TabsList>
        <TabsContent value="reviews" className="mt-6"><AdminModeration /></TabsContent>
        <TabsContent value="brands" className="mt-6">
          {data ? <BrandsAdmin brands={data.brands} categories={data.brand_categories} onSaved={(d) => onSaved("brands", d)}
            onAdded={(d) => { setData((x) => ({ ...x, brands: [...x.brands, d] })); refresh(); }}
            onDeleted={(slug) => { setData((x) => ({ ...x, brands: x.brands.filter((b) => b.slug !== slug) })); refresh(); }} /> : <p className="text-sm text-[#64748B]">Loading…</p>}
        </TabsContent>
        <TabsContent value="spotlight" className="mt-6">
          {spot ? <SpotlightAdmin items={spot} setItems={setSpot} /> : <p className="text-sm text-[#64748B]">Loading…</p>}
        </TabsContent>
        <TabsContent value="sections" className="mt-6">
          {data ? <SectionsAdmin banners={data.banners} onSaved={onSaved} /> : <p className="text-sm text-[#64748B]">Loading…</p>}
        </TabsContent>
        <TabsContent value="categories" className="mt-6">
          {data ? <CategoriesAdmin categories={data.categories} onSaved={onSaved} /> : <p className="text-sm text-[#64748B]">Loading…</p>}
        </TabsContent>
        <TabsContent value="claims" className="mt-6"><OrderClaimsAdmin /></TabsContent>
      </Tabs>
    </main>
  );
}
