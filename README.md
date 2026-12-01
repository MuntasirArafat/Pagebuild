<div align="center">
  <img src="./public/brand-logo.png#gh-dark-mode-only" alt="pagebuild Logo" width="240" />
  <img src="./public/brand-logo-light.png#gh-light-mode-only" alt="pagebuild Logo" width="240" />

  <h3>Open-Source Developer &amp; Creator Portfolio Platform with Real-Time Analytics</h3>

  <p>
    Launch a clean developer portfolio in minutes — complete with 5 curated themes, a drag-and-drop visual builder, live traffic &amp; click insights, custom domains, and 𝕏 milestone cards.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16.4-000000?style=flat-square&logo=next.js&logoColor=white" alt="Next.js 16.4" />
    <img src="https://img.shields.io/badge/React-19.3-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19.3" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/Auth-NextAuth.js-7C3AED?style=flat-square" alt="NextAuth.js" />
    <img src="https://img.shields.io/badge/Storage-Cloudflare_R2-F38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare R2" />
    <img src="https://img.shields.io/badge/Email-Mailflash-10B981?style=flat-square" alt="Mailflash" />
    <a href="https://github.com/MuntasirArafat/Pagebuild/releases"><img src="https://img.shields.io/badge/Releases-GitHub-181717?style=flat-square&logo=github&logoColor=white" alt="Releases" /></a>
    <a href="https://github.com/users/MuntasirArafat/packages?repo_name=Pagebuild"><img src="https://img.shields.io/badge/Packages-Docker_GHCR-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker Packages" /></a>
  </p>

  <br />

  <img src="./pagebuild-banner.gif" alt="Pagebuild Dashboard & Portfolio Preview" width="100%" />
</div>

---

## Overview

**Pagebuild** is an open-source, full-stack portfolio builder designed for developers, indie makers, designers, and researchers. Claim your handle (`pagebuild.me/username`), showcase featured projects, tech stack skills, and CV work history, switch themes with one click, and track visitor sources and 14-day click trends from a dark-mode analytics dashboard.

---

## Core Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>5 Curated Themes + Visual Builder</h3>
      <p>Switch between 5 built-in portfolio themes in one click or design your own layout using the 3-pane drag-and-drop visual builder with media uploads, newsletter capture, and sandboxed custom HTML blocks.</p>
    </td>
    <td width="50%" valign="top">
      <h3>Real-Time Analytics &amp; Insights</h3>
      <p>Track daily, monthly, and yearly views, top referrers, social link clicks, and 14-day rolling 3-day average click charts per project — plus one-click <strong>Share on 𝕏</strong> milestone cards.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>Dynamic SEO &amp; Social Cards</h3>
      <p>Server-side rendered (<code>SSR</code>) public profiles with JSON-LD structured data, circular user-avatar favicons, dynamic Open Graph images, <code>sitemap.xml</code>, and <code>robots.txt</code>.</p>
    </td>
    <td width="50%" valign="top">
      <h3>Custom Domains &amp; Privacy</h3>
      <p>Connect custom domains with DNS verification, toggle featured projects, upload custom OG images, enable bcrypt-protected portfolio passwords, and send Monday analytics digests.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>Production-Hardened Security</h3>
      <p>NextAuth.js (Credentials + Google + GitHub OAuth with verified email protection), magic-byte validated Cloudflare R2 uploads, and per-IP sliding-window rate limiting.</p>
    </td>
    <td width="50%" valign="top">
      <h3>Built for Speed &amp; Scale</h3>
      <p>Powered by Next.js 16 App Router with Turbopack, Cache Components, Partial Prerendering, and MongoDB/Mongoose 9 for fast global delivery.</p>
    </td>
  </tr>
</table>

### Available Themes

| Theme | Style | Highlights |
| :--- | :--- | :--- |
| **Notion Clean** | Minimal workspace | `@tabler/icons-react`, underlined Skills &amp; Featured Projects tabs, light/dark toggle |
| **Maker Bento** | Two-column indie bento | MRR badge, upvoteable project cards, GitHub contribution heatmap |
| **Paper Mono** | Editorial single-column | Clean monospace/editorial typography with hairline dividers |
| **Obsidian Glow** | Dark-first spotlight | Glassmorphic cards with subtle radial glow |
| **Liquid Glass** | Frosted glass widgets | Dynamic Island header and light/dark wallpapers |
| **Custom Builder** | Drag-and-drop editor | Customizable grids, media uploads, lead capture &amp; custom HTML blocks |

---

## Tech Stack &amp; Frameworks

| Layer | Technology |
| :--- | :--- |
| **Framework** | [Next.js 16.4](https://nextjs.org/) (App Router, Turbopack, Cache Components, Partial Prerendering) |
| **UI &amp; Styling** | [React 19.3](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/) (`@base-ui/react`), [Motion](https://motion.dev/) |
| **Icons** | [`@tabler/icons-react`](https://tabler.io/icons), [`lucide-react`](https://lucide.dev/), [`react-icons`](https://react-icons.github.io/react-icons/) |
| **Database** | [MongoDB](https://www.mongodb.com/) &amp; [Mongoose 9](https://mongoosejs.com/) |
| **Authentication** | [NextAuth.js v4](https://next-auth.js.org/) (JWT sessions with 60s DB sync &amp; `sessionVersion` revocation) |
| **Object Storage** | [Cloudflare R2](https://developers.cloudflare.com/r2/) (`@aws-sdk/client-s3`) |
| **Transactional Email** | [Mailflash](https://www.npmjs.com/package/mailflash) (Email verification, password resets, weekly analytics digests) |

---

## License

Open Source — [AGPL-3.0 License](./LICENSE).
