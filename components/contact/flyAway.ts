const TIME = 1300; // ms until the last dot is gone
const DOTS = 1500; // at most

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

// Splits text the way the box shows it
const wrap = (ctx: CanvasRenderingContext2D, text: string, width: number) =>
  text.split("\n").flatMap((paragraph) => {
    const lines = [""];
    for (const word of paragraph.split(/(?<= )/)) {
      const line = lines[lines.length - 1];
      if (line && ctx.measureText((line + word).trimEnd()).width > width)
        lines.push(word);
      else lines[lines.length - 1] += word;
    }
    return lines;
  });

// The message breaks into dots of light that ride the page's rings into the
// corner. Resolves when they're there. Runs on a timer, so it also ends in a
// tab nobody is looking at.
const flyAway = (box: HTMLTextAreaElement) =>
  new Promise<void>((done) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return done();

    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = (canvas.width = innerWidth * ratio) / ratio;
    const height = (canvas.height = innerHeight * ratio) / ratio;
    canvas.style.cssText =
      "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50";
    ctx.scale(ratio, ratio);

    // Draw the visible part of the text where it already is, then read it back
    const area = box.getBoundingClientRect();
    const style = getComputedStyle(box);
    const lineHeight = parseFloat(style.lineHeight) || 24;
    const top = area.top + parseFloat(style.paddingTop) - box.scrollTop;
    ctx.save();
    ctx.beginPath();
    ctx.rect(area.left, area.top, area.width, area.height);
    ctx.clip();
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    wrap(ctx, box.value, box.clientWidth).forEach((line, i) =>
      ctx.fillText(line, area.left, top + lineHeight * (i + 0.5))
    );
    ctx.restore();

    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const found: [x: number, y: number][] = [];
    for (let y = 0; y < canvas.height; y += 2)
      for (let x = 0; x < canvas.width; x += 2)
        if (data[(y * canvas.width + x) * 4 + 3] > 110)
          found.push([x / ratio, y / ratio]);

    // The same corner the rings come from (Backdrop.tsx)
    const cx = width - 45;
    const cy = height - 45;
    const keep = Math.min(DOTS / found.length, 1);
    const dots = found
      .filter(() => Math.random() < keep)
      .map(([x, y]) => ({
        angle: Math.atan2(y - cy, x - cx),
        radius: Math.hypot(x - cx, y - cy),
        // Goes from left to right, like reading it
        wait: ((x - area.left) / area.width) * 0.3 + Math.random() * 0.12,
        swing: 0.25 + Math.random() * 0.5,
        size: 1 + Math.random() * 1.2,
      }));

    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const time = Math.max(now - start, 0) / TIME;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#6ee7b7";
      for (const { angle, radius, wait, swing, size } of dots) {
        const t = Math.min(Math.max((time - wait) / 0.58, 0), 1);
        if (t === 1) continue;
        const turn = angle + Math.sin(ease(t) * Math.PI) * swing;
        const r = radius * (1 - ease(t));
        ctx.globalAlpha = 1 - t * 0.4;
        ctx.fillRect(
          cx + Math.cos(turn) * r,
          cy + Math.sin(turn) * r,
          size,
          size
        );
      }
      frame = requestAnimationFrame(draw);
    };

    document.body.append(canvas);
    box.style.color = "transparent";
    frame = requestAnimationFrame(draw);
    setTimeout(() => {
      cancelAnimationFrame(frame);
      canvas.remove();
      done();
    }, TIME);
  });

export default flyAway;
