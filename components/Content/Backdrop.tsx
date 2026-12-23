import { useEffect, useRef } from "react";

const REACH = 230; // px around the cursor where lines bend
const BEND = 34; // px they move at most
const STEP = 22; // px between the points that make up a line

// Dispatch this on window to send a bright pulse out from the corner
export const PULSE = "backdrop:pulse";
const PULSES = [0, 260, 520]; // ms between the waves of one pulse

type Point = [x: number, y: number];
type Pattern = (width: number, height: number, time: number) => Point[][];

const range = (from: number, to: number, step: number) =>
  Array.from(
    { length: Math.ceil((to - from) / step) + 1 },
    (_, i) => from + i * step
  );

// Every page is drawn with lines; only the shape they follow differs.
// Home has its own network of dots (ParticleField).
const patterns: Record<string, Pattern> = {
  // Slow flowing waves
  "/about": (width, height, time) =>
    range(-60, height + 60, 36).map((y) =>
      range(-STEP, width + STEP, STEP).map(
        (x): Point => [
          x,
          y +
            Math.sin(x * 0.0042 + time * 0.00028 + y * 0.007) * 20 +
            Math.sin(x * 0.0017 - time * 0.00019 + y * 0.012) * 34,
        ]
      )
    ),

  // A woven grid that breathes
  "/projects": (width, height, time) => {
    const warp = (x: number, y: number): Point => [
      x + Math.sin(y * 0.006 + time * 0.0003) * 12,
      y + Math.sin(x * 0.005 - time * 0.00025) * 12,
    ];
    const xs = range(-76, width + 76, 76);
    const ys = range(-76, height + 76, 76);
    return [
      ...xs.map((x) => range(-40, height + 40, STEP).map((y) => warp(x, y))),
      ...ys.map((y) => range(-40, width + 40, STEP).map((x) => warp(x, y))),
    ];
  },

  // Rings sent out from the Connect button in the corner
  "/contact": (width, height, time) => {
    const gap = 58;
    const cx = width - 45;
    const cy = height - 45;
    return range((time * 0.014) % gap, Math.hypot(width, height), gap).map(
      (r) => {
        // Past the corner's edges, only the up-left part is ever on screen
        const spare = r > 140 ? Math.asin(110 / r) : Math.PI * 0.75;
        const start = Math.PI - spare;
        const sweep = Math.PI / 2 + spare * 2;
        const arc = Math.max(24, Math.ceil((r * sweep) / STEP));
        return range(0, arc, 1).map((i): Point => {
          const angle = start + (i / arc) * sweep;
          const wobble = r + Math.sin(angle * 5 + time * 0.0004) * r * 0.018;
          return [cx + Math.cos(angle) * wobble, cy + Math.sin(angle) * wobble];
        });
      }
    );
  },
};

const Backdrop = ({ pathname }: { pathname: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pattern = patterns[`/${pathname.split("/")[1]}`]; // project pages share the list's

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !pattern) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scroller = canvas.nextElementSibling;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    let shown = still ? 1 : 0;
    let scroll = 0;
    let pulsed = -Infinity;
    const pointer = { tx: 0, ty: 0, x: 0, y: 0, power: 0, active: false };

    const draw = (now: number) => {
      const dt = Math.min(Math.max((now - last) / 16.67, 0), 3);
      last = now;
      const follow = 1 - Math.pow(0.92, dt);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;
      pointer.power += ((pointer.active ? 1 : 0) - pointer.power) * follow;
      shown += (1 - shown) * (1 - Math.pow(0.97, dt));
      scroll += ((scroller?.scrollTop ?? 0) - scroll) * follow;

      const cx = width - 45;
      const cy = height - 45;
      const far = Math.hypot(width, height) + 200;
      const waves = PULSES.map((delay) => (now - pulsed - delay) * 0.8).filter(
        (r) => r > 0 && r < far
      );

      // Scrolling pushes the pattern along
      const path = new Path2D();
      for (const line of pattern(width, height, now + scroll * 6))
        line.forEach(([x, y], i) => {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < REACH) {
            const push =
              Math.sin((distance / REACH) * Math.PI) ** 2 *
              BEND *
              pointer.power;
            x += (dx / distance) * push;
            y += (dy / distance) * push;
          }
          for (const r of waves) {
            const out = Math.hypot(x - cx, y - cy) || 1;
            const near = 1 - Math.abs(out - r) / 90;
            if (near <= 0) continue;
            x += ((x - cx) / out) * near * near * 22;
            y += ((y - cy) / out) * near * near * 22;
          }
          if (i) path.lineTo(x, y);
          else path.moveTo(x, y);
        });

      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(52, 211, 153, ${0.13 * shown})`;
      ctx.stroke(path);

      if (pointer.power > 0.01) {
        const { x, y } = pointer;
        const glow = ctx.createRadialGradient(x, y, 0, x, y, REACH * 1.4);
        glow.addColorStop(0, `rgba(52, 211, 153, ${0.45 * pointer.power})`);
        glow.addColorStop(1, "rgba(52, 211, 153, 0)");
        ctx.strokeStyle = glow;
        ctx.stroke(path);
      }

      for (const r of waves) {
        const inner = Math.max(r - 220, 0);
        const ring = ctx.createRadialGradient(cx, cy, inner, cx, cy, r + 50);
        ring.addColorStop(0, "rgba(52, 211, 153, 0)");
        ring.addColorStop(0.8, `rgba(110, 231, 183, ${1 - (r / far) * 0.7})`);
        ring.addColorStop(1, "rgba(52, 211, 153, 0)");
        ctx.lineWidth = 1.75;
        ctx.strokeStyle = ring;
        ctx.stroke(path);
      }

      if (!still) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      // Phones get slightly softer lines for about half the pixels to fill
      const touch = window.matchMedia("(pointer: coarse)").matches;
      const ratio = Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (still) draw(0);
    };

    const onMove = (e: PointerEvent) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      if (!pointer.active && pointer.power < 0.05) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    const onPulse = () => {
      pulsed = performance.now();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (!still) {
      frame = requestAnimationFrame(draw);
      window.addEventListener(PULSE, onPulse);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointercancel", onLeave);
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener(PULSE, onPulse);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointercancel", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [pattern]);

  return (
    // Always there, even with nothing to draw: the server doesn't know which
    // address a 404 page is shown at, so leaving it out breaks hydration
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-backdrop
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};

export default Backdrop;
