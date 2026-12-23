# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio site (Next.js 16 App Router, TypeScript, Tailwind CSS). Hosted on Vercel (Hobby plan) at https://portfolio-curator.vercel.app, which publishes from `main`. Every page is prerendered; only `/api/contact` runs on request, so keep it that way to stay within the plan's CPU limit.

## Commands

```bash
npm run dev      # dev server
npm run build    # production build
npm run start    # serve the production build locally
npm run lint     # eslint (flat config, eslint-config-next/core-web-vitals)
```

There is no test runner configured in this repo.

## Architecture

- **Routes**: Next.js App Router under `app/` — pages at `/`, `/about`, `/projects`, `/projects/[slug]`, `/contact`, plus the `/api/contact` route handler. `app/layout.tsx` is the root server component (imports `globals.css` and Geist Mono, sets metadata) and wraps pages in `components/home/client-layout.tsx`.
- **Client chrome**: `client-layout.tsx` (`"use client"`) renders `Navigation`, `HamburgerIcon`, `SocialButton` and `Content` around `children`, driven by the Zustand store `store/useSlider.ts` (`slider`, `openedBy`). `Content` is a fixed slab that slides aside with a CSS transform to reveal `Navigation` behind it. Its inner div is the page's scroll container (the window never scrolls), so scroll resets and scroll-linked effects must target that div. It is keyed by pathname to replay the `.page-enter` animation. Closed or covered areas are set `inert`. `Backdrop` draws a line pattern per pathname behind the scroll container, so pages must keep transparent backgrounds; home draws its own `ParticleField`. `components/home/PageTransition.tsx` wraps it all: it intercepts internal link clicks, covers the screen with a curtain, calls `router.push`, then lifts the curtain once the pathname changes while the page name flies onto the new page's `<h1>` (it must match the pathname, e.g. `PageHeader title="About"` on `/about`) (`data-hold` pauses entrance animations meanwhile). Links with `data-morph="<slug>"` skip the curtain and grow the project picture between list and page with a view transition instead. `scrollMemory.restore` in `Content.tsx` makes a navigation return to the saved scroll position.
- **Interactions**: `components/Content/usePageThrow.ts` lets the slab be dragged aside to open the menu; anything with its own drag needs `data-nodrag`. The scroll container is marked `data-scroller`. `components/about/pile.ts` is the physics behind the skill pills: they stay in their normal list layout and are only moved by transforms, and reduced motion gets the plain list. `components/projects/useStack.ts` shrinks the sticky project cards as they are covered (`scale`, not `transform`, which `.scroll-rise` owns). Dispatching `PULSE` (`Backdrop.tsx`) on window sends a bright wave through the page's lines. About's text and timeline are drawn by CSS scroll timelines in `globals.css`.
- **Playable diagrams**: Samyati, Ticketing and Greenlight pages show `components/projects/play/*` instead of the plain diagram; the list and the "Next" card keep the static one from `Diagrams.tsx`. They copy how the real projects behave (event names, rate limit), so keep them true. Steps advance on timers (`useTimers`), never on animation events, which don't fire with reduced motion.
- **Next project**: the card at the end of a project page is a `data-morph` link. The picture on top is marked `data-hero` so `morph()` can drop its `project-media` name first; two elements with one name silently cancel the transition.
- **Small moments**: `intro` on Home's `CrypticName` shows CURATOR for a second on a fresh load only. `components/contact/flyAway.ts` breaks a sent message into dots, after the server has accepted it.
- **Sky**: Home's background follows the time in Mumbai. `components/home/mumbaiSky.ts` turns a minute of the day into colours and a sun or moon position; `Sky.tsx` draws it and holds the clock's slider. Text sits on top at every hour, so keep the colours dark enough for 4.5:1 contrast. It's dimmed in CSS while the game is played.
- **Hidden game**: "Signal" is played on `ParticleField`'s own canvas (home and 404). `play()` in `components/home/play.ts` starts it: five clicks on the home logo, the blinking red dot, typing `play`, or the 404 button. `SignalGame.tsx` (score, controls) and `signal.ts` (rules and drawing, no DOM) are only downloaded then, and hook into the canvas loop through `Field.setLayer`. Not available with reduced motion.
- **Styling**: Tailwind utilities for most UI; SCSS modules for the animated chrome. Shared motion (`--ease`, `.rise`, `.page-enter`, `.scroll-rise`, view-transition timing and the reduced-motion override) lives in `app/globals.css`. The project filter animates with the View Transitions API.
- **Content**: `data/projects.ts` exports `featured` (large card plus a page at `/projects/<slug>`, slug = name in lower case with dashes) and `more` (compact list). A featured project's `visual` is a screenshot import or the name of a diagram in `components/projects/Diagrams.tsx`. `data/experience.ts` and `data/skills.ts` feed `components/about/*`. Images are static imports from `public/images/` and `public/icons/`.
- **Contact**: `components/contact/ContactForm.tsx` posts JSON to `app/api/contact/route.ts`, which drops bot submissions (hidden `website` field), validates and HTML-escapes input, and sends via Resend (`RESEND_API_KEY` env var) to a hardcoded recipient, with reply-to set to the sender. Submitting locally sends a real email. Social links and the displayed email live in `data/socials.ts`.
- **SEO**: every page builds its metadata with `pageMetadata()` from `metadata.ts` (Next replaces a parent's `openGraph` instead of merging it). `app/sitemap.ts` and `app/robots.ts` generate those files; the link preview image is `public/og.png`.
- **Site URL**: written once, as `siteUrl` in `metadata.ts`.
- **Resume**: `components/about/ResumeButtons.tsx` links to `public/Rushikesh_Khilari_Resume.pdf`; replace the file in place and keep the filename.

Config notes: path alias `@/*` (tsconfig), Prettier in `.prettierrc`.
