import Experience from "@/components/about/Experience";
import Skills from "@/components/about/Skills";
import PageHeader from "@/components/home/PageHeader";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | Rushikesh Portfolio",
  description:
    "Learn about Rushikesh — a Software Engineer from Mumbai specialising in React, Next.js, TypeScript, and full-stack development.",
  alternates: {
    canonical: "https://portfolio-curator.vercel.app/about",
  },
};

const Tech = ({ text }: { text: string }) => (
  <span className="text-emerald-400">{text}</span>
);

export default function Page() {
  return (
    <div className="relative text-white p-4 sm:p-6 md:p-8">
      <PageHeader title="About" />

      <div className="max-w-5xl mx-auto">
      <div className="mb-12 md:mb-20 max-w-[68ch] text-gray-300 leading-relaxed">
        <p className="text-base md:text-lg mb-4 md:mb-6">
          I&apos;m a Software Engineer with almost four years of production
          experience across the full stack, building with{" "}
          <Tech text="React" />, <Tech text="Next.js" />,{" "}
          <Tech text="TypeScript" />, and <Tech text="Node.js" />. I design
          component architectures and state-management layers with{" "}
          <Tech text="Redux Toolkit" />, <Tech text="Jotai" />, and{" "}
          <Tech text="Zustand" /> for applications used by 1,000+ users —
          booking platforms, real estate tools, and security dashboards — and
          I&apos;m comfortable owning a feature end to end, from REST API
          design through to a polished, accessible UI.
        </p>
        <p className="text-base md:text-lg mb-4 md:mb-6">
          I optimize for the metrics that matter: virtualizing and memoizing
          large data tables to cut render time, shaping API contracts to
          eliminate data-mismatch bugs, and tuning Core Web Vitals (I&apos;ve
          taken Lighthouse scores from the 60s into the 90s). I build
          real-time features with <Tech text="WebSockets" /> and the{" "}
          <Tech text="Google Maps API" />, write tests with{" "}
          <Tech text="Jest" /> and <Tech text="Vitest" />, and work across{" "}
          <Tech text="Vue.js" />, <Tech text="Nuxt.js" />,{" "}
          <Tech text="Golang" />, and <Tech text="Three.js" /> when a project
          calls for it.
        </p>
        <p className="text-base md:text-lg mb-4 md:mb-6">
          I care about code that&apos;s easy for the next engineer to extend —
          clear conventions, typed boundaries, and components built to be
          reused, not rewritten.
        </p>
      </div>

      <Experience />
      <Skills />
      </div>
    </div>
  );
}
