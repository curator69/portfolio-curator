"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { skills } from "@/data/skills";
import { createPile } from "./pile";

const skillTypes = Array.from(new Set(skills.map((skill) => skill.type)));

const Skills = () => {
  const arena = useRef<HTMLDivElement>(null);
  const pile = useRef<ReturnType<typeof createPile> | null>(null);
  const [piled, setPiled] = useState(true);
  // Without scripts, or with reduced motion, this stays a plain sorted list
  const playful = useSyncExternalStore(
    () => () => {},
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
  const loose = playful && piled;

  useLayoutEffect(() => {
    if (!playful || !arena.current) return;
    const created = createPile(arena.current);
    pile.current = created;
    return () => created.destroy();
  }, [playful]);

  return (
    <section className="mt-16 md:mt-24 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 md:mb-10">
        <h2 className="text-2xl md:text-3xl font-bold">
          Skills &amp; Technologies
        </h2>
        {playful && (
          <button
            type="button"
            className="underline decoration-white/30 underline-offset-8 text-sm md:text-base transition-colors duration-500 hover:text-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400"
            onClick={() => {
              pile.current?.setPiled(!piled);
              setPiled(!piled);
            }}
          >
            {piled ? "Sort by type" : "Drop them"}
          </button>
        )}
      </div>

      <div
        ref={arena}
        className={`relative transition-[height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          playful ? "overflow-hidden border-b border-white/15" : ""
        }`}
      >
        <div className="space-y-8 md:space-y-10 pb-8">
          {skillTypes.map((type) => (
            <div
              key={type}
              className="grid md:grid-cols-[200px_1fr] gap-3 md:gap-6"
            >
              <h3
                className={`text-emerald-400 md:pt-2 transition-opacity duration-500 ${
                  loose ? "opacity-0" : ""
                }`}
              >
                {type}
              </h3>

              <ul className="flex flex-wrap gap-2">
                {skills
                  .filter((skill) => skill.type === type)
                  .map((skill) => (
                    <li
                      key={skill.name}
                      data-nodrag
                      className={`flex items-center gap-2.5 rounded-full border border-white/15 bg-black py-1.5 pl-1.5 pr-4 text-sm whitespace-nowrap hover:border-emerald-400 ${
                        loose
                          ? "touch-pan-y select-none cursor-grab active:cursor-grabbing will-change-transform"
                          : ""
                      }`}
                    >
                      <span className="grid place-items-center w-7 h-7 rounded-full bg-gray-800 p-1.5">
                        <Image
                          src={skill.imageUrl}
                          alt=""
                          width={20}
                          height={20}
                          draggable={false}
                          className="w-full h-full object-contain"
                        />
                      </span>
                      {skill.name}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
