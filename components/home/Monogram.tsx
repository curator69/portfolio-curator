"use client";

import { useEffect, useRef } from "react";
import { play } from "./play";

const SIZE = 104; // drawing units; the logo is the middle 64, the rest is glow
const R =
  "M30,20 h40 a20,20 0 0 1 0,40 h-10 l25,30 h-25 l-20,-30 h-10 v30 h-20 v-70 Z M30,34 h38 a6,6 0 0 1 0,12 h-38 Z";
const LETTER = 0.42; // px per unit of the path above
const LAYERS = 7; // slices that make up the letter's thickness
const SEGMENTS = 80;
const CLICKS = 5; // on the home page logo, to start the hidden game

// A gyroscope: each ring flips around its own axis while a light runs along it
const rings = [
  { radius: 33, axis: 0.5, flip: 0.00022, run: 0.0011, tail: 0.42 },
  { radius: 28.5, axis: 1.75, flip: -0.00042, run: -0.0016, tail: 0.36 },
  { radius: 24, axis: 2.7, flip: 0.0006, run: 0.0021, tail: 0.3 },
];

const easeOut = (t: number) => 1 - (1 - t) ** 4;

// The logo: a silver R inside spinning rings, whose lights reflect off it. It
// turns towards the cursor, and spins round throwing sparks when hovered.
const Monogram = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const box = canvas?.parentElement;
    if (!canvas || !ctx || !box) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ratio =
      (Math.min(window.devicePixelRatio || 1, 3) * canvas.clientWidth) / SIZE;
    canvas.width = canvas.height = Math.round(SIZE * ratio);
    const letter = new Path2D(R);
    const look = { x: 0.35, y: 0.3 }; // where it's turning to
    let yaw = look.x;
    let pitch = look.y;
    let spin = 0;
    let turns = 0; // full turns asked for by hovering
    let hovered = false;
    let energy = 0; // eases to 1 while hovered
    let clicks = 0;
    let lastClick = 0;
    let wound = 0; // eases to 1 as the clicks add up
    let entered = still ? 1 : 0;
    let clock = 900;
    let last = performance.now();
    let frame = 0;
    const tips = rings.map(() => ({ x: 0, y: 0, z: 0 })); // the ring lights
    let sparks: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
    }[] = [];

    const drawRings = (front: boolean, open: number) => {
      const cosY = Math.cos(yaw * 0.6);
      const sinY = Math.sin(yaw * 0.6);
      const cosP = Math.cos(pitch * 0.6);
      const sinP = Math.sin(pitch * 0.6);

      rings.forEach(({ radius, axis, flip, run, tail }, index) => {
        const r = radius * open * (1 + energy * 0.06);
        const turn = clock * flip + axis;
        const cosT = Math.cos(turn);
        const sinT = Math.sin(turn);
        const cosA = Math.cos(axis);
        const sinA = Math.sin(axis);

        const point = (angle: number) => {
          // Flip the circle around its axis, then turn with the whole logo
          const u = Math.cos(angle) * r;
          const v = Math.sin(angle) * r * cosT;
          let z = Math.sin(angle) * r * sinT;
          let x = u * cosA - v * sinA;
          let y = u * sinA + v * cosA;
          [x, z] = [x * cosY + z * sinY, z * cosY - x * sinY];
          [y, z] = [y * cosP - z * sinP, z * cosP + y * sinP];
          const near = 1 + z / 150;
          return { x: x * near, y: y * near, z };
        };

        const head = clock * run;
        const back = run > 0 ? -1 : 1;
        const at = (i: number) =>
          point(head + (back * i * Math.PI * 2) / SEGMENTS);
        const points = Array.from({ length: SEGMENTS + 1 }, (_, i) => at(i));
        const depthOf = (z: number) => 0.5 + z / (r || 1) / 2; // 0 far, 1 near

        // The plain ring, in a few strokes that get brighter as it comes nearer
        for (let band = front ? 2 : 0; band < (front ? 4 : 2); band++) {
          const depth = (band + 0.5) / 4;
          ctx.strokeStyle = `rgba(52, 211, 153, ${
            (0.1 + depth * 0.22 + energy * 0.12) * open
          })`;
          ctx.lineWidth = 0.7 + depth * 0.5;
          ctx.beginPath();
          for (let i = 0; i < SEGMENTS; i++) {
            const near = Math.floor(depthOf(points[i].z) * 4);
            if (Math.min(Math.max(near, 0), 3) !== band) continue;
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[i + 1].x, points[i + 1].y);
          }
          ctx.stroke();
        }

        // The streak behind the light
        for (let i = 0; i < SEGMENTS * tail; i++) {
          const from = points[i];
          const to = points[i + 1];
          if (from.z >= 0 !== front) continue;
          const depth = depthOf(from.z);
          const light = (1 - i / SEGMENTS / tail) ** 2;
          ctx.strokeStyle = `rgba(${52 + 160 * light}, ${211 + 40 * light}, ${153 + 80 * light}, ${
            light * (0.45 + depth * 0.55) * open
          })`;
          ctx.lineWidth = 0.7 + depth * 0.5 + light * (0.5 + depth * 0.9);
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.stroke();
        }

        const tip = point(head);
        tips[index] = tip;
        if (tip.z >= 0 === front) {
          const near = depthOf(tip.z);
          const dot = (size: number, color: string) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(tip.x, tip.y, (1 + near * 1.1) * size, 0, Math.PI * 2);
            ctx.fill();
          };
          dot(2.6, `rgba(52, 211, 153, ${0.14 * open})`);
          dot(1.7, `rgba(52, 211, 153, ${0.28 * open})`);
          dot(1, `rgba(236, 253, 245, ${(0.4 + near * 0.6) * open})`);
        }
      });
    };

    const drawLetter = (open: number) => {
      const turn = yaw + spin - (1 - open) * Math.PI * 1.5;
      const cos = Math.cos(turn);
      const facing = cos >= 0;
      ctx.save();
      ctx.globalAlpha = Math.min(open * 2, 1);
      for (let i = 0; i < LAYERS; i++) {
        // Slices from the far side to the near one
        const slice = i / (LAYERS - 1);
        const z = (facing ? slice - 0.5 : 0.5 - slice) * 7;
        const size = LETTER * (0.6 + open * 0.4);
        ctx.save();
        ctx.translate(z * Math.sin(turn), -z * Math.sin(pitch) * 0.9);
        // Never quite edge-on, where a flat shape would vanish
        ctx.scale(
          size * (Math.abs(cos) < 0.04 ? 0.04 : cos),
          size * Math.cos(pitch)
        );
        ctx.translate(-49, -55);
        if (i < LAYERS - 1) {
          ctx.fillStyle = `rgb(${14 + slice * 44}, ${38 + slice * 40}, ${36 + slice * 52})`;
          ctx.fill(letter, "evenodd");
        } else {
          // A band of light slides over the face as it turns
          const shine = Math.min(
            Math.max(0.5 - Math.sin(turn) * 0.6, 0.12),
            0.88
          );
          const metal = ctx.createLinearGradient(5, 15, 95, 90);
          metal.addColorStop(0, "#8b93a3");
          metal.addColorStop(shine - 0.12, "#aab1be");
          metal.addColorStop(shine, "#ffffff");
          metal.addColorStop(shine + 0.12, "#aab1be");
          metal.addColorStop(1, "#6b7385");
          ctx.fillStyle = metal;
          ctx.fill(letter, "evenodd");
          // The ring lights shine on the metal as they pass in front of it
          for (const { x, y, z } of tips) {
            if (z <= 0 || Math.abs(cos) < 0.3) continue;
            const lx = x / (size * cos) + 49;
            const ly = y / (size * Math.cos(pitch)) + 55;
            const spot = ctx.createRadialGradient(lx, ly, 0, lx, ly, 46);
            spot.addColorStop(0, "rgba(16, 185, 129, 0.95)");
            spot.addColorStop(1, "rgba(16, 185, 129, 0)");
            ctx.fillStyle = spot;
            ctx.fill(letter, "evenodd");
          }
          ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
          ctx.lineWidth = 1.4;
          ctx.stroke(letter);
        }
        ctx.restore();
      }
      ctx.restore();
    };

    const drawSparks = (ms: number) => {
      if (hovered || wound > 0.1)
        for (const { x, y } of tips)
          if (Math.random() < (ms / 45) * (1 + wound * 3))
            sparks.push({
              x,
              y,
              vx: x * 0.0006 + (Math.random() - 0.5) * 0.03,
              vy: y * 0.0006 + (Math.random() - 0.5) * 0.03,
              life: 1,
            });
      sparks = sparks.filter((s) => (s.life -= ms / 650) > 0);
      for (const s of sparks) {
        s.x += s.vx * ms;
        s.y += s.vy * ms;
        ctx.fillStyle = `rgba(167, 243, 208, ${s.life})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 0.4 + s.life * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const draw = (now: number) => {
      const ms = Math.min(Math.max(now - last, 0), 50);
      last = now;
      const ease = (rate: number) => 1 - Math.exp(-ms * rate);
      // Waits under the page transition's curtain
      if (!canvas.closest("[data-hold]"))
        entered = Math.min(entered + ms / 1500, 1);
      energy += ((hovered ? 1 : 0) - energy) * ease(0.005);
      if (now - lastClick > 1500) clicks = 0;
      wound += (clicks / CLICKS - wound) * ease(0.006);
      clock += ms * (1 + energy * 1.8 + wound * 7);
      yaw += (look.x + Math.sin(clock * 0.0007) * 0.16 - yaw) * ease(0.005);
      pitch += (look.y + Math.cos(clock * 0.0009) * 0.1 - pitch) * ease(0.005);
      spin += (turns * Math.PI * 2 - spin) * ease(0.0042);
      const open = still ? 1 : easeOut(entered);

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.translate(SIZE / 2, SIZE / 2);

      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 44);
      glow.addColorStop(
        0,
        `rgba(16, 185, 129, ${(0.26 + energy * 0.2 + wound * 0.5) * open})`
      );
      glow.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(-SIZE / 2, -SIZE / 2, SIZE, SIZE);

      drawRings(false, open);
      drawLetter(open);
      drawRings(true, open);
      drawSparks(ms);
      if (!still) frame = requestAnimationFrame(draw);
    };

    if (still) {
      draw(last);
      return;
    }

    const onMove = (e: PointerEvent) => {
      const { left, top, width } = box.getBoundingClientRect();
      look.x = Math.min(
        Math.max((e.clientX - left - width / 2) / 900, -0.5),
        0.5
      );
      look.y = Math.min(
        Math.max((e.clientY - top - width / 2) / 900, -0.5),
        0.6
      );
    };
    const onEnter = () => {
      hovered = true;
      turns++;
    };
    const onLeave = () => {
      hovered = false;
    };

    // Each click winds it up, until it lets the game out. Elsewhere it's a link.
    const onClick = () => {
      if (box.closest("a")) return;
      clicks++;
      turns++;
      lastClick = performance.now();
      if (clicks < CLICKS) return;
      clicks = 0;
      play();
    };

    // Rests while scrolled out of view
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    seen.observe(canvas);
    window.addEventListener("pointermove", onMove);
    box.addEventListener("pointerenter", onEnter);
    box.addEventListener("pointerleave", onLeave);
    box.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerenter", onEnter);
      box.removeEventListener("pointerleave", onLeave);
      box.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <span className="relative block select-none w-16 h-16 md:w-20 md:h-20">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute -left-[31.25%] -top-[31.25%] w-[162.5%] h-[162.5%] max-w-none pointer-events-none"
      />
    </span>
  );
};

export default Monogram;
