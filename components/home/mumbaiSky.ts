// The sky over Mumbai at any minute of the day. Pure functions, no DOM.

const DAY = 1440; // minutes

type Colour = [r: number, g: number, b: number];

const mix = (a: Colour, b: Colour, t: number) =>
  a.map((from, i) => from + (b[i] - from) * t) as Colour;
const css = (colour: Colour) => `rgb(${colour.map(Math.round).join(" ")})`;
const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

// Sunrise and sunset in minutes. Accurate to about 15 minutes: the day's length
// follows the seasons, but noon is kept at its yearly average.
export const sunTimes = (dayOfYear: number) => {
  const length = 727 + 66 * Math.sin((2 * Math.PI * (dayOfYear - 80)) / 365);
  const noon = 758;
  return { rise: noon - length / 2, set: noon + length / 2 };
};

// Colours by how high the sun is: 1 at noon, 0 on the horizon, -1 at midnight.
// Kept dark, because white and green text sits on top at every hour.
const stops: [height: number, top: Colour, dawn: Colour, dusk: Colour][] = [
  [-0.45, [1, 3, 12], [7, 13, 34], [7, 13, 34]],
  [-0.14, [8, 14, 40], [64, 34, 70], [76, 26, 58]],
  [0.04, [14, 26, 56], [140, 78, 52], [150, 62, 22]],
  [0.35, [14, 40, 80], [112, 82, 78], [130, 78, 52]],
  [0.8, [14, 58, 112], [38, 86, 138], [38, 86, 138]],
];

export const skyAt = (
  minute: number,
  { rise, set }: { rise: number; set: number }
) => {
  const isDay = minute >= rise && minute <= set;
  // How far through the day or the night it is, from 0 to 1
  const along = isDay
    ? (minute - rise) / (set - rise)
    : ((minute - set + DAY) % DAY) / (DAY - set + rise);
  const arc = Math.sin(along * Math.PI);
  const height = isDay ? arc : -arc;

  let i = stops.findIndex(([at]) => at > height);
  if (i === -1) i = stops.length - 1;
  const b = stops[i];
  const a = stops[Math.max(i - 1, 0)];
  const t = a === b ? 0 : clamp((height - a[0]) / (b[0] - a[0]));
  const side = isDay === along < 0.5 ? 2 : 3; // morning or evening colours

  return {
    isDay,
    top: css(mix(a[1], b[1], t)),
    low: css(mix(a[side] as Colour, b[side] as Colour, t)),
    stars: clamp((-height - 0.08) / 0.4),
    // The sun by day, the moon by night: both cross from left to right. They
    // climb close to the edges and cross high up, clear of the text.
    x: 50 - 52 * Math.tanh(2.6 * Math.cos(along * Math.PI)),
    y: 92 - arc * 79,
    light: css(mix([255, 138, 76], [255, 240, 200], clamp(arc * 1.6))),
  };
};
