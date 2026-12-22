# YuktiCart PRD

## Original problem statement
Build YuktiCart (yukticart.com): single-page app for buying discounted gift cards + stacking cashback. Floating pill navbar, hero with static thermal savings receipt + switcher, Region Highlight, discounted gift card grid (8 categories) + View all catalog, same-direction slow ticker (stackable pairs vertically aligned), featured carousel, Stackable Brands cards (not receipt), compact calculator with navy results panel, flat 4-step How it works, Why We Built section, sign-in gated Reviews (+91 + OTP), Leave a review triggers (reviews, below calculator, buy modal, footer), pre-live Buy Gift Card modal (Pine Labs going live shortly, no payment), Wallet drawer (Pending/Confirmed, Order ID fallback, saved picks), footer. Excluded: Voice Challenge, Labs, Newsletter, Subscriptions, 3D flips, payment gateways.

## User choices
- Demo OTP shown on screen (no SMS)
- Reviews appear only after admin approval (admin = phone in ADMIN_PHONES env, default 9999999999)
- Wallet data saved to shopper account

## Architecture
- FastAPI + MongoDB: otps, sessions, users, reviews, wallet_cashback (preview seed), wallet_selections, order_claims
- React (CRA + Tailwind + shadcn), components in src/components/yc, static brand catalog src/data/brands.js, AppContext for modals/auth

## Implemented (Dec 2026)
- All 11 sections above; demo OTP auth (10-min expiry, 5 attempts); review moderation panel for admin inside Reviews section; wallet APIs
- Tested: backend 19/19, frontend all flows pass (iteration_1)

## Iteration 2 (Dec 2026)
- New logo (navy circle, white cart, emerald+peach wheel dots; Yukti navy / Cart brown-orange, Poppins) in cream pill in navbar
- Layout restructured after reference pocketa-save.emergent.host: Brands & stores ticker with gift card art, Explore bento, Offers carousel with full math, Stack rule cards, new store-based Savings Calculator, Wallet banner, footer columns
- Tested iteration_2: all flows pass; mobile navbar + category filter fixes applied

## Iteration 3 (Dec 2026)
- Dark navy hero background only; Brand Spotlight section (Emergent × YuktiCart, SBI Cashback Card × Emergent partner cards marked Coming soon + top 4 stacked deals); Explore retitled "How to save on"; order: Hero → Spotlight → How to save on → Brands & stores
- Gift card art + brand marks switched to soft mint/peach/grey tints (placeholders until real brand cards)

## Iteration 4 (Dec 2026)
- Routing added: / (home), /brands (all brands, search + categories), /brands/:slug (brand page with values table, buy, similar brands)
- Home order: Hero → Brand Spotlight carousel (6 offers: Emergent 100%, SBI Cashback ₹1,200, TimesPrime ₹400, Zet FD card flat ₹2,500 on FD > ₹50k, Swiggy, Myntra; arrows both sides) → Brands (6 cards + View all) → How YuktiCart works (tilted orbit animation copied from reference, per user request) → Explore → Stores ticker/grid → Offers → Stackable → Calculator → Wallet → Why → Reviews marquee → Footer
- Brands added: Amazon, Emergent, TimesPrime, VZY (sample rates). SBI/Zet offers are display-only (Going live soon)
- Tested iteration_3: all flows pass; mobile overflow fixed

## Iteration 5 (Dec 2026)
- Hero receipt: Nykaa only, ID YC-21-12-2442, staggered fade, sliding %/₹ chips, SAVED stamp
- 3s logo loading animation (Loader.jsx)
- Removed Stackable Brands, Brands & stores (ticker/grid), Region Highlight, wallet drawer
- Rebrand copy: "finds the best savings path… Every rupee matters"
- /wallet page (withdrawable, pending, confirmed, saved picks, cashback activity, Order ID claims, disabled withdraw) and /profile page (name, email, city, UPI; PUT /api/profile partial-safe)
- Tested iteration_4: backend 29/29, frontend 100%

## Iteration 6 (Dec 2026)
- Bronze receipt stamp; Wallet "My gift card orders" (preview seeded Myntra delivered + Nykaa issuing, View card dialog w/ number/PIN copy)
- Store page (/brands/:slug, StorePage.jsx): facts (gift card % + ₹, cashback up to % + ₹, tracking Amazon 58h / others 5 min, confirmation 45 days), gift card offer + steps + T&Cs, cashback offer + category rates (Amazon/Flipkart) + tracking rules + retailer terms + Get cashback now dialog (pre-live toast), retailer-report note, store calculator with best purchase way & stacking; Back button top-left on brands/store/wallet/profile
- Tested iteration_5; fixed seeding race, checkbox reset

## Backlog
- P1: Real SMS OTP provider; live Pine Labs issuance + payment when available
- P2: Session expiry; real cashback tracking feed; brand logos instead of initials

## Iteration 7 (Dec 2026)
- Repo imported: recreated missing backend/.env (MONGO_URL, DB_NAME, CORS_ORIGINS, ADMIN_PHONES) and frontend/.env (REACT_APP_BACKEND_URL, REACT_APP_WHATSAPP_NUMBER)
- Tested iteration_6: backend 33/33, all frontend flows pass

## Iteration 8 (Dec 2026)
- Removed home Savings calculator (+ navbar link, component deleted; store calculator kept), removed Buy Gift Card / Grab Deal from hero receipt
- Category tile Finance → Health & Personal Care (/brands?category=Healthcare)
- How it works: center step coin and orbit icons centered (fixed inline transform overriding translate)
- Fixed broken PharmEasy image. Tested iteration_7: all pass

## Iteration 9 (Dec 2026)
- Home Brands: 8 cards, 4 per row x 2 rows (added Swiggy, Croma to SHOWCASE)
- Hero: removed 3 checkpoint lines, added "How it works" button below search (scrolls to section). Tested iteration_8

## Iteration 10 (Dec 2026)
- Removed home "How to save on everyday shopping" (Explore) and "Offers with the full math" (OfferCarousel) + navbar Stack & Save link; components deleted
- First-time sign-up: after OTP verify, users without signup_completed_at fill name, email, age (13-100), gender, referral code (optional) via POST /api/auth/signup; profile page edits age & gender, shows referral code
- Users who haven't completed sign-up get 403 on all endpoints except /auth/me, /auth/signup, logout; incomplete sessions are dropped on app load. Backend tests updated (48/48), tested iteration_9

## Iteration 11 (Dec 2026)
- Dark theme: navbar sun/moon toggle (theme-toggle-btn), saved in localStorage yc_theme, applied pre-render in index.html. Implemented as `html.dark` CSS overrides in index.css; `.keep-light` keeps logo pill, receipt, loader, gift card art, spotlight art in original light colors

## Iteration 12 (Dec 2026)
- Fonts: Plus Jakarta Sans (titles, headings, category names via .font-display/h1-h4), Lato (subtitles: .overline, .font-sub, paragraph right after a heading, dialog descriptions), Roboto (body text). Logo (Poppins) and receipt (Courier Prime) unchanged

## Iteration 13 (Dec 2026)
- Brand Spotlight: button renamed "Grab Deal" (no "gift card" wording on cards); circular brand logo slot on each card (icon fallback). Admin sees camera badge to upload PNG/JPG/WEBP ≤2MB -> Emergent Object Storage (backend/storage.py, db.brand_logos). Public GET /api/brand-logos, /api/brand-logos/{key}; admin POST /api/admin/brand-logos/{key}
- Grab Deal now links to the brand page. Logo upload limited to spotlight keys + magic-byte check. Mobile: theme toggle moves into hamburger menu below sm; account button truncated so navbar fits at 360px

## Iteration 14 (Dec 2026) — Admin Panel + DB/Storage catalog
- backend/catalog.py (router built with db + admin_user): collections brands (seeded from backend/catalog_seed.json, 22), categories (7), banners (hero, wallet, why-we-built), media; idempotent $setOnInsert seeding on startup
- Public: GET /api/catalog (active brands w/o trackier_url + active categories), GET /api/banners, GET /api/media/{path} (nosniff + CSP sandbox)
- Admin (admin_user → 401/403): POST /api/admin/media/upload (png/jpg/webp/svg ≤2MB, magic-byte + SVG script/handler blocklist, UUID path yukticart/media/), GET /api/admin/catalog, PUT /api/admin/brands/{slug}, PUT /api/admin/categories/{key}, PUT /api/admin/banners/{key}, GET /api/admin/order-claims, POST /api/admin/order-claims/{id}/{approve|reject}
- Frontend: CatalogContext (static brands.js fallback, refresh after admin save), lib/media.js mediaSrc; BrandMark/GiftCardArt/BrandsShowcase/Categories/Hero/WalletBanner/WhyWeBuilt/Spotlight + BrandsPage/StorePage/CatalogDialog/Review/OrderClaim forms read catalog
- /admin page (pages/AdminPage.jsx, components/admin/*): tabs Reviews (AdminModeration moved off home), Brands & Images, Banners & Categories, Order Claims; navbar account menu "Admin panel" link for admins
- Post-test fixes: SVG filter hardened (/onload, <use, data:, xlink:href, @import), claims can only be reviewed once (409), Spotlight shows DB rates for non-stackable, hero receipt reads catalog, Most Loved counts only visible brands, dark-mode admin tab contrast. Backend tests 103/103
- Backlog: media cleanup for replaced images, Trackier click/postback, real SMS OTP, 'Clothing' tile

## Iteration 15 (Dec 2026)
- Brand image: GiftCardArt is now a clean 16:9 edge-to-edge image (no name/GIFT CARD overlay), same on home cards, Brands page tiles, store page, gift card orders. "Save up to ₹X on ₹5,000" removed. Admin brand editor has ONE "Brand image" upload (gift_card_art_url, hint 1600×900) + "Show on home page" (featured) switch
- Home brands grid: 5 per row × 2 rows (lg), featured brands from DB (seeded HOME_BRANDS 10)
- Brand Spotlight managed in DB (spotlight collection): GET /api/spotlight, admin GET/POST/PUT/DELETE /api/admin/spotlight; fields partner,value,unit,line,tag,theme(mint/peach/mist),logo_url,image_url(bg),button_label,button_link,brand_slug(auto live rates when value/line blank),active,order. Admin tab with live preview + add/delete. Home camera upload removed (BrandLogoSlot deleted); old uploaded logos migrated
- Home Sections tab: overline/title/subtitle/button text/image/show-hide for hero, spotlight, categories, brands, how-it-works, wallet, why-we-built, reviews (banners collection, /api/banners returns all with active flag)
- Admin tabs: Brands, Brand Spotlight, Home Sections, Categories, Reviews, Order Claims
- Post-test (iteration_13): featured cap 10 (400), brand image_fit cover|contain (contain = logo on white with padding; set for flipkart, croma, myntra, swiggy), upload size/ratio warning toast, spotlight image_only option (no overlay/value), navbar + hero links hidden when section off, tablet grid 2 cols, spotlight new order = max+1. Backend tests 120 pass

## Iteration 16 (Dec 2026)
- Admin add/remove brands: POST /api/admin/brands (name→slug, 409 duplicate, re-add of removed slug allowed), DELETE /api/admin/brands/{slug} (soft delete: deleted/active/featured false; seeding never revives). Deleted brands excluded from /api/catalog, /api/admin/catalog and updates (404)
- Image size specs (components/admin/specs.js) shown on every upload field + "Image sizes guide" table on /admin: Brand 1600×900 16:9, Spotlight logo 400×400, Spotlight bg 1200×675 16:9 (panel now aspect 16:9 on sm+), Hero 1920×1080, Wallet icon 200×200, Why-we-built 1600×900 (image now aspect 16:9), Category tile 1000×800 5:4. Upload checks actual px and shows "perfect fit" or a warning

## Iteration 17 (Dec 2026) — Finalized home page UI v1 (user PDF)
- Fonts: headings Familjen Grotesk, subtitles Libre Caslon Text (serif), body Roboto, logo Poppins
- Hero: "We do the math; *You keep the savings*." (*…* = peach highlight, editable in admin), new subtitle, no overline, emotional line removed
- Titles: Categories to Shop / Your Go-To Brands / Save Before You Shop. Earn After You Shop. / Don't Just Take Our Word for It. (DB + defaults)
- Brand cards: Stackable pill removed (arrow only). Wallet banner: navy square icon, peach arrow button, peach gradient. Why we built hidden (banner active=false, re-enable in admin)
- Footer: Explore / About YuktiCart / Customer Support / Legal columns; 12 empty placeholder pages (pages/InfoPage.jsx: /gift-cards /about /why-yukticart /contact /help /faqs /report-issue /feedback /privacy-policy /terms /cookie-policy /disclaimer)
