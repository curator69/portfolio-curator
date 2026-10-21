# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio site (Next.js 14 App Router, TypeScript, Tailwind CSS). Deployed to Vercel at https://portfolio-curator.vercel.app.

## Commands

```bash
npm run dev      # start dev server
npm run build    # production build (postbuild runs next-sitemap to regenerate public/sitemap*.xml and robots.txt)
npm run start    # serve production build
npm run lint     # next lint (eslint-config-next core-web-vitals)
```

There is no test runner configured in this repo.

## Architecture

- **Routes** live under `app/` (App Router): `/` (home), `/about`, `/projects`, `/contact`, plus the `/api/contact` route handler. Each page sets its own `metadata` by spreading `defaultMetadata` from `metadata.ts` and overriding `title`/`alternates.canonical`.
- **Global chrome is client-rendered**, not part of `app/layout.tsx` directly: `app/layout.tsx` is a server component that wraps all pages in `components/home/client-layout.tsx` (`"use client"`), which renders `Navigation`, `HamburgerIcon`, `SocialButton`, and `Content` around `children`.
- **Slider-based nav state**: `store/useSlider.ts` is a Zustand store holding `slider: "navigation" | "socials" | null` and `openedBy`. Toggling the hamburger or social icon opens a slide-out panel; `Content` (`components/Content/Content.tsx`) reads `slider` and shifts/rounds itself via inline styles + SCSS module (`Content.module.scss`) to make room for whichever panel is open. `Navigation.tsx` conditionally renders nav links vs. social links based on `openedBy`, and clicking any link resets `slider` to `null`.
- **Styling is mixed**: Tailwind utility classes for most components, SCSS modules (`*.module.scss`) for a few animated/positioned pieces (`Navigation`, `Content`, `Home`), plus one bare `Hamburger.css`. shadcn/ui is configured (`components.json`, `lib/utils.ts` `cn()` helper) but no shadcn components are currently installed under `components/ui`.
- **Content is data-driven**: `data/projects.ts`, `data/experience.ts`, `data/skills.ts` export typed arrays consumed by `components/projects/ProjectsGrid.tsx` and `components/about/*`. Project images are static imports (`StaticImageData`) from `public/images/`, not remote URLs — add new project images there and import them in `data/projects.ts`.
- **Contact form** (`components/contact/ContactForm.tsx`) posts JSON to `app/api/contact/route.ts`, which validates input, HTML-escapes it, and sends via Resend (`RESEND_API_KEY` env var) to the address hardcoded in the route.
- **SEO**: `metadata.ts` holds the single source of truth for default title/description/OG/Twitter metadata; `next-sitemap.config.js` drives sitemap/robots generation on `postbuild`, output to `public/`.
