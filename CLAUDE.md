# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio site (Next.js 14 App Router, TypeScript, Tailwind CSS). Being moved from Vercel (https://portfolio-curator.vercel.app) to Netlify; build settings are in `netlify.toml` (`npm run build`, publish `.next`, Node version pinned there).

## Commands

```bash
npm run dev      # dev server
npm run build    # production build; postbuild runs next-sitemap to regenerate public/sitemap*.xml and robots.txt
npm run start    # serve the production build locally
npm run lint     # eslint with eslint-config-next/core-web-vitals
```

There is no test runner configured in this repo.

## Architecture

- **Routes**: Next.js App Router under `app/` — pages at `/`, `/about`, `/projects`, `/contact`, plus the `/api/contact` route handler. Each page (`app/about/page.tsx`, `app/contact/page.tsx`, `app/projects/page.tsx`) exports `metadata` by spreading `defaultMetadata` from `metadata.ts` and overriding `title`/`alternates.canonical`. `app/layout.tsx` is the root server component (imports `globals.css` and Geist Mono, sets metadata) and wraps pages in `components/home/client-layout.tsx`.
- **Client chrome**: `client-layout.tsx` (`"use client"`) holds the slide-out shell — `Navigation`, `HamburgerIcon`, `SocialButton`, and `Content` — around `children`. It consumes the Zustand store `store/useSlider.ts` (`slider: "navigation" | "socials" | null`, `openedBy`). `Content` shifts/rounds itself via inline styles plus `Content.module.scss`; `Navigation` renders nav links vs. social links based on `openedBy`; clicking any link resets `slider` to `null`.
- **Styling**: Tailwind utility classes for most UI; SCSS modules (`Navigation.module.scss`, `SocialButton.module.scss`, `Content.module.scss`) for the animated chrome, plus `Hamburger.css` for the hamburger icon. `tailwind.config.ts` uses `darkMode: class` and shadcn-style CSS variables; `lib/utils.ts` exports `cn()` (clsx + tailwind-merge). shadcn/ui is configured in `components.json` but no shadcn components are installed under `components/ui`.
- **Content**: `data/projects.ts`, `data/experience.ts`, `data/skills.ts` export typed arrays consumed by `components/projects/ProjectsGrid.tsx` and `components/about/*`. Project images are static imports (`StaticImageData`) from `public/images/` — add images there and import them in `data/projects.ts`. Experience icons live in `public/icons/experience`.
- **Contact**: `components/contact/ContactForm.tsx` posts JSON to `app/api/contact/route.ts`, which validates input, HTML-escapes it, and sends via Resend (`RESEND_API_KEY` env var) to a hardcoded recipient address.
- **SEO**: `metadata.ts` is the single source of truth for default title/description/OG/Twitter metadata; `next-sitemap.config.js` runs on `postbuild`, outputting `public/sitemap*.xml` and `public/robots.txt`.
- **Hardcoded site URL**: `https://portfolio-curator.vercel.app` is repeated in `metadata.ts`, `next-sitemap.config.js`, and each page's `alternates.canonical` (`app/page.tsx`, `app/*/page.tsx`). A domain change, such as the Netlify move, means updating all of them.
- **Resume**: `components/about/DownloadResumeBtn.tsx` links to `public/Rushikesh_Khilari_Resume.pdf`; replace the file in place and keep the filename.

Config notes: path alias `@/*` (tsconfig), Prettier in `.prettierrc`.
