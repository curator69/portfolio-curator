"use client";

import { featured, more } from "@/data/projects";
import Link from "next/link";
import { useState } from "react";
import { flushSync } from "react-dom";
import AnimatedButton from "@/components/home/AnimatedButton";
import ProjectLinks from "./ProjectLinks";
import ProjectMedia from "./ProjectMedia";

const filters = ["All", "Professional", "Personal"] as const;
type Filter = (typeof filters)[number];

export default function ProjectsGrid() {
  const [selected, setSelected] = useState<Filter>("All");
  const shown = (project: { type: string }) =>
    selected === "All" || project.type === selected;

  // The browser animates each card from its old place to its new one.
  // Where that isn't supported, the list just updates.
  const select = (filter: Filter) => {
    if (!("startViewTransition" in document)) return setSelected(filter);
    const root = document.documentElement;
    root.setAttribute("data-filtering", "");
    document
      .startViewTransition(() => flushSync(() => setSelected(filter)))
      .finished.finally(() => root.removeAttribute("data-filtering"));
  };

  return (
    <div className="max-w-5xl mx-auto pb-24">
      <div className="inline-flex rounded-full border border-white/15 bg-black/60 p-1 mb-10 md:mb-14">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={selected === filter}
            className={`relative rounded-full px-4 sm:px-6 py-2 text-sm md:text-base transition-colors duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400 ${
              selected === filter
                ? "text-black"
                : "text-white hover:text-emerald-400"
            }`}
            onClick={() => select(filter)}
          >
            {selected === filter && (
              <span
                data-card
                className="absolute inset-0 rounded-full bg-emerald-400"
                style={{ viewTransitionName: "filter-pill" }}
              />
            )}
            <span
              data-card
              className="relative"
              style={{ viewTransitionName: `filter-${filter}` }}
            >
              {filter}
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-5 md:space-y-8">
        {featured.filter(shown).map((project) => (
          <div
            key={project.slug}
            data-card
            data-project={project.slug}
            style={{ viewTransitionName: `project-${project.slug}` }}
          >
            <article className="scroll-rise group relative grid md:grid-cols-2 gap-6 md:gap-10 items-center rounded-2xl border border-white/15 bg-black/75 p-5 sm:p-7 md:p-9 transition-colors duration-700 hover:border-emerald-400/60 focus-within:border-emerald-400/60">
              <div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold transition-colors duration-500 group-hover:text-emerald-400">
                  {/* Stretched over the whole card */}
                  <Link
                    href={`/projects/${project.slug}`}
                    data-morph={project.slug}
                    className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-emerald-400"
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
                className="order-first md:order-none aspect-[800/427] overflow-hidden rounded-xl"
              >
                <div className="w-full h-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
                  <ProjectMedia
                    project={project}
                    sizes="(min-width: 768px) 460px, 100vw"
                  />
                </div>
              </div>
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
            text="More on GitHub"
          />
        </div>
      )}
    </div>
  );
}
