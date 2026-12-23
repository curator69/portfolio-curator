"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { lightStyle, orbitron } from "./CrypticName";
import { scrollMemory } from "@/components/Content/Content";
import styles from "./PageTransition.module.scss";

const RIM = 0.035; // how far the bright edge runs ahead of the dark sheet
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

const easeInOut = (t: number) =>
  t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;

const tween = (duration: number, draw: (t: number) => void) =>
  new Promise<void>((done) => {
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(Math.max((now - start) / duration, 0), 1);
      draw(t);
      if (t < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });

// One moving edge, in a 100x100 box. It bows most mid-way and lands flat.
const edge = (t: number, side: "cover" | "lift") => {
  const p = easeInOut(Math.min(Math.max(t, 0), 1));
  const y = 100 - p * 100;
  const bow = Math.sin(p * Math.PI) * 32;
  return side === "cover"
    ? `M0 100 V${y} Q50 ${y - bow} 100 ${y} V100 Z`
    : `M0 0 V${y} Q50 ${y + bow} 100 ${y} V0 Z`;
};

// Catches clicks on internal links, covers the screen, changes page behind the
// curtain, then lifts it while the name flies into place as the page's title.
// Browser back/forward skip it and stay instant.
const PageTransition = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const rim = useRef<SVGPathElement>(null);
  const sheet = useRef<SVGPathElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const arrive = useRef<(() => void) | undefined>(undefined);
  const morphing = useRef(false);
  const [label, setLabel] = useState<string | null>(null);
  // Pauses the new page's entrance so it plays as the curtain lifts, not under it
  const [hold, setHold] = useState(false);

  useEffect(() => arrive.current?.(), [pathname]);

  // Moves the name onto the page's own title, then hands over to it.
  // Returns false when the page has no matching title (home).
  const land = (text: string) => {
    const label = name.current;
    const page = root.current?.querySelector<HTMLElement>(".page-enter");
    const title = page?.querySelector("h1");
    const first = title?.firstElementChild;
    if (
      !label ||
      !page ||
      !title ||
      !first ||
      title.getAttribute("aria-label")?.toLowerCase() !== text
    )
      return false;

    // The title arrives by flying in, so its own entrance is switched off
    page.style.animationName = "none";
    title
      .querySelectorAll<HTMLElement>(".letter-rise")
      .forEach((letter) => (letter.style.animationName = "none"));
    title.style.opacity = "0";

    const from = label.getBoundingClientRect();
    const to = first.getBoundingClientRect();
    const scale =
      parseFloat(getComputedStyle(title).fontSize) /
      parseFloat(getComputedStyle(label).fontSize);

    const flight = label.animate(
      {
        transform: [
          "none",
          `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${scale})`,
        ],
      },
      { duration: 420, easing: "cubic-bezier(0.5, 0, 0.15, 1)", fill: "both" }
    );

    // Everything under the title follows the curtain up
    const header = title.closest("header");
    for (let el = header?.nextElementSibling; el; el = el.nextElementSibling)
      el.animate(
        { opacity: [0, 1], transform: ["translateY(90px)", "none"] },
        { duration: 600, delay: 30, easing: EASE, fill: "backwards" }
      );

    return flight.finished.then(async () => {
      title.style.opacity = "";
      await label.animate({ opacity: [1, 0] }, { duration: 60, fill: "both" })
        .finished;
    });
  };

  const go = async (url: URL) => {
    const text = url.pathname.split("/").pop()?.replace(/-/g, " ") || "home";
    flushSync(() => {
      setLabel(text);
      setHold(true);
    });

    // The old page drifts up a little as it's covered, which adds depth
    const drift = root.current?.querySelector(".page-enter")?.animate(
      { transform: ["none", "translateY(-14vh)"] },
      {
        duration: 300,
        easing: "cubic-bezier(0.65, 0, 0.35, 1)",
        fill: "forwards",
      }
    );
    await tween(300, (t) => {
      rim.current?.setAttribute("d", edge(t * (1 + RIM), "cover"));
      sheet.current?.setAttribute("d", edge(t * (1 + RIM) - RIM, "cover"));
    });

    const arrived = new Promise<void>((done) => (arrive.current = done));
    router.push(url.pathname + url.search + url.hash);
    // Never stuck if a page fails to load
    await Promise.race([arrived, sleep(8000)]);
    // Still the old page: put it back where it was before showing it again
    if (location.pathname !== url.pathname) drift?.cancel();

    const landing =
      land(text) ||
      name.current?.animate(
        { transform: ["none", "translateY(-60vh)"], opacity: [1, 0] },
        { duration: 320, easing: "cubic-bezier(0.7, 0, 0.6, 1)", fill: "both" }
      ).finished;
    setTimeout(() => setHold(false), 80);

    await Promise.all([
      landing,
      tween(420, (t) => {
        sheet.current?.setAttribute("d", edge(t * (1 + RIM), "lift"));
        rim.current?.setAttribute("d", edge(t * (1 + RIM) - RIM, "lift"));
      }),
    ]);
    setLabel(null);
  };

  // Links with data-morph="<slug>" skip the curtain: the project's picture grows
  // from its card into the page, or shrinks back when returning to the list
  const morph = async (url: URL, slug: string) => {
    morphing.current = true;
    const card = () =>
      root.current?.querySelector<HTMLElement>(
        `[data-project="${slug}"] [data-media]`
      );
    const opening = card();
    if (opening) {
      // From one project to the next, the picture on top has this name already,
      // and two of them would cancel the animation
      const hero = root.current?.querySelector<HTMLElement>("[data-hero]");
      if (hero) hero.style.viewTransitionName = "none";
      opening.style.viewTransitionName = "project-media";
    } else scrollMemory.restore = true;

    try {
      const transition = document.startViewTransition(async () => {
        const arrived = new Promise<void>((done) => (arrive.current = done));
        router.push(url.pathname);
        await Promise.race([arrived, sleep(3000)]);
        const page = root.current?.querySelector<HTMLElement>(".page-enter");
        if (page) page.style.animationName = "none";
        const closing = !opening && card();
        if (closing) closing.style.viewTransitionName = "project-media";
      });
      transition.ready.catch(() => {}); // skipped: the page still changes
      await transition.finished;
    } catch {
      // Same here: only the animation was lost
    } finally {
      const media = card();
      if (media) media.style.viewTransitionName = "";
      morphing.current = false;
    }
  };

  const onClickCapture = (e: React.MouseEvent) => {
    const link = (e.target as Element).closest("a");
    if (
      !link ||
      link.target ||
      link.hasAttribute("download") ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname === pathname) return;

    e.preventDefault(); // next/link sees this and leaves the navigation to us
    if (label !== null || morphing.current) return;
    if (link.dataset.morph && "startViewTransition" in document)
      morph(url, link.dataset.morph);
    else go(url);
  };

  return (
    <div
      ref={root}
      onClickCapture={onClickCapture}
      data-hold={hold || undefined}
    >
      {children}
      {label !== null && (
        <div aria-hidden="true" className={styles.curtain}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <radialGradient
              id="curtain"
              gradientUnits="userSpaceOnUse"
              cx="50"
              cy="50"
              r="75"
            >
              <stop stopColor="#0a4532" />
              <stop offset="1" stopColor="#031c15" />
            </radialGradient>
            <path ref={rim} fill="#34d399" />
            <path ref={sheet} fill="url(#curtain)" />
          </svg>
          <div
            ref={name}
            className={`${styles.name} ${orbitron.className}`}
            style={{ fontSize: `min(11vw, 9rem, ${100 / label.length}vw)` }}
          >
            {[...label.replace(/ /g, "\u00a0")].map((char, index) => (
              <span key={index} className={styles.letter}>
                <span
                  style={{
                    ...lightStyle(index, label.length),
                    animationDelay: `${0.06 + index * 0.012}s`,
                  }}
                >
                  {char}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PageTransition;
