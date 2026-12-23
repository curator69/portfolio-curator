"use client";

import { useEffect, useState } from "react";

const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

// Renders after mount so the server and browser never disagree about the time
const Clock = () => {
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!time) return null;

  return (
    <div
      data-nodrag
      className="rise absolute bottom-7 left-6 text-sm text-gray-400"
    >
      <span className="text-emerald-400 tabular-nums">{time}</span> in Mumbai
    </div>
  );
};

export default Clock;
