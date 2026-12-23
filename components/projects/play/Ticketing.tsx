"use client";

import { useEffect, useState } from "react";
import AnimatedButton from "@/components/home/AnimatedButton";
import Diagram, { Box, services } from "../Diagrams";
import { Glow, Stage, useTimers } from "./shared";

type Service = "Auth" | "Tickets" | "Orders" | "Payments" | "Expiration";
type Step = {
  text: string;
  from?: Service[]; // these publish the event
  to?: Service[]; // these receive it
  call?: Service; // the client calls this one directly
  event?: string;
  ticket?: string;
};

const STEP = 2300; // ms, enough to read a step
const WINDOW = 15 * 60; // seconds an order is held for
const HOLD = 14000; // ms those 15 minutes take here

const at = (name: Service) => services.find((s) => s.name === name)!.x;

const buy: Step[] = [
  { text: "The site sends your order to the orders service.", call: "Orders" },
  {
    text: "Orders saves it and publishes an event. It doesn't know or care who is listening.",
    from: ["Orders"],
    event: "OrderCreated",
  },
  {
    text: "Tickets reserves the ticket, Payments keeps a copy of the order, and Expiration starts a 15-minute timer.",
    to: ["Tickets", "Payments", "Expiration"],
    event: "OrderCreated",
    ticket: "Reserved",
  },
];

const pay: Step[] = [
  {
    text: "Payments checks that the order is yours and still open, then hands over to Stripe.",
    call: "Payments",
  },
  {
    text: "Payments publishes an event of its own.",
    from: ["Payments"],
    event: "PaymentCreated",
  },
  {
    text: "Orders marks the order as complete. The ticket is yours.",
    to: ["Orders"],
    event: "PaymentCreated",
    ticket: "Sold",
  },
];

const expire: Step[] = [
  {
    text: "Time's up. Expiration says so, and leaves the decision to Orders.",
    from: ["Expiration"],
    event: "ExpirationComplete",
  },
  {
    text: "Orders sees that nobody paid, and cancels the order.",
    to: ["Orders"],
    event: "ExpirationComplete",
  },
  {
    text: "Orders publishes that too.",
    from: ["Orders"],
    event: "OrderCancelled",
  },
  {
    text: "Tickets puts the ticket back on sale, and Payments won't accept money for it any more.",
    to: ["Tickets", "Payments"],
    event: "OrderCancelled",
    ticket: "On sale",
  },
];

const Clock = () => {
  const [left, setLeft] = useState(WINDOW);
  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => {
      const gone = (performance.now() - start) / HOLD;
      setLeft(Math.max(Math.round(WINDOW * (1 - gone)), 0));
    }, 100);
    return () => clearInterval(id);
  }, []);
  return (
    <>
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
    </>
  );
};

const PlayTicketing = () => {
  const { later, clear } = useTimers();
  const [phase, setPhase] = useState<"idle" | "busy" | "waiting">("idle");
  const [step, setStep] = useState<Step | null>(null);
  const [ticket, setTicket] = useState("On sale");

  const run = (steps: Step[], done: () => void) => {
    clear();
    setPhase("busy");
    const show = (next: Step) => {
      setStep(next);
      if (next.ticket) setTicket(next.ticket);
    };
    show(steps[0]);
    steps
      .slice(1)
      .forEach((next, i) => later(() => show(next), STEP * (i + 1)));
    later(done, STEP * steps.length);
  };

  const finish = () => setPhase("idle");

  const start = () => {
    setTicket("On sale");
    run(buy, () => {
      setPhase("waiting");
      setStep({
        text: "The ticket is held for you. Pay for it, or let the 15 minutes run out.",
      });
      later(() => run(expire, finish), HOLD);
    });
  };

  const lines = [
    ...(step?.call
      ? [`M400 88 C400 140 ${at(step.call)} 120 ${at(step.call)} 177`]
      : []),
    ...(step?.from ?? []).map((name) => `M${at(name)} 223 V312`),
    ...(step?.to ?? []).map((name) => `M${at(name)} 312 V223`),
  ];
  const lit = [step?.call, ...(step?.from ?? []), ...(step?.to ?? [])];
  const waiting = phase === "waiting";

  return (
    <Stage
      status={
        step?.text ??
        "Buy a ticket, and follow your order through the services."
      }
      picture={
        <Diagram
          name="ticketing"
          playing={step !== null}
          under={lines.map((d) => (
            <g key={`${step?.text}${d}`} fill="none" strokeLinecap="round">
              <path d={d} stroke="#34d399" strokeWidth={3} />
              <path
                d={d}
                pathLength={100}
                stroke="#fff"
                strokeWidth={5}
                className="play-packet"
              />
            </g>
          ))}
        >
          {step?.event && (
            <Box x={475} y={335} w={580} text={step.event} strong />
          )}
          {lit.map(
            (name) =>
              name && <Glow key={`${step?.text}${name}`} x={at(name)} y={200} />
          )}
          {waiting && (
            <>
              <Glow x={at("Expiration")} y={200} />
              <text
                x={at("Expiration")}
                y={160}
                textAnchor="middle"
                fontSize={22}
                fill="#34d399"
              >
                <Clock />
              </text>
            </>
          )}
        </Diagram>
      }
    >
      <p className="mr-2 text-sm md:text-base">
        <span className="text-gray-400">Ticket: </span>
        <span className="text-emerald-400">{ticket}</span>
      </p>
      <AnimatedButton
        primary
        disabled={phase === "busy"}
        onClick={waiting ? () => run(pay, finish) : start}
        text={
          waiting
            ? "Pay"
            : step && phase === "idle"
              ? "Buy another"
              : "Buy a ticket"
        }
      />
    </Stage>
  );
};

export default PlayTicketing;
