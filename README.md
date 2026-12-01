# Milano Pizza — Mile End

Customer PWA and admin tooling for the Milano Pizza concept site. The project has no build step: the customer portal is static HTML/CSS/JS, and the real admin portal is a small Express app.

## Projects

| Path | Purpose |
| --- | --- |
| `./` | Public customer portal, menu data, assets, service worker and PWA manifest |
| `admin/` | Express admin portal for menu editing, publishing and order management |

The customer portal is published with GitHub Pages at <https://bk-ops-spec.github.io/milano-pizza/>. The standalone preview admin is published at <https://bk-ops-spec.github.io/milano-pizza/admin/admin-local.html>. The full Express admin portal is a Node app and must be run locally or on a separate server; it cannot run on GitHub Pages.

## Quick start

### Customer portal

Open directly in a browser:

```text
file:///home/bsris/milano-pizza/index.html  # or ./index.html
```

The portal supports delivery/collection checkout, menu search, categories, deals, favourites, cart persistence, install prompts and offline shell caching.

### Local preview admin

Open directly in a browser:

```text
file:///home/bsris/milano-pizza/admin/admin-local.html  # or ./admin/admin-local.html
```

The preview admin is a standalone HTML page intended for `file://` use when loopback HTTP is unavailable. Its password is shown on the preview login screen. It can edit the customer menu, add products and deals, and view orders stored by the preview customer portal.

Preview data is stored in browser `localStorage`:

| Key | Contents |
| --- | --- |
| `milano-local-menu-v1` | Menu overrides and preview edits |
| `milano-orders-v1` | Preview customer orders |
| `milano-local-admin-v1` | Preview admin session |

To reset the preview, clear site data for the `file://` origin or run `localStorage.clear()` in the browser console.

### Real Express admin

```bash
cd admin
npm install
ADMIN_PASSWORD=change-me npm start
```

Then open:

```text
http://127.0.0.1:3001/admin/login
```

Configuration lives in `admin/config.js`:

| Variable | Default | Purpose |
| --- | --- | --- |
| `ADMIN_PORT` | `3001` | Admin HTTP port |
| `ADMIN_SOCKET` | empty | Optional Unix socket |
| `ADMIN_PASSWORD` | development default | Static admin password |
| `MILANO_PUBLIC_DIR` | `/home/bsris/milano-pizza` | Published customer directory |
| `ADMIN_DB_FILE` | `admin/data/admin.sqlite` | SQLite database file |
| `ADMIN_ORDER_RETENTION_MS` | `86400000` | Completed/cancelled order retention before automatic deletion |
| `BREVO_API_KEY` | empty | Brevo API key used to send order confirmations |
| `BREVO_SENDER_EMAIL` | empty | Verified Brevo sender email address |
| `BREVO_SENDER_NAME` | `Milano Pizza — Mile End` | Sender name shown on confirmation emails |
| `BREVO_REPLY_TO_EMAIL` | sender email | Reply-to address for confirmation emails |
| `BREVO_EMAIL_TIMEOUT_MS` | `5000` | Brevo request timeout in milliseconds |

Set a strong `ADMIN_PASSWORD` before exposing the admin portal. Register `BREVO_SENDER_EMAIL` as a verified sender in Brevo before sending confirmation emails.

## Features

- Dark, branded responsive layout with mobile tab bar and PWA install support.
- Data-driven menu in `js/menu-data.js`, including a dedicated `Deals` category.
- Preview admin menu edits sync instantly to the customer portal through `localStorage`.
- Favourites are derived from order history and start empty until products are ordered.
- Checkout supports delivery and collection with validation and admin order visibility.
- Meal deals ask for their required pizza, drink, dip and ice-cream choices before adding to the basket.
- Pizzas offer paid extra toppings; burgers offer a free-text customisation note for the kitchen.
- Customer logo and generated PWA icons use `assets/Milano Pizza Chef Logo.png`.
- Product images are sourced from Milano Pizza's live site; products without a matching site image use an empty `img` value and render fallback artwork.
- Service worker shell cached as `milano-shell-v4`.
- Admin can delete products or mark them not available; both changes publish to the customer menu immediately and unavailable items cannot be ordered.
- Completed and cancelled orders are deleted automatically after 24 hours.
- New customer orders raise live alerts in the admin portal, with optional desktop notifications when permission is granted.
- Order confirmations are emailed through Brevo when an API key and verified sender are configured.

## Tests

Run the Express admin suite:

```bash
npm test --prefix admin
```

Check the customer JavaScript syntax:

```bash
node --check js/app.js
node --check js/menu-data.js
```

Browser QA scripts used during development live outside the repository under `/tmp/milano-test`; they are not required to run the site.

## Notes

- The customer portal is a concept/demo site and is not affiliated with any other brand.
- Loopback HTTP may be blocked in some environments; use the standalone preview admin in that case.
- Live admin alerts and Brevo confirmation emails require the Express admin portal.
- Menu, prices and contact details are sourced from Milano Pizza — Mile End.
