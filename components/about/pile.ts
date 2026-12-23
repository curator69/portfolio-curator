// A small physics sandbox for pills. Each pill is two points held a fixed
// distance apart (Verlet integration), so rotation and throwing come for free.
// Pills keep their place in the page layout and are only moved by transforms.

type Point = { x: number; y: number; px: number; py: number };
type Pill = {
  el: HTMLElement;
  homeX: number; // centre in the normal layout
  homeY: number;
  r: number;
  length: number;
  a: Point;
  b: Point;
  inside: boolean;
};

const STEP = 1000 / 120;
const GRAVITY = 0.15;
const MAX_SPEED = 22; // px a step; stops fast throws passing through others

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

const place = (p: Point, x: number, y: number) => {
  p.x = p.px = x;
  p.y = p.py = y;
};

// Moves the spot `t` of the way from a to b by (dx, dy)
const nudge = ({ a, b }: Pill, t: number, dx: number, dy: number) => {
  const k = 1 / ((1 - t) ** 2 + t ** 2);
  a.x += dx * (1 - t) * k;
  a.y += dy * (1 - t) * k;
  b.x += dx * t * k;
  b.y += dy * t * k;
};

// Where two pills' centre lines come closest, as fractions along each
const closest = (p: Pill, q: Pill) => {
  const ux = p.b.x - p.a.x;
  const uy = p.b.y - p.a.y;
  const vx = q.b.x - q.a.x;
  const vy = q.b.y - q.a.y;
  const wx = p.a.x - q.a.x;
  const wy = p.a.y - q.a.y;
  const uu = ux * ux + uy * uy || 1;
  const vv = vx * vx + vy * vy || 1;
  const uv = ux * vx + uy * vy;
  const uw = ux * wx + uy * wy;
  const vw = vx * wx + vy * wy;
  const det = uu * vv - uv * uv;
  let s = det > 1e-6 ? clamp((uv * vw - uw * vv) / det, 0, 1) : 0.5;
  const t = clamp((uv * s + vw) / vv, 0, 1);
  s = clamp((uv * t - uw) / uu, 0, 1);
  return [s, t];
};

export function createPile(arena: HTMLElement) {
  const layout = arena.firstElementChild as HTMLElement;
  let pills: Pill[] = [];
  let width = 0;
  let height = 0;
  let piled = true;
  let started = false;
  let visible = false;
  let frame = 0;
  let last = 0;
  let quiet = 0;
  let awake = 0; // when it was last disturbed
  let grab: { pill: Pill; t: number; x: number; y: number } | null = null;

  const measure = () => {
    const old = pills;
    width = arena.clientWidth;
    let area = 0;
    pills = [...arena.querySelectorAll("li")].map((el, i) => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      area += w * h;
      const point = () => ({ x: 0, y: 0, px: 0, py: 0 });
      return {
        el,
        homeX: el.offsetLeft + w / 2,
        homeY: el.offsetTop + h / 2,
        r: h / 2,
        length: w - h,
        a: old[i]?.a ?? point(),
        b: old[i]?.b ?? point(),
        inside: old[i]?.inside ?? false,
      };
    });
    // Room for the pile plus some air to throw things around in
    const natural = layout.offsetHeight;
    height = piled ? Math.min(natural, (area * 1.2) / width + 150) : natural;
    arena.style.height = `${height}px`;
  };

  const draw = () => {
    for (const { el, a, b, homeX, homeY } of pills) {
      const x = (a.x + b.x) / 2 - homeX;
      const y = (a.y + b.y) / 2 - homeY;
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      el.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad)`;
    }
  };

  const step = () => {
    for (const pill of pills) {
      for (const p of [pill.a, pill.b]) {
        const vx = clamp((p.x - p.px) * 0.994, -MAX_SPEED, MAX_SPEED);
        const vy = clamp((p.y - p.py) * 0.994, -MAX_SPEED, MAX_SPEED);
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + GRAVITY;
      }
      // Leans back towards level, hard if upside down, so names stay readable
      const { a, b } = pill;
      const turn =
        Math.atan2(b.y - a.y, b.x - a.x) * (b.x < a.x ? 0.02 : 0.0012);
      const dx = (b.x - a.x) / 2;
      const dy = (b.y - a.y) / 2;
      a.x -= dy * turn;
      a.y += dx * turn;
      b.x += dy * turn;
      b.y -= dx * turn;
    }

    if (grab) {
      const { pill, t, x, y } = grab;
      const gx = pill.a.x + (pill.b.x - pill.a.x) * t;
      const gy = pill.a.y + (pill.b.y - pill.a.y) * t;
      nudge(pill, t, (x - gx) * 0.25, (y - gy) * 0.25);
    }

    for (let round = 0; round < 6; round++) {
      for (let i = 0; i < pills.length; i++) {
        const p = pills[i];
        for (let j = i + 1; j < pills.length; j++) {
          const q = pills[j];
          const [s, t] = closest(p, q);
          const dx = q.a.x + (q.b.x - q.a.x) * t - p.a.x - (p.b.x - p.a.x) * s;
          const dy = q.a.y + (q.b.y - q.a.y) * t - p.a.y - (p.b.y - p.a.y) * s;
          const distance = Math.hypot(dx, dy);
          const overlap = p.r + q.r - distance;
          if (overlap <= 0) continue;
          const nx = distance ? dx / distance : 0;
          const ny = distance ? dy / distance : 1;
          const push = overlap * 0.4;
          nudge(p, s, -nx * push, -ny * push);
          nudge(q, t, nx * push, ny * push);
        }
      }

      for (const pill of pills) {
        const { a, b, r, length } = pill;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.hypot(dx, dy) || 1;
        const fix = (distance - length) / distance / 2;
        a.x += dx * fix;
        a.y += dy * fix;
        b.x -= dx * fix;
        b.y -= dy * fix;

        pill.inside ||= a.y > r && b.y > r;
        for (const p of [a, b]) {
          const x = clamp(p.x, r, width - r);
          if (x !== p.x) {
            p.px = x + (p.x - p.px) * 0.4;
            p.x = x;
          }
          const y = clamp(p.y, pill.inside ? r : -Infinity, height - r);
          if (y !== p.y) {
            p.py = y + (p.y - p.py) * 0.3;
            p.y = y;
            p.px += (p.x - p.px) * 0.06; // friction
          }
        }
      }
    }
  };

  const run = (now: number) => {
    let time = Math.min(now - last, 50);
    while (time >= STEP) {
      step();
      time -= STEP;
    }
    last = now - time;
    draw();

    const speed = Math.max(
      ...pills.flatMap(({ a, b }) =>
        [a, b].map((p) => Math.hypot(p.x - p.px, p.y - p.py))
      )
    );
    // A tight pile can creep forever, so the bar for resting drops with time
    const calm = 0.12 + Math.max(now - awake - 4000, 0) / 8000;
    quiet = speed < calm && !grab ? quiet + 1 : 0;
    frame = quiet < 45 && visible ? requestAnimationFrame(run) : 0;
  };

  const wake = () => {
    quiet = 0;
    awake = performance.now();
    if (frame || !piled || !started || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(run);
  };

  const fromEvent = (e: PointerEvent) => {
    const box = arena.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  const onDown = (e: PointerEvent) => {
    const el = (e.target as Element).closest("li");
    const pill = pills.find((p) => p.el === el);
    if (!piled || !pill || e.button !== 0) return;
    const { x, y } = fromEvent(e);
    const { a, b, length } = pill;
    const along = (x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y);
    grab = { pill, t: clamp(along / (length * length || 1), 0, 1), x, y };
    pill.el.setPointerCapture(e.pointerId);
    pill.el.style.zIndex = "1";
    wake();
  };
  const onMove = (e: PointerEvent) => {
    if (grab) Object.assign(grab, fromEvent(e));
  };
  const onUp = () => {
    if (!grab) return;
    grab.pill.el.style.zIndex = "";
    grab = null;
    wake();
  };

  // Lined up above the arena until it scrolls into view
  measure();
  pills.forEach((pill, i) => {
    const half = pill.length / 2;
    const room = width - 2 * (half + pill.r);
    const x = half + pill.r + Math.random() * Math.max(room, 0);
    const y = -60 - i * 52;
    const lean = (Math.random() - 0.5) * 40;
    place(pill.a, x - half, y - lean);
    place(pill.b, x + half, y + lean);
  });
  draw();

  const seen = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      started ||= entry.intersectionRatio > 0.35;
      wake();
    },
    { threshold: [0, 0.4] }
  );
  seen.observe(arena);

  const resized = new ResizeObserver(() => {
    if (arena.clientWidth === width) return;
    measure();
    if (piled) draw();
    wake();
  });
  resized.observe(arena);

  // Pills change width if the font arrives after they were measured
  let gone = false;
  document.fonts.ready.then(() => {
    if (gone) return;
    measure();
    if (piled) draw();
    wake();
  });

  arena.addEventListener("pointerdown", onDown);
  arena.addEventListener("pointermove", onMove);
  arena.addEventListener("pointerup", onUp);
  arena.addEventListener("pointercancel", onUp);

  return {
    // Back to the normal layout, or let everything fall out of it
    setPiled(next: boolean) {
      piled = next;
      onUp();
      cancelAnimationFrame(frame);
      frame = 0;
      measure();
      for (const pill of pills) {
        const { el, a, b, homeX, homeY, length } = pill;
        el.style.transition = piled ? "" : "transform 0.9s var(--ease)";
        if (piled) {
          place(a, homeX - length / 2, homeY);
          place(b, homeX + length / 2, homeY);
          pill.inside = true;
        } else el.style.transform = "";
      }
      wake();
    },
    destroy() {
      gone = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      arena.removeEventListener("pointerdown", onDown);
      arena.removeEventListener("pointermove", onMove);
      arena.removeEventListener("pointerup", onUp);
      arena.removeEventListener("pointercancel", onUp);
      arena.style.height = "";
      for (const { el } of pills) el.style.transform = "";
    },
  };
}
