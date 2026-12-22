export const CATEGORIES = ["Beauty", "Clothing", "Finance", "Electronics", "Groceries", "Fashion", "Healthcare", "Other"];

const b = (slug, name, category, gc, cb, stackable, color, denoms = [500, 1000, 2000, 5000]) => ({
  slug, name, category, gc, cb, stackable, color, denoms,
  initials: name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
});

export const BRANDS = [
  b("myntra", "Myntra", "Fashion", 8, 5, true, "#FF3F6C"),
  b("flipkart", "Flipkart", "Other", 5, 6, true, "#2874F0"),
  b("swiggy", "Swiggy", "Other", 6, 5, true, "#FC8019", [250, 500, 1000, 2000]),
  b("croma", "Croma", "Electronics", 5, 3, true, "#00A79D", [1000, 5000, 10000, 25000]),
  b("bigbasket", "BigBasket", "Groceries", 4, 3, true, "#689F38"),
  b("nykaa", "Nykaa", "Beauty", 7, 5, true, "#E80071"),
  b("apollo", "Apollo Pharmacy", "Healthcare", 6, 4, true, "#00838F"),
  b("maxfashion", "Max Fashion", "Clothing", 8, 4, true, "#E2541B"),
  b("amazonpay", "Amazon Pay", "Finance", 2, 1.5, true, "#E88A00", [500, 1000, 2000, 5000, 10000]),
  b("bookmyshow", "BookMyShow", "Other", 10, 3, true, "#E03A55", [250, 500, 1000]),
  b("amazon", "Amazon", "Other", 3, 5, true, "#E88A00", [500, 1000, 2000, 5000, 10000]),
  b("emergent", "Emergent", "Other", 10, 10, true, "#172536", [500, 1000, 2000, 5000]),
  b("timesprime", "TimesPrime", "Other", 10, 4, true, "#172536", [999, 1499]),
  b("ajio", "AJIO", "Fashion", 9, 4, false, "#2C4152"),
  b("vzy", "VZY", "Other", 6, 4, false, "#172536", [500, 1000, 2000]),
  b("pantaloons", "Pantaloons", "Clothing", 6, 3, false, "#B5245B"),
  b("tataneu", "Tata Neu", "Finance", 3, 2, false, "#4B2A85", [1000, 2000, 5000]),
  b("reliancedigital", "Reliance Digital", "Electronics", 4, 2.5, false, "#D32F2F", [1000, 5000, 10000]),
  b("blinkit", "Blinkit", "Groceries", 3, 2, false, "#B8860B", [250, 500, 1000]),
  b("purplle", "Purplle", "Beauty", 6, 4, false, "#8E3B8E"),
  b("pharmeasy", "PharmEasy", "Healthcare", 10, 3, false, "#10847E"),
  b("makemytrip", "MakeMyTrip", "Other", 7, 4, false, "#C62828", [1000, 2000, 5000, 10000]),
];

export const SPOTLIGHT_NOTES = {
  emergent: "Spotlight offer: 100% cashback via YuktiCart. Full terms at launch.",
  timesprime: "Spotlight offer: ₹400 cashback on a TimesPrime membership. Full terms at launch.",
};

export const CATEGORY_RATES = {
  amazon: [["Fashion & beauty", 5], ["Home & kitchen", 4], ["Books & toys", 3], ["Electronics & appliances", 2], ["Groceries", 1.5], ["Mobiles", 1]],
  flipkart: [["Fashion & lifestyle", 6], ["Home & furniture", 4.5], ["Beauty & personal care", 4], ["Electronics", 2], ["Mobiles", 1], ["Grocery", 1]],
};

export const trackingTime = (slug) => (slug === "amazon" ? "58 hours" : "5 minutes");
export const CONFIRMATION_DAYS = 45;

export const MOST_LOVED = ["amazon", "flipkart", "myntra", "nykaa", "swiggy", "bigbasket", "croma", "emergent"];

export const SHOWCASE = ["amazon", "flipkart", "myntra", "nykaa", "ajio", "swiggy", "croma", "emergent", "bigbasket", "bookmyshow"];

export const brandBySlug = (slug) => BRANDS.find((x) => x.slug === slug);

export const RECEIPT_SAMPLES = [
  { slug: "flipkart", face: 5000 },
  { slug: "myntra", face: 2000 },
  { slug: "swiggy", face: 1000 },
  { slug: "croma", face: 10000 },
  { slug: "bigbasket", face: 2000 },
  { slug: "nykaa", face: 1000 },
];

export const FEATURED = ["myntra", "swiggy", "croma", "nykaa", "bigbasket", "apollo", "bookmyshow", "maxfashion"];

export const calc = (face, gc, cb, stackable = true) => {
  const discount = Math.round((face * gc) / 100);
  const pay = face - discount;
  const cashback = stackable ? Math.round((pay * cb) / 100) : 0;
  return { discount, pay, cashback, saved: discount + cashback, effective: pay - cashback };
};

export const inr = (n) => "₹" + Math.round(Number(n) || 0).toLocaleString("en-IN");

export const tickerColumns = () => {
  const st = BRANDS.filter((x) => x.stackable);
  const ns = BRANDS.filter((x) => !x.stackable);
  const cols = [];
  const len = Math.max(st.length, ns.length);
  for (let i = 0; i < len; i++) {
    if (st[i]) cols.push({ key: `s-${st[i].slug}`, top: st[i], bottom: st[i], paired: true });
    if (ns[i]) cols.push({ key: `n-${ns[i].slug}`, top: ns[i], bottom: ns[(i + 1) % ns.length], paired: false });
  }
  return cols;
};
