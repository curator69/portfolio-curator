"use client";

import { useEffect, useRef, useState } from "react";
import { skyAt, sunTimes } from "./mumbaiSky";

const STAY = 3500; // ms the chosen hour stays before the clock returns to now
const RETURN = 900; // ms that takes

const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

// India has no daylight saving, so its clock is always UTC+5:30
const inMumbai = () => new Date(Date.now() + 330 * 60_000);
const minuteNow = () => {
  const now = inMumbai();
  return now.getUTCHours() * 60 + now.getUTCMinutes();
};
const dayOfYear = () => {
  const now = inMumbai();
  return Math.ceil((+now - Date.UTC(now.getUTCFullYear(), 0, 0)) / 86_400_000);
};

const two = (value: number) => String(value).padStart(2, "0");
const clock = (minute: number) =>
  `${two(Math.floor(minute / 60))}:${two(minute % 60)}`;

// Always the same stars, as zero-length strokes with round ends
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const starPath = (count: number) =>
  Array.from(
    { length: count },
    () => `M${Math.round(random() * 1600)} ${Math.round(random() * 800)}h0`
  ).join("");
const stars = [
  { d: starPath(70), width: 1.4, opacity: 0.55 },
  { d: starPath(22), width: 2.6, opacity: 0.85 },
];

// Home's sky follows the time in Mumbai. Dragging the clock's slider runs
// through the day; let go, and it finds its way back to now.
const Sky = () => {
  // Set after mount, so the server and browser never disagree about the time
  const [now, setNow] = useState<{ time: string; minute: number } | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const waiting = useRef<ReturnType<typeof setTimeout>>(undefined);
  const frame = useRef(0);
  const pressed = useRef(false);

  useEffect(() => {
    const tick = () =>
      setNow({ time: format.format(new Date()), minute: minuteNow() });
    tick();
    const timer = setInterval(tick, 1000);
    return () => {
      clearInterval(timer);
      clearTimeout(waiting.current);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  if (!now) return null;

  const minute = chosen ?? now.minute;
  const sky = skyAt(minute, sunTimes(dayOfYear()));

  const comeBack = (from: number) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return setChosen(null);
    const start = performance.now();
    const step = (time: number) => {
      const t = Math.min(Math.max((time - start) / RETURN, 0), 1);
      if (t === 1) return setChosen(null);
      const eased = 1 - (1 - t) ** 3;
      setChosen(Math.round(from + (minuteNow() - from) * eased));
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  const hold = () => {
    clearTimeout(waiting.current);
    cancelAnimationFrame(frame.current);
  };
  const letGo = (from: number | null) => {
    hold();
    if (from === null || pressed.current) return;
    waiting.current = setTimeout(() => comeBack(from), STAY);
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="sky absolute inset-0 overflow-hidden"
        style={{
          background: `linear-gradient(${sky.top} 35%, ${sky.low})`,
        }}
      >
        <svg
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMin slice"
          className="absolute inset-0 w-full h-full"
          stroke="#fff"
          strokeLinecap="round"
          style={{ opacity: sky.stars }}
        >
          {stars.map((star) => (
            <path
              key={star.width}
              d={star.d}
              strokeWidth={star.width}
              strokeOpacity={star.opacity}
            />
          ))}
        </svg>
        <div
          className={sky.isDay ? "sun" : "moon"}
          style={{ left: `${sky.x}%`, top: `${sky.y}%`, color: sky.light }}
        />
      </div>

      <div className="sky-clock rise absolute bottom-6 left-5 z-10 rounded-2xl bg-black/60 px-4 pt-2.5 text-sm text-gray-300">
        <p>
          <span className="text-emerald-400 tabular-nums">
            {chosen === null ? now.time : clock(chosen)}
          </span>{" "}
          in Mumbai
        </p>
        <input
          type="range"
          min={0}
          max={1439}
          value={minute}
          aria-label="Time of day for the background"
          aria-valuetext={clock(minute)}
          onChange={(e) => {
            const to = Number(e.target.value);
            setChosen(to);
            letGo(to);
          }}
          onPointerDown={() => {
            pressed.current = true;
            hold();
          }}
          onPointerUp={() => {
            pressed.current = false;
            letGo(chosen);
          }}
          onPointerCancel={() => {
            pressed.current = false;
            letGo(chosen);
          }}
          className="block h-8 w-40 cursor-pointer accent-emerald-400"
        />
      </div>
    </>
  );
};

export default Sky;
