"use client";

import { ComponentType, useCallback, useEffect, useRef, useState } from "react";
import { useSlider } from "@/store/useSlider";
import { PLAY, play } from "./play";

const LINK = 130; // px between points that get joined
const REACH = 190; // px around the cursor that responds
const SPACING = 100; // px points try to keep between each other
const MARGIN = 150; // points wrap this far off screen (> LINK, so no line pops)

const WAVE_SPEED = 0.75; // px per ms that a ripple spreads
const WAVE_EDGE = 90; // px behind the ripple's front that still gets pushed
const SIGNALS = 7; // lights travelling along the lines at once

// </> as dots, in units of one gap between them
const SHAPE = [
  ...[3, 2, 1, 0, 1, 2, 3].map((x, i) => [x - 9, i - 3]),
  ...[-3, -2, -1, 0, 1, 2, 3].map((y) => [-y * 0.6, y]),
  ...[0, 1, 2, 3, 2, 1, 0].map((x, i) => [x + 6, i - 3]),
];

// What the hidden game (SignalGame) uses of the network while it's played
export type Layer = {
  // Runs every frame; returns where the network should reach to
  step: (
    dt: number,
    width: number,
    height: number
  ) => { x: number; y: number } | null;
  draw: (
    ctx: CanvasRenderingContext2D,
    dots: { sx: number; sy: number }[]
  ) => void;
};
export type Field = {
  width: () => number;
  height: () => number;
  pointer: () => { x: number; y: number };
  ripple: (x: number, y: number, force: number) => void;
  setLayer: (layer: Layer | null) => void;
};

let greeted = false;

const wrap = (value: number, size: number) => {
  const span = size + MARGIN * 2;
  return ((((value + MARGIN) % span) + span) % span) - MARGIN;
};

const ParticleField = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [game, setGame] = useState<{
    Game: ComponentType<{ field: Field; onExit: () => void }>;
    field: Field;
  } | null>(null);
  const exit = useCallback(() => setGame(null), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const area = canvas.parentElement;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    type Point = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      depth: number; // 0 far, 1 near: sets size, brightness and parallax
      sx: number; // where it's drawn, after parallax
      sy: number;
      on: number; // 0 until the opening ripple reaches it, then 1
      lit: number; // flash from a ripple or signal, fades to 0
    };
    let points: Point[] = [];
    let waves: { x: number; y: number; r: number; force: number }[] = [];
    let signals: { from: Point; to: Point; t: number; hops: number }[] = [];
    let opened = still;
    let shaped: Point[] = []; // points holding the </> while a button is hovered
    let gather = 0;
    let odd: Point | null = null; // the red dot that starts the game
    let oddShown = 0;
    // `x`/`y` chase the real cursor, which is what makes the movement feel soft
    const pointer = { tx: 0, ty: 0, x: 0, y: 0, power: 0, active: false };

    let layer: Layer | null = null;
    const field: Field = {
      width: () => width,
      height: () => height,
      pointer: () =>
        pointer.power > 0.1
          ? { x: pointer.x, y: pointer.y }
          : { x: width / 2, y: height / 2 },
      ripple: (x, y, force) => {
        waves.push({ x, y, r: 0, force });
        if (waves.length > 5) waves.shift();
      },
      setLayer: (to) => {
        layer = to;
      },
    };

    // Whether a dot is in clear view, at least `room` px from the text and edges
    const visible = (p: Point, room: number) => {
      const text = area?.querySelector("article");
      if (
        p.sx < room ||
        p.sx > width - room ||
        p.sy < 60 + room ||
        p.sy > height - 60 - room
      )
        return false;
      return (
        !text ||
        p.sx < text.offsetLeft - room ||
        p.sx > text.offsetLeft + text.offsetWidth + room ||
        p.sy < text.offsetTop - room ||
        p.sy > text.offsetTop + text.offsetHeight + room
      );
    };

    const neighbour = (p: Point, except?: Point) => {
      const near = points.filter(
        (q) =>
          q !== p &&
          q !== except &&
          q.on &&
          Math.hypot(q.x - p.x, q.y - p.y) < LINK * 0.9
      );
      return near[Math.floor(Math.random() * near.length)];
    };

    const draw = (time: number) => {
      const dt = Math.min((time - last) / 16.67, 3) || 1;
      last = time;
      const follow = 1 - Math.pow(0.92, dt);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;
      pointer.power += ((pointer.active ? 1 : 0) - pointer.power) * follow;
      if (layer) {
        const at = layer.step(dt, width, height);
        pointer.active = at !== null;
        if (at) {
          pointer.x = pointer.tx = at.x;
          pointer.y = pointer.ty = at.y;
          pointer.power = 1;
        }
        shaped = [];
        signals = [];
      }

      ctx.clearRect(0, 0, width, height);

      // The network switches on from the middle, once any page transition lifts
      if (!opened && !canvas.closest("[data-hold]")) {
        opened = true;
        waves.push({ x: width / 2, y: height / 2, r: 0, force: 0.35 });
      }
      for (const wave of waves) wave.r += WAVE_SPEED * 16.67 * dt;
      waves = waves.filter(
        (wave) => wave.r < Math.hypot(width, height) + MARGIN
      );

      if (pointer.power > 0.01) {
        const glow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          320
        );
        glow.addColorStop(0, `rgba(16, 185, 129, ${0.13 * pointer.power})`);
        glow.addColorStop(1, "rgba(16, 185, 129, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      // Points in the shape are eased to their place and left alone by the rest
      gather += ((shaped.length ? 1 : 0) - gather) * (1 - Math.pow(0.95, dt));
      const text = area?.querySelector("article");
      const gap = Math.min(15, width / 28);
      // Centred between the buttons and the bottom of the screen
      const below = text ? text.offsetTop + text.offsetHeight : height * 0.7;
      shaped.forEach((p, i) => {
        const pull = 1 - Math.pow(0.92, dt);
        p.x += (width / 2 + SHAPE[i][0] * gap - p.x) * pull;
        p.y += ((below + height) / 2 + SHAPE[i][1] * gap - p.y) * pull;
        p.sx = p.x;
        p.sy = p.y;
        p.vx = p.vy = 0;
        p.lit = Math.max(p.lit, 0.45 * gather);
        p.on = 1;
      });

      for (const p of points) {
        if (shaped.includes(p)) continue;
        // A slow current. It's the curl of a wave pattern, so it swirls but never
        // converges: any field with sinks would gather the points into knots.
        const a = p.x * 0.004 + time * 0.00009;
        const b = p.y * 0.005 - time * 0.00007;
        p.vx += -Math.sin(a) * Math.sin(b) * 0.009 * dt;
        p.vy += -Math.cos(a) * Math.cos(b) * 0.009 * dt;

        const dx = p.sx - pointer.x;
        const dy = p.sy - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < REACH && p !== odd) {
          const push = (1 - distance / REACH) ** 2 * 0.12 * pointer.power * dt;
          p.vx += (dx / distance) * push;
          p.vy += (dy / distance) * push;
        }

        p.lit *= Math.pow(0.965, dt);
        for (const wave of waves) {
          const wx = p.sx - wave.x;
          const wy = p.sy - wave.y;
          const away = Math.hypot(wx, wy) || 1;
          const behind = wave.r - away;
          if (behind < 0 || behind > WAVE_EDGE) continue;
          const strength = 1 - Math.min(away / 900, 0.8); // weaker further out
          p.on = 1;
          p.lit = Math.max(p.lit, strength);
          p.vx += (wx / away) * wave.force * strength * dt;
          p.vy += (wy / away) * wave.force * strength * dt;
        }

        // The red dot barely drifts, so it can be caught
        const drag = Math.pow(p === odd ? 0.85 : 0.975, dt);
        p.vx *= drag;
        p.vy *= drag;
        p.x = wrap(p.x + p.vx * dt, width);
        p.y = wrap(p.y + p.vy * dt, height);

        const shift = -0.05 * p.depth * pointer.power;
        p.sx = p.x + (pointer.x - width / 2) * shift;
        p.sy = p.y + (pointer.y - height / 2) * shift;
      }

      ctx.lineWidth = 0.8;
      const line = (
        x1: number,
        y1: number,
        x2: number,
        y2: number,
        alpha: number
      ) => {
        ctx.strokeStyle = `rgba(52, 211, 153, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        for (let j = i + 1; j < points.length; j++) {
          const q = points[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const squared = dx * dx + dy * dy;
          if (squared > LINK * LINK) continue;
          if (shaped.includes(p) || shaped.includes(q)) continue;
          const distance = Math.sqrt(squared) || 1;

          if (distance < SPACING) {
            const push = (1 - distance / SPACING) * 0.02 * dt;
            p.vx += (dx / distance) * push;
            p.vy += (dy / distance) * push;
            q.vx -= (dx / distance) * push;
            q.vy -= (dy / distance) * push;
          }

          line(
            p.sx,
            p.sy,
            q.sx,
            q.sy,
            (0.4 + 0.6 * Math.max(p.lit, q.lit)) *
              (1 - distance / LINK) *
              Math.min(p.on, q.on)
          );
        }

        // Nearby points reach for the cursor
        const reach = Math.hypot(p.sx - pointer.x, p.sy - pointer.y);
        if (reach < REACH)
          line(
            p.sx,
            p.sy,
            pointer.x,
            pointer.y,
            0.45 * (1 - reach / REACH) * pointer.power * p.on
          );
      }

      // Signals hop from point to point along the lines, lighting each they reach
      if (
        opened &&
        !layer &&
        signals.length < SIGNALS &&
        Math.random() < 0.03 * dt
      ) {
        const from = points[Math.floor(Math.random() * points.length)];
        const to = from.on && neighbour(from);
        if (to) signals.push({ from, to, t: 0, hops: 6 });
      }
      signals = signals.filter((s) => {
        const length = Math.hypot(s.to.x - s.from.x, s.to.y - s.from.y);
        if (length > LINK) return false; // the line broke, or a point wrapped
        s.t += (2.2 * dt) / Math.max(length, 30);
        const head = Math.min(s.t, 1);
        const tail = Math.max(s.t - 0.4, 0);
        const at = (t: number): [number, number] => [
          s.from.sx + (s.to.sx - s.from.sx) * t,
          s.from.sy + (s.to.sy - s.from.sy) * t,
        ];
        const trail = ctx.createLinearGradient(...at(tail), ...at(head));
        trail.addColorStop(0, "rgba(167, 243, 208, 0)");
        trail.addColorStop(1, "rgba(167, 243, 208, 0.95)");
        ctx.strokeStyle = trail;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(...at(tail));
        ctx.lineTo(...at(head));
        ctx.stroke();
        if (s.t < 1) return true;

        s.to.lit = Math.max(s.to.lit, 0.8);
        const next = s.hops > 0 && neighbour(s.to, s.from);
        if (!next) return false;
        Object.assign(s, { from: s.to, to: next, t: 0, hops: s.hops - 1 });
        return true;
      });

      for (const p of points) {
        if (p.lit > 0.05) {
          ctx.fillStyle = `rgba(52, 211, 153, ${0.18 * p.lit})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 4 + p.lit * 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(52, 211, 153, ${(0.35 + p.depth * 0.6) * p.on})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 0.7 + p.depth * 1.6 + p.lit, 0, Math.PI * 2);
        ctx.fill();
      }

      if (layer) {
        odd = null;
        layer.draw(ctx, points);
      } else if (opened && !still) {
        if (odd ? !visible(odd, 5) : !waves.length) {
          const free = points.filter(
            (p) => p.on && !shaped.includes(p) && visible(p, 45)
          );
          odd = free[Math.floor(Math.random() * free.length)] ?? null;
          oddShown = 0;
        }
        if (odd) {
          odd.depth *= Math.pow(0.96, dt); // so it stops shifting with the cursor
          oddShown = Math.min(oddShown + dt / 90, 1);
          const blink = (0.7 + 0.3 * Math.sin(time * 0.004)) * oddShown;
          for (const [r, alpha] of [
            [11, 0.2],
            [3.6, 1],
          ]) {
            ctx.fillStyle = `rgba(251, 113, 133, ${alpha * blink})`;
            ctx.beginPath();
            ctx.arc(odd.sx, odd.sy, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (!still) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const oldWidth = width;
      const oldHeight = height;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      if (points.length) {
        for (const p of points) {
          p.x *= width / oldWidth;
          p.y *= height / oldHeight;
        }
      } else {
        // One point per cell of a loose grid: random, but evenly spread
        const cell = Math.max(125, Math.sqrt((width * height) / 90));
        for (let y = -MARGIN; y < height + MARGIN; y += cell)
          for (let x = -MARGIN; x < width + MARGIN; x += cell) {
            const px = x + Math.random() * cell;
            const py = y + Math.random() * cell;
            points.push({
              x: px,
              y: py,
              sx: px,
              sy: py,
              vx: 0,
              vy: 0,
              depth: Math.random(),
              on: still ? 1 : 0,
              lit: 0,
            });
          }
      }
      if (still) draw(0);
    };

    const onOdd = (e: PointerEvent, box: DOMRect) =>
      odd !== null &&
      Math.hypot(
        odd.sx - (e.clientX - box.left),
        odd.sy - (e.clientY - box.top)
      ) < (e.pointerType === "mouse" ? 22 : 32);

    const onMove = (e: PointerEvent) => {
      if (layer) return;
      const box = canvas.getBoundingClientRect();
      if (area) area.style.cursor = onOdd(e, box) ? "pointer" : "";
      pointer.tx = e.clientX - box.left;
      pointer.ty = e.clientY - box.top;
      if (!pointer.active && pointer.power < 0.05) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
      pointer.active = true;
    };
    const onLeave = () => {
      if (layer) return;
      pointer.active = false;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") onLeave();
    };

    // Click or tap empty space to send a ripple through the network
    const onDown = (e: PointerEvent) => {
      if (layer || (e.target as Element).closest("a, button, input")) return;
      const box = canvas.getBoundingClientRect();
      if (onOdd(e, box)) return play();
      field.ripple(e.clientX - box.left, e.clientY - box.top, 0.55);
    };

    // Hovering "See projects" pulls the nearest dots into a </>
    const onShape = (e: Event) => {
      if (still) return;
      if (e.type === "pointerleave") {
        // Let go with a little push, so they scatter instead of drifting off
        for (const p of shaped) {
          p.vx = (Math.random() - 0.5) * 5;
          p.vy = (Math.random() - 0.5) * 5;
        }
        shaped = [];
        return;
      }
      const from = (p: Point) =>
        Math.hypot(p.x - width / 2, p.y - height * 0.8);
      const free = points
        .filter((p) => p !== odd)
        .sort((a, b) => from(a) - from(b));
      // Give each place its nearest dot, so paths don't cross the whole screen
      if (free.length < SHAPE.length * 1.5) return;
      const pool = free.slice(0, SHAPE.length);
      shaped = SHAPE.map(([x]) => {
        pool.sort(
          (a, b) =>
            Math.abs(a.x - width / 2 - x * 15) -
            Math.abs(b.x - width / 2 - x * 15)
        );
        return pool.shift()!;
      });
    };
    // The hidden game, only downloaded once someone finds it
    let gone = false;
    const onPlay = async () => {
      if (area) area.style.cursor = "";
      const loaded = await import("./SignalGame").catch(() => null);
      if (loaded && !gone) setGame({ Game: loaded.default, field });
    };
    let typed = "";
    const onType = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || layer) return;
      if (useSlider.getState().slider) return;
      typed = (typed + e.key.toLowerCase()).slice(-4);
      if (typed === "play") play();
    };
    if (!still && !greeted) {
      greeted = true;
      console.log(
        "%cOne dot on this page isn't like the others. Click it, or type play.",
        "color: #34d399; font-size: 14px"
      );
    }

    const trigger = canvas.parentElement?.querySelector("[data-shape]");

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (!still) {
      frame = requestAnimationFrame(draw);
      trigger?.addEventListener("pointerenter", onShape);
      trigger?.addEventListener("pointerleave", onShape);
      area?.addEventListener("pointerdown", onDown);
      window.addEventListener(PLAY, onPlay);
      window.addEventListener("keydown", onType);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    return () => {
      gone = true;
      window.removeEventListener(PLAY, onPlay);
      window.removeEventListener("keydown", onType);
      cancelAnimationFrame(frame);
      observer.disconnect();
      trigger?.removeEventListener("pointerenter", onShape);
      trigger?.removeEventListener("pointerleave", onShape);
      area?.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="aurora" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full"
      />
      {game && <game.Game field={game.field} onExit={exit} />}
    </>
  );
};

export default ParticleField;
