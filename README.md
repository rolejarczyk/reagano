# reagano.com

Personal portfolio, venture showcase, and build-in-public dispatch site for Reagan Olejarczyk, built with **Next.js (App Router), React, TypeScript, Tailwind CSS v4, and Three.js**.

## Features

- **Non-scrolling 3D cinematic story homepage (`/`)**: Interactive Three.js architectural monolith and orbital lighting stage that smoothly cross-fades across 5 story chapters (`Intro`, `Craft`, `Ventures`, `Work`, `Connect`) via mouse wheel, keyboard arrows, touch swipe, or the bottom chapter rail.
- **Full Next.js App Router pages**:
  - `/` — Non-scrolling 3D story experience
  - `/work` — Filterable showcase of studio, interactive, and product builds
  - `/ventures` — Deep dive into Obros Web Design and independent startup work
  - `/dispatches` — Build-in-public updates paired with your X profile
  - `/contact` — Direct email copy, X link, and project inquiry draft
- **Cloudflare Pages ready**: Configured with `output: 'export'` in `next.config.ts` so `npm run build` generates a static `out/` directory ready for Cloudflare Pages (or Vercel).

## Customize Content & X Handle

Edit [`src/data/portfolio.ts`](src/data/portfolio.ts) to update:
- `SITE_CONFIG.xHandle` and `SITE_CONFIG.xUrl`
- `SITE_CONFIG.githubUrl` and `SITE_CONFIG.email`
- `VENTURES`, `PROJECTS`, and `DISPATCHES`

## Local Development

```bash
npm install
npm run dev
```

## Production Build (Cloudflare Pages)

- **Build command**: `npm run build`
- **Build output directory**: `out`
