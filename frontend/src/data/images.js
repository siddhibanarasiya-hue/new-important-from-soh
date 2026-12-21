const u = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;
const p = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`;

export const IMG = {
  fashion: u("1603400521630-9f2de124b33b"),
  fashion2: p(11911863),
  clothing: p(18699670),
  clothing2: u("1665815844395-06f64f44b5e3"),
  beauty: u("1598528738936-c50861cc75a9"),
  beauty2: u("1596462502278-27bfdc403348"),
  grocery: u("1635774855717-0aec182f92cc"),
  grocery2: u("1609842947419-ba4f04d5d60f"),
  electronics: u("1546435770-a3e426bf472b"),
  electronics2: u("1530893609608-32a9af3aa95c"),
  finance: u("1563013544-824ae1b704d3"),
  card: u("1609429019995-8c40f49535a5"),
  parcels: u("1700165644892-3dd6b67b25bc"),
  parcels2: p(6169055),
  parcels3: p(12354555),
  food: u("1585937421612-70a008356fbe"),
  travel: u("1543797414-a0c3ad076f7c"),
  movies: p(7991378),
  gift: u("1512909006721-3d6018887383"),
  gift2: p(1666070),
  health: u("1628771065518-0d82f1938462"),
  health2: u("1580281657527-47f249e8f4df"),
  family: u("1769278106339-8a86022504d5"),
  family2: p(9345617),
};

const BY_BRAND = {
  myntra: IMG.fashion, ajio: IMG.fashion2, maxfashion: IMG.clothing, pantaloons: IMG.clothing2,
  nykaa: IMG.beauty, purplle: IMG.beauty2, bigbasket: IMG.grocery, blinkit: IMG.grocery2,
  croma: IMG.electronics, reliancedigital: IMG.electronics2, amazonpay: IMG.finance, tataneu: IMG.card,
  amazon: IMG.parcels, flipkart: IMG.parcels2, vzy: IMG.parcels3, swiggy: IMG.food, makemytrip: IMG.travel,
  bookmyshow: IMG.movies, emergent: IMG.gift, timesprime: IMG.gift2, apollo: IMG.health, pharmeasy: IMG.health2,
};

export const brandImage = (slug) => BY_BRAND[slug] || IMG.gift;
