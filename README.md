# Daily Deals PK — Daraz Affiliate Store (Static Code)

A standalone, deployable copy of the **Daily Deals PK** store: a mobile-first,
Daraz-style deals showcase for Daraz.pk affiliate products. Plain HTML, CSS and
vanilla JavaScript — **no build step, no dependencies, no server needed**.

This is a *showroom, not a shop*: visitors browse deals here and buy on Daraz
through each product's "Daraz par Kharido" button. Daraz handles payment,
delivery and returns; the store owner earns affiliate commission on confirmed
sales.

## Files

| File | What it is |
|---|---|
| `index.html` | The store (single page: home, categories, deals, my list, account, product pages) |
| `style.css` | All styling (Daraz orange `#f57224`, background `#f5f5f5`) |
| `app.js` | Store logic: rendering, search, filters, wishlist, countdown, click tracking |
| `products.js` | **Site config + all product data** — the file you will edit most |
| `admin.html` + `admin.js` | Super Admin page: which products get the most Buy clicks |

## How to run

- **Quick look:** just open `index.html` in a browser.
- **Proper hosting (recommended):** upload all files in this folder to any
  static host — GitHub Pages, Netlify, Vercel, Cloudflare Pages, or normal
  web hosting — keeping them in the same folder. Then open your domain.
  (Hosting over https is better than `file://` because browsers keep
  localStorage data — wishlist and click stats — reliably per site address.)

GitHub repo this code is made for:
https://github.com/softwearengineermanagement-izza/daily-deals-pk

## Rename the brand

The store name **Daily Deals PK** is a temporary name and lives in **one
place**: the `SITE_CONFIG` block at the top of `products.js`.

```js
const SITE_CONFIG = {
  brand: "Daily Deals PK",   // <- change this one line
  ...
};
```

Header, footer, account page, admin page and the browser title all update
automatically. (For full SEO renaming, also update the `<title>` and meta
description text in `index.html`.)

## Add / edit products and paste YOUR affiliate links

All products live in the `PRODUCTS` list in `products.js`. Each product has:

- `title`, `price_pkr`, `old_price_pkr`, `discount_pct`
- `rating`, `sold_count` (as shown on the Daraz listing; use `null` if unknown)
- `category`: `home_kitchen`, `beauty`, `fashion`, `electronics`, `sports`, `other`
- `image_url`: a full `https://` image link, or `null` — with `null` the site
  shows a clean category-tinted placeholder instead of a photo
- `hook_line`: the short catchy line shown on the product page
- `daraz_url`: **the link the Buy buttons open**

**To earn commission, `daraz_url` must be your own affiliate link:**
in the Daraz Affiliate app/dashboard, open the product, tap the round
**"Earn"** button, copy the link, and paste it as that product's `daraz_url`
in `products.js`. Plain Daraz links show the product but earn nothing.

⚠️ Before any commission can be paid out, the bank account details in the
Daraz Affiliate account ("Fill now" banner in My Account) must be completed —
that step is done inside Daraz only, never in chat or email.

## Super Admin page

Open `admin.html` in the **same browser** where the store is used. Every click
on a product's **Buy Now / "Daraz par Kharido"** button is counted by `app.js`
in the browser's localStorage, and the admin page shows:

- Total Buy clicks and clicks today (with today's date)
- Per-product clicks, highest first — so the owner can see which products
  people are most interested in

Honest limit: these are *clicks on this device/browser only*, not confirmed
sales. **Confirmed sales and total commission are visible only in the Daraz
Affiliate dashboard, in the "Report" tab** — that is the final record of what
actually sold and what was earned. Commission is paid monthly by Daraz after
the return window, once bank details are complete.

## Notes

- Flash Sale countdown runs to midnight, Asia/Karachi time.
- The hero banner's "UP TO …% OFF" badge is calculated from the real largest
  discount in `products.js` — never typed by hand.
- Wishlist ("My List") is saved in the visitor's own browser (localStorage).
- Prices shown are the listing prices at the time the data was baked in
  (2026-12-01); the final price is always the one on Daraz.
