// Super Admin — reads Buy-click stats that app.js stores in
// localStorage under "ddpk_clicks":
//   { total: n, byProduct: { productId: n }, byDay: { "YYYY-MM-DD": n } }
// Note: localStorage is per browser + per site address, so open this
// page in the same browser where the store was used.

const CLICKS_KEY = "ddpk_clicks";

function loadClicks() {
  try { return JSON.parse(localStorage.getItem(CLICKS_KEY)) || {}; }
  catch (e) { return {}; }
}
function fmt(n) { return "Rs. " + Number(n).toLocaleString("en-PK"); }
function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderAdmin() {
  const data = loadClicks();
  const byProduct = data.byProduct || {};
  const todayKey = new Date().toISOString().slice(0, 10);

  document.getElementById("adminBrand").textContent = SITE_CONFIG.brand;
  document.title = "Super Admin — " + SITE_CONFIG.brand;
  document.getElementById("statTotal").textContent = data.total || 0;
  document.getElementById("statToday").textContent = (data.byDay && data.byDay[todayKey]) || 0;
  document.getElementById("statDate").textContent =
    new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  const rows = PRODUCTS
    .map((p) => ({ product: p, clicks: byProduct[p.id] || 0 }))
    .sort((a, b) => b.clicks - a.clicks);

  document.getElementById("adminTable").innerHTML = rows.map((r, i) => `
    <tr>
      <td class="rank">${i + 1}</td>
      <td>${escapeHTML(r.product.title)}</td>
      <td style="text-align:right;white-space:nowrap">${fmt(r.product.price_pkr)}</td>
      <td class="clicks">${r.clicks}</td>
    </tr>`).join("");

  document.getElementById("adminEmpty").hidden = (data.total || 0) > 0;
}

document.getElementById("refreshBtn").addEventListener("click", renderAdmin);
document.getElementById("resetBtn").addEventListener("click", () => {
  if (confirm("Saare click counts zero kar dun? Ye wapas nahi aayenge.")) {
    localStorage.removeItem(CLICKS_KEY);
    renderAdmin();
  }
});

renderAdmin();
