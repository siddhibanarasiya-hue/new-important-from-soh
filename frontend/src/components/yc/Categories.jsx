import { Link } from "react-router-dom";
import { Heart, Sparkles, Shirt, HeartPulse, ShoppingBasket, Laptop, CreditCard, ArrowUpRight } from "lucide-react";
import { MOST_LOVED } from "@/data/brands";
import { IMG } from "@/data/images";
import { useCatalog } from "@/context/CatalogContext";
import { mediaSrc } from "@/lib/media";

const TILES = [
  { key: "most-loved", img: IMG.family, name: "Most Loved", sub: "Top picks shoppers save on most", n: (c, live) => MOST_LOVED.filter(live).length, I: Heart, bg: "#172536", dark: true, to: "/brands?category=Most%20Loved", wide: true },
  { key: "beauty", img: IMG.beauty2, name: "Beauty", sub: "Skincare, makeup & more", n: (c) => c("Beauty"), I: Sparkles, bg: "#FBF1E8", to: "/brands?category=Beauty" },
  { key: "fashion", img: IMG.fashion, name: "Fashion", sub: "Clothes, shoes & accessories", n: (c) => c("Fashion"), I: Shirt, bg: "#EEF6F1", to: "/brands?category=Fashion" },
  { key: "health-personal-care", img: IMG.health, name: "Health & Personal Care", sub: "Medicines, wellness & self-care", n: (c) => c("Healthcare"), I: HeartPulse, bg: "#F1F3F6", to: "/brands?category=Healthcare" },
  { key: "grocery", img: IMG.grocery2, name: "Grocery", sub: "Daily needs, delivered", n: (c) => c("Groceries"), I: ShoppingBasket, bg: "#EEF6F1", to: "/brands?category=Groceries" },
  { key: "electronics", img: IMG.electronics, name: "Electronics", sub: "Phones, laptops & appliances", n: (c) => c("Electronics"), I: Laptop, bg: "#FBF1E8", to: "/brands?category=Electronics" },
  { key: "finance-credit-cards", img: IMG.card, name: "Finance & Credit Cards", sub: "Card offers like SBI Cashback & Zet", n: (c) => c("Finance") + 2, I: CreditCard, bg: "#F1F3F6", to: "/brands?category=Finance&cards=1" },
];

const useTiles = () => {
  const { brands, categories } = useCatalog();
  const count = (c) => brands.filter((b) => b.category === c).length;
  const live = (slug) => brands.some((b) => b.slug === slug);
  const merged = TILES.map((t, i) => {
    const d = categories.find((c) => c.key === t.key);
    return { ...t, name: d?.name || t.name, sub: d?.subtitle || t.sub, img: d?.image_url ? mediaSrc(d.image_url) : t.img,
      order: d?.order ?? i, hidden: categories.length > 0 && !d, n: t.n(count, live) };
  });
  return merged.filter((t) => !t.hidden).sort((a, b) => a.order - b.order);
};

export default function Categories() {
  const tiles = useTiles();
  const s = useCatalog().section("categories", { overline: "Categories", title: "Categories to Shop", subtitle: "" });
  return (
    <section id="categories" data-testid="categories-section" className="scroll-mt-24 pb-14 sm:pb-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="overline">{s.overline}</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">{s.title}</h2>
        {s.subtitle && <p className="mt-3 max-w-2xl text-base text-[#475569]">{s.subtitle}</p>}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-4">
          {tiles.map(({ key, img, name, sub, n, I, bg, dark, to, wide }) => (
            <Link key={key} to={to} data-testid={`category-tile-${key}`}
              className={`group relative flex min-h-[132px] flex-col justify-between overflow-hidden rounded-3xl border p-4 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(23,37,54,0.3)] sm:min-h-[168px] sm:rounded-[2rem] sm:p-6 ${wide ? "col-span-2" : ""} ${dark ? "border-transparent text-white" : "yc-cat-tile border-[#E2DDD6] text-[#172536]"}`}
              style={{ background: bg }}>
              <img src={img} alt="" loading="lazy" className={`absolute inset-y-0 right-0 h-full object-cover brightness-[1.06] saturate-[1.15] transition-transform duration-500 group-hover:scale-105 ${wide ? "w-3/5" : "w-[70%]"}`}
                style={{ WebkitMaskImage: "linear-gradient(90deg, transparent, #000 40%)", maskImage: "linear-gradient(90deg, transparent, #000 40%)" }} />
              <span className={`absolute inset-0 ${dark ? "" : "yc-cat-fade"}`} style={{ background: `linear-gradient(90deg, ${bg} 22%, ${bg}8c 46%, transparent 72%)` }} />
              <div className="relative flex items-start justify-between">
                <span className={`grid h-10 w-10 place-items-center rounded-2xl sm:h-12 sm:w-12 ${dark ? "bg-[#F7B282] text-[#172536]" : "bg-white text-[#172536]"}`}><I className="h-5 w-5 sm:h-6 sm:w-6" /></span>
                <ArrowUpRight className={`h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${dark ? "text-slate-300" : "text-[#64748B]"}`} />
              </div>
              <div className="relative mt-4">
                <p className="font-display text-base font-bold leading-tight sm:text-2xl">{name}</p>
                <p className={`font-sub mt-1 text-[11px] sm:text-sm ${dark ? "text-slate-300" : "text-[#475569]"}`}>{sub}</p>
                <p className={`mt-2 text-[11px] font-semibold sm:text-xs ${dark ? "text-[#F7B282]" : "text-[#2E936A]"}`}>{n} {n === 1 ? "offer" : "offers"}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
