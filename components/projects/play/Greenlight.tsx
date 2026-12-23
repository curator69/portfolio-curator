"use client";

import { useEffect, useRef, useState } from "react";
import AnimatedButton from "@/components/home/AnimatedButton";
import Diagram, { steps } from "../Diagrams";
import { Glow, lessMotion, Stage, useTimers } from "./shared";

// The API's own defaults: 2 requests a second, with bursts of 4
const RATE = 2;
const BURST = 4;
const LEG = 300; // ms from one box to the next

type Kind = "read" | "write";
type Request = { id: number; stop: number; ok: boolean; delay: number };

const RATE_LIMIT = 1;
const SIGN_IN = 2;
const PERMISSIONS = 3;
const DATABASE = steps.length - 1;

const results: Record<number, string> = {
  [RATE_LIMIT]:
    "429 Too Many Requests. You get a burst of 4, then 2 more every second.",
  [SIGN_IN]: "401 Unauthorized. You need to sign in first.",
  [PERMISSIONS]:
    "403 Forbidden. New accounts can read movies, but not add them.",
  [DATABASE]: "200 OK. Every check passed, and the movies came back.",
};

const Dot = ({ stop, ok, delay }: Request) => {
  const ref = useRef<SVGCircleElement>(null);
  useEffect(() => {
    if (lessMotion()) return;
    const flight = ref.current?.animate(
      steps
        .slice(0, stop + 1)
        .map(({ x, y }) => ({ transform: `translate(${x}px, ${y}px)` })),
      { duration: LEG * stop, delay, fill: "both" }
    );
    return () => flight?.cancel();
  }, [stop, delay]);
  return (
    <circle
      ref={ref}
      r={8}
      fill={ok ? "#fff" : "#fb7185"}
      transform="translate(-50 -50)" // out of sight until it flies
    />
  );
};

const PlayGreenlight = () => {
  const { later } = useTimers();
  const bucket = useRef({ tokens: BURST, time: 0 });
  const nextId = useRef(0);
  const [tokens, setTokens] = useState(BURST);
  const [signedIn, setSignedIn] = useState(true);
  const [flying, setFlying] = useState<Request[]>([]);
  const [hits, setHits] = useState<{ id: number; stop: number; ok: boolean }[]>(
    []
  );
  const [status, setStatus] = useState("");

  const refill = () => {
    const now = performance.now();
    const { tokens, time } = bucket.current;
    bucket.current = {
      tokens: Math.min(BURST, tokens + ((now - time) / 1000) * RATE),
      time: now,
    };
    setTokens(Math.floor(bucket.current.tokens));
  };

  // Shows the tokens coming back, and stops once they all have
  const full = tokens === BURST;
  useEffect(() => {
    if (full) return;
    const id = setInterval(refill, 100);
    return () => clearInterval(id);
  }, [full]);

  const send = (kind: Kind, count = 1) => {
    refill();
    const wave = Array.from({ length: count }, (_, i): Request => {
      let stop = DATABASE;
      if (bucket.current.tokens < 1) stop = RATE_LIMIT;
      else {
        bucket.current.tokens--;
        if (!signedIn) stop = SIGN_IN;
        else if (kind === "write") stop = PERMISSIONS;
      }
      return {
        id: nextId.current++,
        stop,
        ok: stop === DATABASE,
        delay: i * 70,
      };
    });
    setTokens(Math.floor(bucket.current.tokens));
    setFlying((all) => [...all, ...wave]);

    const still = lessMotion();
    let last = 0;
    wave.forEach(({ id, stop, ok, delay }) => {
      const lands = still ? 0 : delay + LEG * stop;
      last = Math.max(last, lands);
      later(() => {
        setFlying((all) => all.filter((r) => r.id !== id));
        setHits((all) => [
          ...all.filter((hit) => hit.stop !== stop),
          { id, stop, ok },
        ]);
      }, lands);
      later(
        () => setHits((all) => all.filter((hit) => hit.id !== id)),
        lands + 1400
      );
    });
    later(() => {
      const blocked = wave.filter((r) => r.stop === RATE_LIMIT).length;
      setStatus(
        count === 1
          ? results[wave[0].stop]
          : `${count - blocked} got past the rate limit. ${blocked} were stopped with 429 Too Many Requests.${
              signedIn ? "" : " The rest failed the sign-in check."
            }`
      );
    }, last);
  };

  return (
    <Stage
      status={
        status ||
        "Send a request and see how far it gets. Then try to break the rate limit."
      }
      picture={
        <Diagram
          name="greenlight"
          playing={status !== "" || flying.length > 0}
          under={flying.map((request) => (
            <Dot key={request.id} {...request} />
          ))}
        >
          {hits.map(({ id, stop, ok }) => (
            <Glow
              key={id}
              x={steps[stop].x}
              y={steps[stop].y}
              w={160}
              bad={!ok}
            />
          ))}
          <text x={400} y={70} textAnchor="middle" fontSize={15} fill="#9ca3af">
            {tokens} of {BURST} left
          </text>
        </Diagram>
      }
    >
      <label className="mr-1 flex cursor-pointer items-center gap-2 py-2 text-sm md:text-base">
        <input
          type="checkbox"
          checked={signedIn}
          onChange={(e) => setSignedIn(e.target.checked)}
          className="h-4 w-4 accent-emerald-400"
        />
        Signed in
      </label>
      <AnimatedButton primary text="Get movies" onClick={() => send("read")} />
      <AnimatedButton text="Add a movie" onClick={() => send("write")} />
      <AnimatedButton text="Send 10 at once" onClick={() => send("read", 10)} />
    </Stage>
  );
};

export default PlayGreenlight;
