"use client";

import { projects } from "@/data/projects";
import Link from "next/link";
import { useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import AnimatedButton from "@/components/home/AnimatedButton";

const filters = ["All", "Professional", "Personal"] as const;
type Filter = (typeof filters)[number];

const linkClass =
  "underline decoration-white/30 decoration-1 underline-offset-8 transition-colors duration-500 hover:text-emerald-400 hover:decoration-emerald-400";

export default function ProjectsGrid() {
  const [selected, setSelected] = useState<Filter>("All");

  // The browser animates each card from its old place to its new one.
  // Where that isn't supported, the list just updates.
  const select = (filter: Filter) => {
    const doc = document as Document & {
      startViewTransition?: (update: () => void) => unknown;
    };
    if (!doc.startViewTransition) return setSelected(filter);
    doc.startViewTransition(() => flushSync(() => setSelected(filter)));
  };

  return (
    <div className="max-w-5xl mx-auto pb-24">
      <div className="inline-flex rounded-full border border-white/15 p-1 mb-10 md:mb-14">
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
                className="absolute inset-0 rounded-full bg-emerald-400"
                style={{ viewTransitionName: "filter-pill" } as React.CSSProperties}
              />
            )}
            <span
              className="relative"
              style={{ viewTransitionName: `filter-${filter}` } as React.CSSProperties}
            >
              {filter}
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-5 md:space-y-8">
        {projects.map((project, index) =>
          selected !== "All" && project.type !== selected ? null : (
            <div
              key={project.name}
              style={{ viewTransitionName: `project-${index}` } as React.CSSProperties}
            >
              <article className="scroll-rise group grid md:grid-cols-2 gap-6 md:gap-10 items-center rounded-2xl border border-white/15 bg-black/75 p-5 sm:p-7 md:p-9 transition-colors duration-700 hover:border-emerald-400/60">
                <div className={project.image ? "" : "md:col-span-2"}>
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-bold transition-colors duration-500 group-hover:text-emerald-400">
                    {project.name}
                  </h2>
                  {project.in_progress && (
                    <p className="mt-2 text-sm text-amber-300">In progress</p>
                  )}

                  <p className="mt-4 max-w-[68ch] text-sm md:text-base text-gray-300 leading-relaxed">
                    {project.description}
                  </p>
                  <p className="mt-4 max-w-[68ch] text-sm text-gray-400">
                    {project.technologies.join(", ")}
                  </p>

                  {(project.demo_link || project.code_link) && (
                    <div className="mt-6 flex gap-7 text-sm md:text-base">
                      {project.demo_link && (
                        <Link
                          href={project.demo_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Visit ${project.name}`}
                          className={linkClass}
                        >
                          Visit site
                        </Link>
                      )}
                      {project.code_link && (
                        <Link
                          href={project.code_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View code for ${project.name}`}
                          className={linkClass}
                        >
                          View code
                        </Link>
                      )}
                    </div>
                  )}
                </div>

                {project.image && (
                  <div className="order-first md:order-none overflow-hidden rounded-xl">
                    <Image
                      src={project.image}
                      alt={`Screenshot of ${project.name}`}
                      sizes="(min-width: 768px) 460px, 100vw"
                      className="w-full h-auto transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                  </div>
                )}
              </article>
            </div>
          )
        )}
      </div>

      {selected !== "Professional" && (
        <div className="mt-14 flex justify-center">
          <AnimatedButton
            href="https://github.com/curator69"
            text="More projects on GitHub"
          />
        </div>
      )}
    </div>
  );
}
