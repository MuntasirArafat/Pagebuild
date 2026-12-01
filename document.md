# Custom Domain Connection Guide

Skillpage automatically generates each user's live portfolio URL from your deployed domain and their claimed username (no custom proxy server or IP records needed).

---

## 1. How It Auto-Detects the Domain

In **Dashboard -> Domains** (`src/app/(dashboard)/domains/page.js`), the app automatically reads:
- **Origin**: `window.location.origin` (e.g. `http://localhost:3000` in local dev, or `https://yourdomain.com` in production).
- **Username**: The signed-in user's `username` (e.g. `muntasir.arafat`).

It builds the exact portfolio target automatically:
- Local example: `http://localhost:3000/muntasir.arafat`
- Production example: `https://skillpage.me/muntasir.arafat`

No environment variables (`NEXT_PUBLIC_CNAME_TARGET` or `NEXT_PUBLIC_APEX_IP`) or reverse-proxy servers are required.

---

## 2. User DNS / Domain Setup (Single Record)

Users connect their domain with a single record shown on `/domains`:

| Type | Name / Host | Value / Target | TTL |
| :--- | :--- | :--- | :--- |
| `CNAME` | `@` | `<auto-detected-origin>/<username>` *(e.g. `http://localhost:3000/muntasir.arafat`)* | Auto |

> **Tip for Cloudflare / Namecheap / GoDaddy DNS**: Standard DNS `CNAME` fields accept hostnames only (without `http://` or `/path`). If a DNS registrar blocks `/` inside a raw `CNAME` record, users can paste the exact `<origin>/<username>` URL into their registrar's **URL Redirect / Domain Forwarding** (`@ -> https://skillpage.me/<username>`) or **Cloudflare Redirect Rule** to forward their root domain straight to their portfolio URL.
