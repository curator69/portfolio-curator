"use client";

import { useEffect, useRef, useState } from "react";
import AnimatedButton from "@/components/home/AnimatedButton";
import Diagram, { route, stops } from "../Diagrams";
import { lessMotion, Stage } from "./shared";

const LENGTH = 180; // km, for a made-up trip
const NEAR = 0.07; // how close to a stop counts as there
const DRIVE = 9000; // ms from start to finish

// Rounded, so screen readers aren't told about every kilometre
const roughly = (part: number) =>
  Math.max(Math.round((part * LENGTH) / 10), 1) * 10;

const PlaySamyati = () => {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const frame = useRef(0);
  const [driving, setDriving] = useState(false);
  const [car, setCar] = useState({ at: 0, x: 70, y: 330, angle: 0 });
  const at = car.at;

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const point = (at: number) => {
    const line = path.current!;
    return line.getPointAtLength(at * line.getTotalLength());
  };

  const moveTo = (to: number) => {
    const at = Math.min(Math.max(to, 0), 1);
    const { x, y } = point(at);
    const a = point(Math.max(at - 0.005, 0));
    const b = point(Math.min(at + 0.005, 1));
    const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    setCar({ at, x, y, angle });
  };

  const stop = () => {
    cancelAnimationFrame(frame.current);
    setDriving(false);
  };

  const drive = () => {
    if (driving) return stop();
    const from = at === 1 ? 0 : at;
    if (lessMotion())
      return moveTo(stops.find((s) => s.at > from + 0.001)?.at ?? 1);
    setDriving(true);
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      const to = from + (now - start) / DRIVE;
      moveTo(to);
      if (to < 1) frame.current = requestAnimationFrame(tick);
      else setDriving(false);
    };
    frame.current = requestAnimationFrame(tick);
  };

  // Follows the pointer along the road. Only looks close to where the car is,
  // so it can't jump to another part of the route.
  const onDrag = (e: React.PointerEvent<SVGGElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const matrix = svg.current?.getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse()
    );
    let best = at;
    let closest = Infinity;
    for (let to = Math.max(at - 0.15, 0); to <= at + 0.15; to += 0.004) {
      const spot = point(Math.min(to, 1));
      const distance = Math.hypot(spot.x - x, spot.y - y);
      if (distance < closest) {
        closest = distance;
        best = to;
      }
    }
    moveTo(best);
  };

  const here = stops.find((s) => Math.abs(s.at - at) < NEAR);
  const next = stops.find((s) => s.at > at);
  const status =
    at === 0
      ? "Drag the car along the route, or press Drive. Stops light up as you reach them."
      : at === 1
        ? "You've arrived. Every stop was on the way, so you never had to turn back."
        : here
          ? `${here.text} stop, right on your route.`
          : next
            ? `Next stop: ${next.text}, in about ${roughly(next.at - at)} km.`
            : `No more stops. About ${roughly(1 - at)} km to go.`;

  return (
    <Stage
      status={status}
      picture={
        <Diagram
          ref={svg}
          name="samyati"
          playing={at > 0}
          under={
            <path
              ref={path}
              d={route}
              pathLength={100}
              fill="none"
              stroke="#34d399"
              strokeWidth={5}
              strokeDasharray={`${at * 100} 200`}
              visibility={at ? "visible" : "hidden"}
            />
          }
        >
          {at > 0 &&
            stops.map((s) => (
              <circle
                key={s.text}
                cx={s.x}
                cy={s.y}
                r={s === here ? 30 : 0}
                fill="#34d399"
                fillOpacity={0.3}
                stroke="#34d399"
                strokeWidth={3}
                style={{ transition: "r 0.5s var(--ease)" }}
              />
            ))}
          <g
            transform={`translate(${car.x} ${car.y})`}
            className="cursor-grab active:cursor-grabbing"
            style={{ touchAction: "none" }}
            onPointerDown={(e) => {
              stop();
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={onDrag}
          >
            <circle r={52} fill="transparent" />
            {at === 0 && (
              <circle
                r={20}
                fill="none"
                stroke="#fff"
                strokeWidth={2}
                className="play-hint"
              />
            )}
            <circle r={17} fill="#fff" />
            <path
              d="M9 0 L-6 -7 L-3 0 L-6 7 Z"
              fill="#04261c"
              transform={`rotate(${car.angle})`}
            />
          </g>
        </Diagram>
      }
    >
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(at * 100)}
        aria-label="Position along the route"
        aria-valuetext={`${Math.round(at * LENGTH)} of ${LENGTH} km`}
        onChange={(e) => {
          stop();
          moveTo(Number(e.target.value) / 100);
        }}
        className="h-11 w-40 cursor-pointer accent-emerald-400"
      />
      <AnimatedButton
        primary
        text={driving ? "Pause" : at === 1 ? "Drive again" : "Drive"}
        onClick={drive}
      />
    </Stage>
  );
};

export default PlaySamyati;
