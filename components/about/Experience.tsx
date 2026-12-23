"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { data } from "@/data/experience";
import ResumeButtons from "./ResumeButtons";

const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";

const Experience = () => {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-bold">Experience</h2>
        <ResumeButtons />
      </div>

      <div className="job-list relative border-b border-white/15">
        {/* Draws itself down through the logos while scrolling */}
        <span
          aria-hidden="true"
          className="job-line absolute inset-y-0 left-[21px] md:left-[27px] w-0.5 origin-top bg-emerald-400"
        />
        {data.map((experience, index) => {
          const isOpen = open === index;

          return (
            <div
              key={experience.company_name}
              className="group border-t border-white/15"
            >
              {/* The toggle is a full-row button under the content, so the
                  company link can be clicked without nesting it in a button. */}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`experience-${index}`}
                  aria-label={`${experience.title} at ${experience.company_name}`}
                  className="absolute inset-0 w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400"
                  onClick={() => setOpen(isOpen ? null : index)}
                />

                <div className="relative pointer-events-none flex items-center gap-4 md:gap-6 py-5 md:py-7">
                  <Image
                    src={experience.icon}
                    alt=""
                    width={56}
                    height={56}
                    className="job-logo w-11 h-11 md:w-14 md:h-14 shrink-0 rounded-full object-contain"
                    style={{ background: experience.iconBg }}
                  />

                  <div
                    className={`flex-1 transition-transform duration-700 ${ease} group-hover:translate-x-2`}
                  >
                    <h3
                      className={`text-base sm:text-lg md:text-2xl font-bold transition-colors duration-500 ${
                        isOpen ? "text-emerald-400" : ""
                      }`}
                    >
                      {experience.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm md:text-base text-gray-400">
                      {experience.company_url ? (
                        <Link
                          href={experience.company_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pointer-events-auto text-white hover:underline underline-offset-4"
                        >
                          {experience.company_name}
                        </Link>
                      ) : (
                        <span className="text-white">
                          {experience.company_name}
                        </span>
                      )}
                      <span className="block sm:inline sm:ml-4">
                        {experience.date}
                      </span>
                    </p>
                  </div>

                  {/* Plus that folds into a minus */}
                  <span
                    aria-hidden="true"
                    className="relative w-4 h-4 shrink-0"
                  >
                    <span className="absolute top-1/2 left-0 w-full h-0.5 -translate-y-1/2 bg-current" />
                    <span
                      className={`absolute top-1/2 left-0 w-full h-0.5 -translate-y-1/2 bg-current transition-transform duration-700 ${ease} ${
                        isOpen ? "rotate-0" : "rotate-90"
                      }`}
                    />
                  </span>
                </div>
              </div>

              <div
                id={`experience-${index}`}
                className={`grid transition-[grid-template-rows,opacity,visibility] duration-700 ${ease} ${
                  isOpen
                    ? "visible grid-rows-[1fr] opacity-100"
                    : "invisible grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <ul className="max-w-[72ch] space-y-3 pb-8 ml-8 sm:ml-[60px] md:ml-20 text-sm md:text-base text-gray-300 leading-relaxed list-disc pl-4 marker:text-emerald-400">
                    {experience.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Experience;
