export const FORMATS = "PNG, JPG, WEBP or SVG · max 2 MB";

export const SPECS = {
  brand: { name: "Brand image", size: "1600 × 900 px", ratio: 16 / 9, ratioLabel: "16:9", min: 800, where: "Home brand box, Brands page and the brand's own page",
    tip: "Photos or banners: choose \"Fill the box\". Logos: use a transparent PNG or SVG and choose \"Fit inside on white\"." },
  spotlightLogo: { name: "Spotlight logo", size: "400 × 400 px", ratio: 1, ratioLabel: "1:1 square", min: 200, where: "Round logo on a Brand Spotlight card",
    tip: "Keep the logo centred with a little space around it; the corners are cut into a circle." },
  spotlightBg: { name: "Spotlight background", size: "1200 × 675 px", ratio: 16 / 9, ratioLabel: "16:9", min: 800, where: "Top half of a Brand Spotlight card",
    tip: "Keep text and faces in the middle — on phones the left and right edges are trimmed a little." },
  hero: { name: "Home top image", size: "1920 × 1080 px", ratio: 16 / 9, ratioLabel: "16:9", min: 1280, where: "Behind the top of the home page, shown faded",
    tip: "Use a calm photo without text; the headline sits on top of it." },
  wallet: { name: "Wallet banner icon", size: "200 × 200 px", ratio: 1, ratioLabel: "1:1 square", min: 100, where: "Round icon in the Wallet banner",
    tip: "Shown as a small circle." },
  why: { name: "Why we built photo", size: "1600 × 900 px", ratio: 16 / 9, ratioLabel: "16:9", min: 800, where: "Photo in the Why we built YuktiCart section",
    tip: "Keep faces in the upper middle." },
  category: { name: "Category tile image", size: "1000 × 800 px", ratio: 5 / 4, ratioLabel: "5:4", min: 600, where: "Right side of a category tile",
    tip: "The left edge fades into the tile colour; on the wide Most Loved tile the top and bottom are trimmed a little." },
};

export const specLine = (s) => `Required: ${s.size} (${s.ratioLabel}) · ${FORMATS}`;
