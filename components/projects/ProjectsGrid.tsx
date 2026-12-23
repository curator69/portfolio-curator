"use client";

import { featured, more } from "@/data/projects";
import Link from "next/link";
import { useState } from "react";
import { flushSync } from "react-dom";
import AnimatedButton from "@/components/home/AnimatedButton";
import Filter from "./Filter";
import ProjectLinks from "./ProjectLinks";
import ProjectMedia from "./ProjectMedia";
import useStack, { PEEK } from "./useStack";

const filters = ["All", "Professional", "Personal"] as const;
type FilterName = (typeof filters)[number];

// Tilts the picture towards the cursor and brings the "Open" label along
const onCardMove = (e: React.PointerEvent<HTMLElement>) => {
  if (
    e.pointerType !== "mouse" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const card = e.currentTarget;
  const media = card.querySelector<HTMLElement>("[data-media]")!;
  const box = card.getBoundingClientRect();
  const x = e.clientX - box.left - media.offsetLeft;
  const y = e.clientY - box.top - media.offsetTop;
  const { offsetWidth: w, offsetHeight: h } = media;
  const over = x > 0 && y > 0 && x < w && y < h;
  card.toggleAttribute("data-over", over);
  card.style.setProperty("--x", `${e.clientX - box.left}px`);
  card.style.setProperty("--y", `${e.clientY - box.top}px`);
  media.style.transform = over
    ? `perspective(900px) rotateX(${(0.5 - y / h) * 10}deg) rotateY(${(x / w - 0.5) * 12}deg)`
    : "";
};

const onCardLeave = (e: React.PointerEvent<HTMLElement>) => {
  e.currentTarget.removeAttribute("data-over");
  e.currentTarget.querySelector<HTMLElement>("[data-media]")!.style.transform =
    "";
};

export default function ProjectsGrid() {
  const [selected, setSelected] = useState<FilterName>("All");
  const stack = useStack(selected);
  const shown = (project: { type: string }) =>
    selected === "All" || project.type === selected;

  // The browser animates each card from its old place to its new one.
  // Where that isn't supported, the list just updates.
  const select = (filter: FilterName) => {
    if (!("startViewTransition" in document)) return setSelected(filter);
    const root = document.documentElement;
    root.setAttribute("data-filtering", "");
    document
      .startViewTransition(() => flushSync(() => setSelected(filter)))
      .finished.finally(() => root.removeAttribute("data-filtering"));
  };

  return (
    <div className="max-w-5xl mx-auto pb-24">
      <Filter options={filters} selected={selected} onSelect={select} />

      <div ref={stack} className="grid grid-cols-1 gap-5 md:gap-8">
        {featured.filter(shown).map((project, index) => (
          <div
            key={project.slug}
            data-card
            data-project={project.slug}
            // Only where a whole card fits on screen
            className="top-[var(--top)] [@media(min-height:680px)]:sticky"
            style={
              {
                viewTransitionName: `project-${project.slug}`,
                "--top": `${72 + index * PEEK}px`,
              } as React.CSSProperties
            }
          >
            <article
              onPointerMove={onCardMove}
              onPointerLeave={onCardLeave}
              className="scroll-rise group relative origin-top grid md:grid-cols-2 gap-6 md:gap-10 items-center rounded-2xl border border-white/15 bg-[#040a08] p-5 sm:p-7 md:p-9 transition-colors duration-700 hover:border-emerald-400/60 focus-within:border-emerald-400/60"
            >
              <div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold transition-colors duration-500 group-hover:text-emerald-400">
                  {/* Stretched over the whole card */}
                  <Link
                    href={`/projects/${project.slug}`}
                    data-morph={project.slug}
                    className="outline-none group-data-[over]:cursor-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-emerald-400"
                  >
                    {project.name}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-gray-400">
                  {project.company
                    ? `${project.role} at ${project.company}`
                    : project.role}
                </p>
                <p className="mt-4 text-sm md:text-base text-gray-300 leading-relaxed">
                  {project.description}
                </p>
                <ProjectLinks {...project} className="relative w-fit mt-6" />
              </div>

              <div
                data-media
                // Tilting lifts it above the card's link, so let clicks through
                className="pointer-events-none order-first md:order-none aspect-[800/427] overflow-hidden rounded-xl transition-transform duration-500 ease-out"
              >
                <div className="w-full h-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
                  <ProjectMedia
                    project={project}
                    priority={index === 0}
                    sizes="(min-width: 768px) 460px, 100vw"
                  />
                </div>
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 transition-transform duration-300 ease-out"
                style={{ transform: "translate(var(--x, 0), var(--y, 0))" }}
              >
                <span className="absolute grid place-items-center w-20 h-20 -left-10 -top-10 rounded-full bg-emerald-400 text-black text-sm scale-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[over]:scale-100">
                  Open
                </span>
              </span>
            </article>
          </div>
        ))}
      </div>

      <h2
        data-card
        className="mt-16 md:mt-24 mb-4 text-2xl md:text-3xl font-bold"
        style={{ viewTransitionName: "more-title" }}
      >
        More projects
      </h2>
      <ul>
        {more.filter(shown).map((project, index) => (
          <li
            key={project.name}
            data-card
            style={{ viewTransitionName: `more-${index}-${project.type}` }}
            className="grid gap-x-8 gap-y-3 border-t border-white/15 py-6 md:grid-cols-[220px_1fr_220px] md:items-baseline"
          >
            <h3 className="text-lg font-bold">{project.name}</h3>
            <div>
              <p className="text-sm md:text-base text-gray-300 leading-relaxed">
                {project.description}
              </p>
              <p className="mt-2 text-sm text-gray-400">
                {project.technologies.join(", ")}
              </p>
            </div>
            <ProjectLinks {...project} className="md:justify-end" />
          </li>
        ))}
      </ul>

      {selected !== "Professional" && (
        <div className="mt-14 flex justify-center">
          <AnimatedButton
            href="https://github.com/curator69"
            newTab
            text="More on GitHub"
          />
        </div>
      )}
    </div>
  );
}
