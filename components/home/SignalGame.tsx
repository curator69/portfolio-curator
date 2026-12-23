"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSlider } from "@/store/useSlider";
import { orbitron } from "./CrypticName";
import type { Field } from "./ParticleField";
import { createGame, Game } from "./signal";

const BEST = "signal-best";

// Storage can be blocked, in which case the best score just isn't kept
const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST)) || 0;
  } catch {
    return 0;
  }
};
const saveBest = (score: number) => {
  try {
    localStorage.setItem(BEST, String(score));
  } catch {}
};

const keys: Record<string, [number, number]> = {
  arrowup: [0, -1],
  arrowdown: [0, 1],
  arrowleft: [-1, 0],
  arrowright: [1, 0],
  w: [0, -1],
  s: [0, 1],
  a: [-1, 0],
  d: [1, 0],
};

const button =
  "rounded-full border px-5 py-2.5 text-sm md:text-base transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400";

type Props = { field: Field; onExit: () => void };

// The hidden game's controls and score. The game itself is drawn by
// ParticleField, on the same canvas as the network.
const SignalGame = ({ field, onExit }: Props) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const heldRef = useRef(new Set<string>()); // keys being pressed
  const againRef = useRef<HTMLButtonElement>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(readBest);
  const [over, setOver] = useState(false);
  const [ready, setReady] = useState(false); // the result's buttons work
  const [record, setRecord] = useState(false);
  const [hint, setHint] = useState(true);
  const slider = useSlider((state) => state.slider);

  const start = useCallback(() => {
    const game = createGame(field.pointer(), field.width(), field.height());
    gameRef.current = game;
    field.setLayer({
      step: (dt, width, height) => {
        // Keys pull the spark along by keeping its target ahead of it
        const held = heldRef.current;
        if (held.size) {
          let x = 0;
          let y = 0;
          for (const key of held) {
            x += keys[key][0];
            y += keys[key][1];
          }
          const size = Math.hypot(x, y) || 1;
          game.target.x = game.spark.x + (x / size) * 90;
          game.target.y = game.spark.y + (y / size) * 90;
        }
        const event = game.step(dt, width, height);
        if (event === "collected") {
          field.ripple(game.spark.x, game.spark.y, 0.12);
          setScore(game.score);
          if (game.score > 1) setHint(false);
        }
        if (event === "caught") {
          field.ripple(game.spark.x, game.spark.y, 1);
          const beaten = game.score > readBest();
          if (beaten) saveBest(game.score);
          setRecord(beaten);
          setBest(readBest() || game.score);
          setHint(false);
          setOver(true);
        }
        return game.over ? null : game.spark;
      },
      draw: game.draw,
    });
  }, [field]);

  const push = () => {
    const game = gameRef.current;
    if (game?.push()) field.ripple(game.spark.x, game.spark.y, 0.7);
  };

  const restart = () => {
    setScore(0);
    setOver(false);
    setReady(false);
    setRecord(false);
    start();
    rootRef.current?.focus();
  };

  // The page fades back and can't be used while playing
  useEffect(() => {
    const root = rootRef.current!;
    const before = document.activeElement as HTMLElement | null;
    const page = [...root.parentElement!.children].filter(
      (el): el is HTMLElement =>
        el !== root && el instanceof HTMLElement && !el.ariaHidden
    );
    for (const el of page) {
      el.inert = true;
      el.style.transition = "opacity 0.7s";
      el.style.opacity = "0";
    }
    start();
    root.focus();
    return () => {
      field.setLayer(null);
      for (const el of page) {
        el.inert = false;
        el.style.opacity = "";
      }
      before?.focus?.({ preventScroll: true });
    };
  }, [field, start]);

  // Opening the menu leaves the game
  useEffect(() => {
    if (slider) onExit();
  }, [slider, onExit]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (e.type === "keyup") {
        heldRef.current.delete(key);
      } else if (key === "escape") {
        onExit();
      } else if (keys[key]) {
        e.preventDefault();
        heldRef.current.add(key);
      } else if (key === " " && !(e.target as Element).closest("button")) {
        e.preventDefault();
        push();
      }
    };
    const onBlur = () => heldRef.current.clear();
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", onBlur);
    };
  });

  // The name stays faintly behind the game, but not behind the result
  useEffect(() => {
    const page = rootRef.current?.parentElement?.querySelector("article");
    if (page) page.style.opacity = over ? "0" : "0.08";
  }, [over]);

  // Late enough that a last frantic click or press doesn't skip the result
  useEffect(() => {
    if (!over) return;
    const timer = setTimeout(() => {
      setReady(true);
      againRef.current?.focus();
    }, 700);
    return () => clearTimeout(timer);
  }, [over]);

  // A mouse is followed. A finger steers from wherever it is, so it never
  // covers the spark; a tap, or a second finger, pushes.
  const finger = useRef<{ x: number; y: number; far: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest("button")) return;
    if (e.pointerType === "mouse" || !e.isPrimary) push();
    else finger.current = { x: e.clientX, y: e.clientY, far: 0 };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const game = gameRef.current;
    if (!game || !e.isPrimary) return;
    if (e.pointerType === "mouse") {
      const box = e.currentTarget.getBoundingClientRect();
      game.target.x = e.clientX - box.left;
      game.target.y = e.clientY - box.top;
    } else if (finger.current) {
      const dx = e.clientX - finger.current.x;
      const dy = e.clientY - finger.current.y;
      game.target.x += dx * 1.5;
      game.target.y += dy * 1.5;
      finger.current = {
        x: e.clientX,
        y: e.clientY,
        far: finger.current.far + Math.hypot(dx, dy),
      };
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!e.isPrimary || !finger.current) return;
    if (finger.current.far < 10) push();
    finger.current = null;
  };

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      role="application"
      aria-label="Signal, a small game. Steer with the arrow keys, push with space, leave with Escape."
      data-nodrag
      className={`absolute inset-0 z-10 select-none touch-none outline-none ${over ? "" : "cursor-none"}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (finger.current = null)}
    >
      {!over && (
        <button
          type="button"
          onClick={onExit}
          className={`${button} rise absolute bottom-6 left-6 border-white/25 text-gray-200 hover:border-emerald-400 hover:text-white cursor-pointer`}
        >
          Exit
        </button>
      )}

      {!over && (
        <p
          aria-label={`Score ${score}`}
          className={`${orbitron.className} rise pointer-events-none absolute top-6 inset-x-0 text-center text-4xl md:text-5xl text-white tabular-nums`}
        >
          {score}
        </p>
      )}

      <p
        className={`pointer-events-none absolute inset-x-6 bottom-24 text-center text-sm md:text-base text-gray-200 text-balance transition-opacity duration-700 ${hint ? "" : "opacity-0"}`}
      >
        Collect the <span className="text-emerald-400">green signals</span> and
        keep away from the <span className="text-rose-400">red glitches</span>.{" "}
        <span className="[@media(pointer:coarse)]:hidden">
          Click to push them back when your ring is full.
        </span>
        <span className="hidden [@media(pointer:coarse)]:inline">
          Drag to move. Tap to push them back when your ring is full.
        </span>
      </p>

      {over && (
        <div className="rise absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <div role="status">
            <p className="text-gray-300 md:text-xl">
              {record ? "A new best" : "A glitch caught you"}
            </p>
            <p
              className={`${orbitron.className} mt-3 text-8xl md:text-9xl leading-none text-white`}
            >
              {score}
            </p>
            <p className="mt-4 text-sm md:text-base text-gray-400">
              {score === 1 ? "signal" : "signals"} collected
              {!record && best > 0 && `. Your best is ${best}.`}
            </p>
          </div>
          <div
            className={`mt-9 flex gap-3 sm:gap-4 ${ready ? "" : "pointer-events-none"}`}
          >
            <button
              ref={againRef}
              type="button"
              onClick={restart}
              className={`${button} border-emerald-400 bg-emerald-400 text-black hover:bg-white`}
            >
              Play again
            </button>
            <button
              type="button"
              onClick={onExit}
              className={`${button} border-white/25 text-white hover:border-emerald-400`}
            >
              Exit
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SignalGame;
