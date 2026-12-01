// Daily Deals PK — store logic (vanilla JS, no dependencies)
// Brand comes from SITE_CONFIG in products.js (one place to rename).

const CATEGORIES = {
  home_kitchen: { label: "Home & Kitchen", icon: "🍳", color: "#f57224" },
  beauty:       { label: "Beauty",         icon: "💄", color: "#e40046" },
  fashion:      { label: "Fashion",        icon: "👗", color: "#8e24aa" },
  electronics:  { label: "Electronics",    icon: "🎧", color: "#1565c0" },
  sports:       { label: "Sports",         icon: "⚽", color: "#2e7d32" },
  other:        { label: "More Deals",     icon: "🎁", color: "#616161" }
};
const CHANNELS = [
  { label: "Flash Sale",    icon: "⚡", color: "#f57224", goto: "deals" },
  { label: "Free Delivery", icon: "🚚", color: "#2e7d32", goto: "deals" },
  { label: "Cash on Delivery", icon: "💵", color: "#1565c0", goto: "deals" },
  { label: "Beauty",        icon: "💄", color: "#e40046", cat: "beauty" },
  { label: "Home & Kitchen", icon: "🍳", color: "#ef6c00", cat: "home_kitchen" },
  { label: "Fashion",       icon: "👗", color: "#8e24aa", cat: "fashion" },
  { label: "New Arrivals",  icon: "🆕", color: "#00838f", goto: "deals" },
  { label: "Top Rated",     icon: "⭐", color: "#f9a825", goto: "deals" }
];

const WISHLIST_KEY = "ddpk_wishlist";
const CLICKS_KEY = "ddpk_clicks";
const PAGE_SIZE = 8;

let currentTab = "home";
let currentCategory = "all";
let currentProduct = null;
let justShown = PAGE_SIZE;
let searchQuery = "";
let lastTabBeforeProduct = "home";

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id);
const fmt = (n) => (n == null ? "" : "Rs. " + Number(n).toLocaleString("en-PK"));
const catMeta = (c) => CATEGORIES[c] || CATEGORIES.other;
const byId = (id) => PRODUCTS.find((p) => p.id === id);

function getWishlist() {
  try { return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || []; }
  catch (e) { return []; }
}
function setWishlist(list) { localStorage.setItem(WISHLIST_KEY, JSON.stringify(list)); }
function isSaved(id) { return getWishlist().includes(id); }
function toggleSave(id) {
  let list = getWishlist();
  if (list.includes(id)) list = list.filter((x) => x !== id);
  else list.push(id);
  setWishlist(list);
  refreshHearts();
  renderMyList();
  updateAccount();
}

/* Click tracking for the Super Admin page (admin.html).
   Stored in this browser's localStorage under ddpk_clicks:
   { total: n, byProduct: {id: n}, byDay: {"YYYY-MM-DD": n} } */
function recordClick(productId) {
  let data;
  try { data = JSON.parse(localStorage.getItem(CLICKS_KEY)) || {}; } catch (e) { data = {}; }
  data.total = (data.total || 0) + 1;
  data.byProduct = data.byProduct || {};
  data.byProduct[productId] = (data.byProduct[productId] || 0) + 1;
  const today = new Date().toISOString().slice(0, 10);
  data.byDay = data.byDay || {};
  data.byDay[today] = (data.byDay[today] || 0) + 1;
  localStorage.setItem(CLICKS_KEY, JSON.stringify(data));
}

function openDaraz(product) {
  recordClick(product.id);
  window.open(product.daraz_url, "_blank", "noopener");
}

/* ---------- product card ---------- */
function cardHTML(p) {
  const meta = catMeta(p.category);
  const img = p.image_url
    ? `<img src="${p.image_url}" alt="${escapeHTML(p.title)}" loading="lazy">`
    : `<span class="ph-icon">${meta.icon}</span><span class="ph-label">${meta.label}</span>`;
  const disc = p.discount_pct ? `<span class="disc-tag">-${p.discount_pct}%</span>` : "";
  const old = p.old_price_pkr ? `<span class="card-old">${fmt(p.old_price_pkr)}</span> ` : "";
  const discInline = p.discount_pct ? `<span class="card-disc">-${p.discount_pct}%</span>` : "";
  const rating = p.rating ? `<span class="star">★</span> ${p.rating}` : "";
  const sold = p.sold_count ? `${formatSold(p.sold_count)} sold` : "";
  const metaLine = [rating, sold].filter(Boolean).join(" · ");
  return `
  <article class="card" data-open="${p.id}">
    <div class="card-img" style="background:${meta.color}22">
      ${img}${disc}
      <button class="heart-btn ${isSaved(p.id) ? "saved" : ""}" data-save="${p.id}" type="button" aria-label="Save to My List">❤</button>
    </div>
    <div class="card-body">
      <div class="card-title">${escapeHTML(p.title)}</div>
      <div class="card-price"><span class="rs">Rs.</span> ${Number(p.price_pkr).toLocaleString("en-PK")}</div>
      <div>${old}${discInline}</div>
      ${metaLine ? `<div class="card-meta">${metaLine}</div>` : ""}
    </div>
  </article>`;
}
function formatSold(n) {
  return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : "" + n;
}
function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- home sections ---------- */
function renderHero() {
  const featured = PRODUCTS.filter((p) => p.featured);
  const topDisc = [...PRODUCTS].filter((p) => p.discount_pct).sort((a, b) => b.discount_pct - a.discount_pct).slice(0, 2);
  const slides = [...featured, ...topDisc].filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
  const list = slides.length ? slides : PRODUCTS.slice(0, 3);
  $("heroSlides").innerHTML = list.map((p) => `
    <div class="hero-slide" data-open="${p.id}">
      <div class="hero-kicker">FLASH SALE</div>
      <div class="hero-title">${escapeHTML(p.hook_line || p.title)}</div>
      <div class="hero-sub">${escapeHTML(p.title)} — sirf ${fmt(p.price_pkr)}</div>
    </div>`).join("");
  $("heroDots").innerHTML = list.map((_, i) => `<span class="${i === 0 ? "on" : ""}"></span>`).join("");
  const maxDisc = Math.max(...PRODUCTS.map((p) => p.discount_pct || 0));
  $("heroBadge").textContent = maxDisc ? `UP TO ${maxDisc}% OFF` : "BEST DEALS";
  $("voucherMaxOff").textContent = maxDisc ? maxDisc + "% OFF" : "—";
  let idx = 0;
  setInterval(() => {
    if (list.length < 2) return;
    idx = (idx + 1) % list.length;
    $("heroSlides").style.transform = `translateX(-${idx * 100}%)`;
    [...$("heroDots").children].forEach((d, i) => d.classList.toggle("on", i === idx));
  }, 4000);
}

function renderChannels() {
  $("channelRow").innerHTML = CHANNELS.map((c) => `
    <div class="channel-tile" data-channel='${JSON.stringify(c)}'>
      <div class="channel-circle" style="background:${c.color}">${c.icon}</div>
      <small>${c.label}</small>
    </div>`).join("");
}

function renderFlashRow() {
  const items = [...PRODUCTS].filter((p) => p.discount_pct).sort((a, b) => b.discount_pct - a.discount_pct).slice(0, 8);
  $("flashRow").innerHTML = items.map(cardHTML).join("");
}
function renderSastiRow() {
  const items = [...PRODUCTS].sort((a, b) => a.price_pkr - b.price_pkr).slice(0, 8);
  $("sastiRow").innerHTML = items.map(cardHTML).join("");
}
function renderCatGrid() {
  const counts = {};
  PRODUCTS.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
  $("catGrid").innerHTML = Object.keys(counts).map((c) => {
    const m = catMeta(c);
    return `<div class="cat-tile" data-cat="${c}">
      <div class="channel-circle" style="background:${m.color}">${m.icon}</div>
      <small>${m.label}</small><span class="cat-count">${counts[c]} deals</span></div>`;
  }).join("");
}

function filteredProducts() {
  let list = [...PRODUCTS];
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter((p) => (p.title + " " + (p.description || "") + " " + catMeta(p.category).label).toLowerCase().includes(q));
  }
  return list;
}
function renderJustForYou() {
  const list = filteredProducts();
  $("justGrid").innerHTML = list.slice(0, justShown).map(cardHTML).join("");
  $("loadMoreBtn").style.display = list.length > justShown ? "block" : "none";
}

/* ---------- categories view ---------- */
function renderCategories() {
  const cats = ["all", ...new Set(PRODUCTS.map((p) => p.category))];
  $("catRail").innerHTML = cats.map((c) => `
    <button class="${c === currentCategory ? "on" : ""}" data-cat="${c}" type="button">
      ${c === "all" ? "All" : catMeta(c).label}
    </button>`).join("");
  const list = currentCategory === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === currentCategory);
  $("catTitle").textContent = currentCategory === "all" ? "All Products" : catMeta(currentCategory).label;
  $("catProductGrid").innerHTML = list.map(cardHTML).join("");
}

/* ---------- deals view ---------- */
function renderDeals() {
  let list = filteredProducts();
  const sort = $("sortSelect").value;
  if (sort === "discount") list.sort((a, b) => (b.discount_pct || 0) - (a.discount_pct || 0));
  if (sort === "price_low") list.sort((a, b) => a.price_pkr - b.price_pkr);
  if (sort === "price_high") list.sort((a, b) => b.price_pkr - a.price_pkr);
  if (sort === "rating") list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  if (sort === "sold") list.sort((a, b) => (b.sold_count || 0) - (a.sold_count || 0));
  $("dealsGrid").innerHTML = list.map(cardHTML).join("") || `<p class="empty-note">Koi deal nahi mili.</p>`;
}

/* ---------- my list ---------- */
function renderMyList() {
  const list = getWishlist().map(byId).filter(Boolean);
  $("myListGrid").innerHTML = list.map(cardHTML).join("");
  $("myListEmpty").style.display = list.length ? "none" : "block";
}

/* ---------- account ---------- */
function updateAccount() {
  $("accountSavedCount").textContent = getWishlist().length;
}

/* ---------- product detail ---------- */
function openProduct(id) {
  const p = byId(id);
  if (!p) return;
  currentProduct = p;
  lastTabBeforeProduct = currentTab;
  const meta = catMeta(p.category);
  const img = p.image_url
    ? `<img src="${p.image_url}" alt="${escapeHTML(p.title)}">`
    : `<span class="ph-icon">${meta.icon}</span>`;
  const old = p.old_price_pkr ? `<span class="pd-old">${fmt(p.old_price_pkr)}</span>` : "";
  const disc = p.discount_pct ? `<span class="pd-disc">-${p.discount_pct}%</span>` : "";
  const rating = p.rating ? `<span class="star">★</span> ${p.rating} rating` : "";
  const sold = p.sold_count ? `${formatSold(p.sold_count)} sold on Daraz` : "";
  const metaLine = [rating, sold, meta.label].filter(Boolean).join(" · ");
  $("productDetail").innerHTML = `
    <div class="pd-gallery" style="background:${meta.color}22">${img}<span class="pd-counter">1/1</span></div>
    <div class="pd-body">
      <div><span class="pd-price"><span class="rs">Rs.</span> ${Number(p.price_pkr).toLocaleString("en-PK")}</span>${old}${disc}</div>
      <div class="pd-title">${escapeHTML(p.title)}</div>
      <div class="pd-meta">${metaLine}</div>
    </div>
    ${p.hook_line ? `<div class="pd-hook">${escapeHTML(p.hook_line)}</div>` : ""}
    <p class="pd-desc">${escapeHTML(p.description || "")}</p>
    <div class="pd-services">
      <div><span>Delivery</span><span>Daraz delivery — charges on Daraz</span></div>
      <div><span>Payment</span><span>Cash on Delivery available</span></div>
      <div><span>Return</span><span>14 days easy return (Daraz policy)</span></div>
      <div><span>Price checked</span><span>Listed price, confirm on Daraz</span></div>
    </div>`;
  const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 8);
  $("relatedRow").innerHTML = (related.length ? related : PRODUCTS.filter((x) => x.id !== p.id).slice(0, 8)).map(cardHTML).join("");
  switchView("product");
  $("buyBar").hidden = false;
  window.scrollTo(0, 0);
}

/* ---------- navigation ---------- */
function switchView(name) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  $("view-" + name).classList.add("active");
  if (name !== "product") { $("buyBar").hidden = true; currentTab = name; }
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === currentTab));
  if (name === "categories") renderCategories();
  if (name === "deals") renderDeals();
  if (name === "mylist") renderMyList();
  if (name === "account") updateAccount();
  window.scrollTo(0, 0);
}
function refreshHearts() {
  document.querySelectorAll("[data-save]").forEach((b) => {
    b.classList.toggle("saved", isSaved(Number(b.dataset.save)));
  });
}

/* ---------- countdown to midnight Asia/Karachi ---------- */
function tickCountdown() {
  const now = new Date();
  const karachi = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Karachi" }));
  const midnight = new Date(karachi);
  midnight.setHours(24, 0, 0, 0);
  let diff = Math.max(0, Math.floor((midnight - karachi) / 1000));
  const h = String(Math.floor(diff / 3600)).padStart(2, "0");
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
  const s = String(diff % 60).padStart(2, "0");
  $("cdH").textContent = h; $("cdM").textContent = m; $("cdS").textContent = s;
}

/* ---------- SEO: Product JSON-LD ---------- */
function injectJSONLD() {
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": SITE_CONFIG.brand + " — Daily Daraz Deals",
    "itemListElement": PRODUCTS.map((p, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "item": {
        "@type": "Product",
        "name": p.title,
        "description": p.description || p.title,
        "category": catMeta(p.category).label,
        "url": p.daraz_url,
        ...(p.rating ? { "aggregateRating": { "@type": "AggregateRating", "ratingValue": p.rating } } : {}),
        "offers": { "@type": "Offer", "priceCurrency": "PKR", "price": p.price_pkr, "availability": "https://schema.org/InStock", "url": p.daraz_url }
      }
    }))
  };
  const el = document.createElement("script");
  el.type = "application/ld+json";
  el.textContent = JSON.stringify(data);
  document.head.appendChild(el);
}

/* ---------- events ---------- */
document.addEventListener("click", (e) => {
  const saveBtn = e.target.closest("[data-save]");
  if (saveBtn) { e.stopPropagation(); toggleSave(Number(saveBtn.dataset.save)); return; }
  const gotoEl = e.target.closest("[data-goto]");
  if (gotoEl) { switchView(gotoEl.dataset.goto); return; }
  const catTile = e.target.closest("[data-cat]");
  if (catTile && !catTile.closest(".cat-rail")) {
    currentCategory = catTile.dataset.cat; switchView("categories"); return;
  }
  const railBtn = e.target.closest(".cat-rail [data-cat]");
  if (railBtn) { currentCategory = railBtn.dataset.cat; renderCategories(); return; }
  const channel = e.target.closest("[data-channel]");
  if (channel) {
    const c = JSON.parse(channel.dataset.channel);
    if (c.cat) { currentCategory = c.cat; switchView("categories"); }
    else switchView(c.goto || "deals");
    return;
  }
  const card = e.target.closest("[data-open]");
  if (card) { openProduct(Number(card.dataset.open)); return; }
});
document.querySelectorAll(".tab").forEach((t) =>
  t.addEventListener("click", () => switchView(t.dataset.tab))
);
$("loadMoreBtn").addEventListener("click", () => { justShown += PAGE_SIZE; renderJustForYou(); });
$("sortSelect").addEventListener("change", renderDeals);
$("productBackBtn").addEventListener("click", () => switchView(lastTabBeforeProduct || "home"));
$("buyNowBtn").addEventListener("click", () => { if (currentProduct) openDaraz(currentProduct); });
$("darazBtn").addEventListener("click", () => { if (currentProduct) openDaraz(currentProduct); });
function doSearch() {
  searchQuery = $("searchInput").value.trim();
  justShown = PAGE_SIZE;
  if (currentTab === "home") renderJustForYou();
  else switchView("deals");
  if (searchQuery) {
    const el = currentTab === "home" ? $("justGrid") : $("dealsGrid");
    el && el.scrollIntoView({ behavior: "smooth" });
  }
}
$("searchBtn").addEventListener("click", doSearch);
$("searchInput").addEventListener("keydown", (e) => { if (e.key === "Enter") doSearch(); });
$("searchInput").addEventListener("input", () => {
  if ($("searchInput").value.trim() === "" && searchQuery) { searchQuery = ""; justShown = PAGE_SIZE; renderJustForYou(); if (currentTab === "deals") renderDeals(); }
});

/* ---------- init ---------- */
(function init() {
  document.title = SITE_CONFIG.brand + " — Roz ki Best Daraz Deals, Flash Sale aur Discounts";
  document.querySelector('meta[name="theme-color"]').setAttribute("content", SITE_CONFIG.themeColor);
  $("brandLogo").textContent = SITE_CONFIG.brand;
  $("footerBrand").textContent = SITE_CONFIG.brand;
  $("accountBrand").textContent = SITE_CONFIG.brand;
  $("dealCountBadge").textContent = PRODUCTS.length + " deals";
  const now = new Date();
  const end = new Date(now.getTime() + 4 * 86400000);
  const fmtD = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  $("bigSaleDates").textContent = fmtD(now) + " – " + fmtD(end) + " · Deals refresh daily";
  renderHero();
  renderChannels();
  renderFlashRow();
  renderSastiRow();
  renderCatGrid();
  renderJustForYou();
  renderMyList();
  updateAccount();
  injectJSONLD();
  tickCountdown();
  setInterval(tickCountdown, 1000);
})();
