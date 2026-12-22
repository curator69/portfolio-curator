# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio site (Next.js 16 App Router, TypeScript, Tailwind CSS). Being moved from Vercel (https://portfolio-curator.vercel.app) to Netlify; build settings are in `netlify.toml` (`npm run build`, publish `.next`, Node version pinned there).

## Commands

```bash
npm run dev      # dev server
npm run build    # production build; postbuild runs next-sitemap to regenerate public/sitemap*.xml and robots.txt
npm run start    # serve the production build locally
npm run lint     # eslint (flat config, eslint-config-next/core-web-vitals)
```

There is no test runner configured in this repo.

## Architecture

- **Routes**: Next.js App Router under `app/` — pages at `/`, `/about`, `/projects`, `/contact`, plus the `/api/contact` route handler. Each page exports its own `metadata` (title, canonical); only `app/page.tsx` spreads `defaultMetadata` from `metadata.ts`, the others inherit it from the root layout. `app/layout.tsx` is the root server component (imports `globals.css` and Geist Mono, sets metadata) and wraps pages in `components/home/client-layout.tsx`.
- **Client chrome**: `client-layout.tsx` (`"use client"`) renders `Navigation`, `HamburgerIcon`, `SocialButton` and `Content` around `children`, driven by the Zustand store `store/useSlider.ts` (`slider`, `openedBy`). `Content` is a fixed slab that slides aside with a CSS transform to reveal `Navigation` behind it. Its inner div is the page's scroll container (the window never scrolls), so scroll resets and scroll-linked effects must target that div. It is keyed by pathname to replay the `.page-enter` animation. Closed or covered areas are set `inert`. `Backdrop` draws a line pattern per pathname behind the scroll container, so pages must keep transparent backgrounds; home draws its own `ParticleField`. `components/home/PageTransition.tsx` wraps it all: it intercepts internal link clicks, covers the screen with a curtain, calls `router.push`, then lifts the curtain once the pathname changes while the page name flies onto the new page's `<h1>` (it must match the pathname, e.g. `PageHeader title="About"` on `/about`) (`data-hold` pauses entrance animations meanwhile).
- **Styling**: Tailwind utilities for most UI; SCSS modules for the animated chrome. Shared motion (`--ease`, `.rise`, `.page-enter`, `.scroll-rise`, view-transition timing and the reduced-motion override) lives in `app/globals.css`. The project filter animates with the View Transitions API. shadcn/ui is configured but no components are installed.
- **Content**: `data/projects.ts`, `data/experience.ts`, `data/skills.ts` export typed arrays consumed by `components/projects/ProjectsGrid.tsx` and `components/about/*`. Project images are static imports (`StaticImageData`) from `public/images/` — add images there and import them in `data/projects.ts`. Experience icons live in `public/icons/experience`.
- **Contact**: `components/contact/ContactForm.tsx` posts JSON to `app/api/contact/route.ts`, which drops bot submissions (hidden `website` field), validates and HTML-escapes input, and sends via Resend (`RESEND_API_KEY` env var) to a hardcoded recipient, with reply-to set to the sender. Submitting locally sends a real email. Social links and the displayed email live in `data/socials.ts`.
- **SEO**: `metadata.ts` is the single source of truth for default title/description/OG/Twitter metadata; `next-sitemap.config.js` runs on `postbuild`, outputting `public/sitemap*.xml` and `public/robots.txt`.
- **Hardcoded site URL**: `https://portfolio-curator.vercel.app` is repeated in `metadata.ts`, `next-sitemap.config.js`, and each page's `alternates.canonical` (`app/page.tsx`, `app/*/page.tsx`). A domain change, such as the Netlify move, means updating all of them.
- **Resume**: `components/about/DownloadResumeBtn.tsx` links to `public/Rushikesh_Khilari_Resume.pdf`; replace the file in place and keep the filename.

Config notes: path alias `@/*` (tsconfig), Prettier in `.prettierrc`.
