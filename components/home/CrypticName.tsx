"use client";

import { useEffect, useRef } from "react";
import { Orbitron } from "next/font/google";

export const orbitron = Orbitron({
  subsets: ["latin"],
  weight: "700",
});

// One letter's slice of the metallic light that runs across a whole word
export const lightStyle = (index: number, length: number) => ({
  backgroundImage:
    "linear-gradient(90deg, #5b6472 calc(var(--light, 50%) - 48%), #fff var(--light, 50%), #5b6472 calc(var(--light, 50%) + 48%))",
  backgroundSize: `${length * 100}% 100%`,
  backgroundPosition: `${(index / (length - 1)) * 100}% 0`,
});

const crypticChars = "ABCDEFGHKLMNPRSTUVXYZ0123456789#$%&*+=?/";

interface CrypticNameProps {
  text: string;
  intro?: string; // another name, shown first when the site opens here
  className?: string;
}

const CrypticName = ({ text, intro, className = "" }: CrypticNameProps) => {
  const nameRef = useRef<HTMLHeadingElement>(null);
  const timers = useRef(new Map<HTMLElement, ReturnType<typeof setInterval>>());

  useEffect(() => {
    const running = timers.current;
    return () => running.forEach((timer) => clearInterval(timer));
  }, []);

  // A light passes over the letters: it sweeps in on load, then follows the
  // cursor. --light is its position across the name, in %.
  useEffect(() => {
    const name = nameRef.current;
    if (!name || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    let light = -40;
    let target = 50;
    let frame = 0;
    let last = performance.now();

    const move = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      light += (target - light) * (1 - Math.pow(0.955, dt));
      const settled = Math.abs(target - light) < 0.05;
      name.style.setProperty("--light", `${light.toFixed(2)}%`);
      frame = settled ? 0 : requestAnimationFrame(move);
    };
    const aim = (to: number) => {
      target = to;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(move);
    };
    const onMove = (e: PointerEvent) => {
      const box = name.getBoundingClientRect();
      const at = ((e.clientX - box.left) / box.width) * 100;
      aim(Math.min(110, Math.max(-10, at)));
    };
    const onLeave = () => aim(50);

    aim(50);
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Writes to the DOM directly: the text never changes in React, so there's
  // nothing to re-render while a letter scrambles.
  const scramble = (el: HTMLElement, original: string, steps = 8) => {
    if (
      timers.current.has(el) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    el.style.width = `${el.offsetWidth}px`; // stops neighbours from jumping
    let step = 0;
    const timer = setInterval(() => {
      if (++step > steps) {
        clearInterval(timer);
        timers.current.delete(el);
        el.textContent = original;
        el.style.width = "";
        return;
      }
      el.textContent =
        crypticChars[Math.floor(Math.random() * crypticChars.length)];
    }, 55);
    timers.current.set(el, timer);
  };

  // When the intro name goes, the letters behind it scramble into the real one
  useEffect(() => {
    const [first] =
      nameRef.current?.querySelector(".intro")?.getAnimations() ?? [];
    if (!first) return; // not the landing page, reduced motion, or already over
    let left = false;
    first.finished
      .then(() => {
        if (left) return;
        nameRef
          .current!.querySelectorAll<HTMLElement>("[data-char]")
          .forEach((el, i) => scramble(el, el.dataset.char!, 5 + i * 2));
      })
      .catch(() => {}); // cancelled by leaving the page
    return () => {
      left = true;
    };
  }, []);

  return (
    <h1
      ref={nameRef}
      aria-label={text}
      className={`relative ${className} ${orbitron.className} tracking-tight whitespace-nowrap`}
    >
      {intro && (
        <span aria-hidden="true" className="intro absolute inset-0 text-center">
          {[...intro].map((char, index) => (
            <span
              key={index}
              className="inline-block bg-clip-text text-transparent"
              style={lightStyle(index, intro.length)}
            >
              {char}
            </span>
          ))}
        </span>
      )}
      {[...text.replace(/ /g, "\u00a0")].map((char, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom"
          onPointerEnter={(e) =>
            scramble(e.currentTarget.firstElementChild as HTMLElement, char)
          }
        >
          {/* Each letter carries its own slice of the gradient, because
              background-clip breaks when a child of the clipped text moves */}
          <span
            data-char={char}
            className="letter-rise inline-block text-center bg-clip-text text-transparent transition-colors duration-500 hover:text-emerald-400"
            style={{
              ...lightStyle(index, text.length),
              animationDelay: `${index * 0.045}s`,
            }}
          >
            {char}
          </span>
        </span>
      ))}
    </h1>
  );
};

export default CrypticName;
