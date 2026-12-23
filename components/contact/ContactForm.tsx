"use client";

import { useState } from "react";
import { PULSE } from "@/components/Content/Backdrop";
import AnimatedButton from "@/components/home/AnimatedButton";
import flyAway from "./flyAway";

const ease = "duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]";

const fieldClass =
  "peer block w-full resize-none rounded-none border-b border-white/25 bg-transparent pt-7 pb-3 text-base text-white outline-none [color-scheme:dark]";

// The label rests inside the field and floats up once it's focused or filled
const labelClass = `pointer-events-none absolute left-0 top-7 origin-left -translate-y-7 scale-[0.85] text-gray-400 transition-[transform,color] ${ease} peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-7 peer-focus:scale-[0.85] peer-focus:text-emerald-400`;

const lineClass = `absolute bottom-0 left-0 h-0.5 w-full origin-left scale-x-0 bg-emerald-400 transition-transform ${ease} peer-focus:scale-x-100`;

type Status = "idle" | "sending" | "sent";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.error ?? "Your message didn't send. Please try again.");
        setStatus("idle");
        return;
      }
      // Already sent, so trouble drawing this must not look like a failure
      await flyAway(form.querySelector("textarea")!).catch(() => {});
      setStatus("sent");
      window.dispatchEvent(new Event(PULSE));
    } catch {
      setError("Couldn't connect. Check your internet and try again.");
      setStatus("idle");
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className="rise self-center">
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className="w-14 h-14 fill-none stroke-emerald-400 stroke-2"
        >
          <circle cx="24" cy="24" r="22" pathLength={1} className="draw" />
          <path
            d="m15 25 6 6 12-13"
            pathLength={1}
            className="draw"
            style={{ animationDelay: "0.45s" }}
          />
        </svg>
        <h2 className="mt-6 text-2xl md:text-3xl font-bold">Message sent</h2>
        <p className="mt-3 text-gray-300">
          Thanks for reaching out. I&apos;ll reply by email.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-8 underline decoration-white/30 underline-offset-8 transition-colors duration-500 hover:text-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="relative">
        <input
          id="contact-name"
          name="name"
          autoComplete="name"
          placeholder=" "
          maxLength={100}
          required
          className={fieldClass}
        />
        <label htmlFor="contact-name" className={labelClass}>
          Your name
        </label>
        <span className={lineClass} />
      </div>

      <div className="relative">
        <input
          id="contact-email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder=" "
          maxLength={254}
          required
          className={fieldClass}
        />
        <label htmlFor="contact-email" className={labelClass}>
          Your email
        </label>
        <span className={lineClass} />
      </div>

      <div className="relative">
        <textarea
          id="contact-message"
          name="message"
          placeholder=" "
          rows={5}
          maxLength={5000}
          required
          className={fieldClass}
        />
        <label htmlFor="contact-message" className={labelClass}>
          Your message
        </label>
        <span className={lineClass} />
      </div>

      {/* Bot trap: see app/api/contact/route.ts */}
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      <AnimatedButton
        primary
        disabled={status === "sending"}
        text={status === "sending" ? "Sending…" : "Send message"}
      />
    </form>
  );
}
