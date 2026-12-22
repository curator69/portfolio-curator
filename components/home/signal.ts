// Signal, the hidden game: rules and drawing only, no DOM. Time is counted in
// frames of 1/60s, passed in as `dt`, so it plays the same on any screen.

type Vec = { x: number; y: number };
type Glitch = Vec & {
  vx: number;
  vy: number;
  stun: number; // frames left of being knocked back
  lead: number; // how far ahead of the spark it aims, so they don't bunch up
};

const SIGNALS = 3; // on screen at once
const COOLDOWN = 60 * 5;
const RAMP = 60 * 70; // until it's as hard as it gets

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export const createGame = (start: Vec, width: number, height: number) => {
  const spark = { ...start, vx: 0, vy: 0 };
  const target = { ...start };
  let unit = 1; // scales speeds and distances to the screen
  let time = 0;
  let nextGlitch = 150;
  let charge = 1; // the push is ready at 1
  let wave: (Vec & { r: number }) | null = null;
  let glitches: Glitch[] = [];
  let signals: (Vec & { age: number })[] = [];
  let bits: (Vec & { vx: number; vy: number; life: number; red: boolean })[] =
    [];
  let trail: Vec[] = [];
  let fade = 1; // clears the board once it's over
  const game = { spark, target, score: 0, over: false, step, push, draw };

  const measure = () => {
    unit = clamp(Math.sqrt(width * height) / 1000, 0.62, 1.3);
  };
  measure();

  const gap = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

  const place = (): Vec => {
    let spot = { x: 0, y: 0 };
    // Inside the menu buttons and score, and not handed to the player
    for (let i = 0; i < 20; i++) {
      spot = {
        x: 50 + Math.random() * (width - 100),
        y: 110 + Math.random() * (height - 220),
      };
      if (
        gap(spot, spark) > 220 * unit &&
        signals.every((s) => gap(s, spot) > 120 * unit)
      )
        break;
    }
    return spot;
  };

  const spawn = () => {
    let spot = { x: 0, y: 0 };
    for (let i = 0; i < 20; i++) {
      const along = Math.random();
      spot = [
        { x: along * width, y: -30 },
        { x: along * width, y: height + 30 },
        { x: -30, y: along * height },
        { x: width + 30, y: along * height },
      ][Math.floor(Math.random() * 4)];
      if (gap(spot, spark) > 320 * unit) break;
    }
    glitches.push({ ...spot, vx: 0, vy: 0, stun: 0, lead: Math.random() * 45 });
  };

  const burst = (at: Vec, count: number, red: boolean) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (1 + Math.random() * 5) * unit;
      bits.push({
        x: at.x,
        y: at.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        red,
      });
    }
  };

  // Knocks nearby glitches back. Returns whether it was ready.
  function push() {
    if (charge < 1 || game.over) return false;
    charge = 0;
    wave = { x: spark.x, y: spark.y, r: 0 };
    return true;
  }

  // Returns what happened, so the network behind can react
  function step(dt: number, w: number, h: number) {
    if (w !== width || h !== height) {
      const all = [spark, target, ...glitches, ...signals, ...trail];
      for (const item of all) {
        item.x *= w / width;
        item.y *= h / height;
      }
      width = w;
      height = h;
      measure();
    }

    for (const b of bits) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= Math.pow(0.95, dt);
      b.vy *= Math.pow(0.95, dt);
      b.life -= dt / 50;
    }
    bits = bits.filter((b) => b.life > 0);

    if (wave) {
      const before = wave.r;
      wave.r += 12.5 * dt; // as fast as the ripple in ParticleField
      for (const g of glitches) {
        const away = gap(g, wave) || 1;
        if (away < before || away >= wave.r) continue;
        const force = (17 - 9 * (wave.r / (340 * unit))) * unit;
        g.vx = ((g.x - wave.x) / away) * force;
        g.vy = ((g.y - wave.y) / away) * force;
        g.stun = 75;
      }
      if (wave.r > 340 * unit) wave = null;
    }

    if (game.over) {
      fade = Math.max(fade - dt / 45, 0);
      for (const g of glitches) {
        g.x += g.vx * dt * 0.3;
        g.y += g.vy * dt * 0.3;
      }
      return null;
    }

    time += dt;
    charge = Math.min(charge + dt / COOLDOWN, 1);
    const level = Math.min(time / RAMP, 1);

    // The spark has some weight: it chases the cursor instead of sitting on it
    target.x = clamp(target.x, 8, width - 8);
    target.y = clamp(target.y, 8, height - 8);
    const far = gap(spark, target) || 1;
    const move = Math.min(
      far * (1 - Math.pow(0.8, dt)),
      11 * Math.max(unit, 0.8) * dt
    );
    spark.vx = ((target.x - spark.x) / far) * (move / dt);
    spark.vy = ((target.y - spark.y) / far) * (move / dt);
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    trail.unshift({ x: spark.x, y: spark.y });
    trail.length = Math.min(trail.length, 14);

    nextGlitch -= dt;
    if (nextGlitch <= 0) {
      spawn();
      nextGlitch = 300 - 180 * level;
    }

    const top = (1.5 + 3 * level) * unit;
    for (const g of glitches) {
      if (g.stun > 0) {
        g.stun -= dt;
        g.vx *= Math.pow(0.95, dt);
        g.vy *= Math.pow(0.95, dt);
      } else {
        const aim = {
          x: spark.x + spark.vx * g.lead,
          y: spark.y + spark.vy * g.lead,
        };
        // Close up they go straight for you
        const to = gap(g, spark) < 130 * unit ? spark : aim;
        const away = gap(g, to) || 1;
        const turn = 1 - Math.pow(0.955, dt);
        g.vx += (((to.x - g.x) / away) * top - g.vx) * turn;
        g.vy += (((to.y - g.y) / away) * top - g.vy) * turn;
        for (const other of glitches) {
          const near = gap(g, other);
          if (other === g || near > 46 * unit || !near) continue;
          g.vx += ((g.x - other.x) / near) * 0.12 * dt;
          g.vy += ((g.y - other.y) / near) * 0.12 * dt;
        }
      }
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      if (g.stun <= 0 && gap(g, spark) < 13) {
        game.over = true;
        burst(spark, 46, false);
        burst(g, 14, true);
        return "caught" as const;
      }
    }

    while (signals.length < SIGNALS) signals.push({ ...place(), age: 0 });
    for (const s of signals) s.age += dt;
    const left = signals.filter((s) => gap(s, spark) > 24);
    if (left.length === signals.length) return null;
    for (const s of signals) if (!left.includes(s)) burst(s, 12, false);
    game.score += signals.length - left.length;
    signals = left;
    return "collected" as const;
  }

  // `dots` is the network, which the glitches infect as they pass
  function draw(
    ctx: CanvasRenderingContext2D,
    dots: { sx: number; sy: number }[]
  ) {
    const circle = (at: Vec, r: number) => {
      ctx.beginPath();
      ctx.arc(at.x, at.y, Math.max(r, 0), 0, Math.PI * 2);
    };

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.lineWidth = 1;
    for (const g of glitches)
      for (const { sx, sy } of dots) {
        const near = Math.hypot(sx - g.x, sy - g.y);
        if (near > 140) continue;
        ctx.strokeStyle = `rgba(251, 113, 133, ${0.6 * (1 - near / 140)})`;
        ctx.beginPath();
        ctx.moveTo(g.x, g.y);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }

    // Signals: round, calm and pulsing
    for (const s of signals) {
      const show = Math.min(s.age / 20, 1);
      const beat = (s.age % 70) / 70;
      ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - beat) * 0.8 * show})`;
      ctx.lineWidth = 1.5;
      circle(s, 7 + beat * 17);
      ctx.stroke();
      ctx.fillStyle = `rgba(52, 211, 153, ${0.25 * show})`;
      circle(s, 12 * show);
      ctx.fill();
      ctx.fillStyle = "#a7f3d0";
      circle(s, 5.5 * show);
      ctx.fill();
    }

    // Glitches: torn blocks that never hold still, so shape tells them apart too
    for (const g of glitches) {
      const alpha = g.stun > 0 ? 0.4 : 1;
      ctx.fillStyle = `rgba(251, 113, 133, ${0.16 * alpha})`;
      circle(g, 20);
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        const slip = Math.sin(Math.floor(time / 5) * 12.9 + i * 78.2 + g.lead);
        ctx.fillStyle =
          slip > 0.8
            ? `rgba(255, 255, 255, ${alpha})`
            : `rgba(251, 113, 133, ${alpha})`;
        ctx.fillRect(g.x - 8 + slip * 5, g.y - 8 + i * 4, 16, 3);
      }
    }

    ctx.restore();

    for (const b of bits) {
      ctx.fillStyle = b.red
        ? `rgba(251, 113, 133, ${b.life})`
        : `rgba(167, 243, 208, ${b.life})`;
      circle(b, 0.6 + b.life * 2);
      ctx.fill();
    }

    if (game.over) return;

    trail.forEach((at, i) => {
      ctx.fillStyle = `rgba(52, 211, 153, ${0.3 * (1 - i / trail.length)})`;
      circle(at, 7 * (1 - i / trail.length));
      ctx.fill();
    });
    ctx.fillStyle = "rgba(52, 211, 153, 0.3)";
    circle(spark, 13);
    ctx.fill();
    ctx.fillStyle = "#fff";
    circle(spark, 6);
    ctx.fill();
    // How charged the push is
    ctx.strokeStyle =
      charge === 1 ? "rgba(255, 255, 255, 0.9)" : "rgba(255, 255, 255, 0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(
      spark.x,
      spark.y,
      18,
      -Math.PI / 2,
      -Math.PI / 2 + charge * Math.PI * 2
    );
    ctx.stroke();
  }

  return Object.assign(game, {
    threats: () => glitches as readonly Vec[],
    goals: () => signals as readonly Vec[],
  });
};

export type Game = ReturnType<typeof createGame>;
