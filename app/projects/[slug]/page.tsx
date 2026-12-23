import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/home/PageHeader";
import ProjectLinks from "@/components/projects/ProjectLinks";
import ProjectMedia from "@/components/projects/ProjectMedia";
import Greenlight from "@/components/projects/play/Greenlight";
import Samyati from "@/components/projects/play/Samyati";
import Ticketing from "@/components/projects/play/Ticketing";
import { featured } from "@/data/projects";
import { pageMetadata } from "@/metadata";

const playable = {
  samyati: Samyati,
  ticketing: Ticketing,
  greenlight: Greenlight,
};

const sizes = "(min-width: 1024px) 1024px, 100vw";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false; // anything not listed below is a 404

export const generateStaticParams = () =>
  featured.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = featured.find((p) => p.slug === slug);
  if (!project) return {};
  return pageMetadata({
    title: project.name,
    description: project.description,
    path: `/projects/${slug}`,
  });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const index = featured.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = featured[index];
  const next = featured[(index + 1) % featured.length];

  const Play =
    typeof project.visual === "string" ? playable[project.visual] : null;

  const facts = [
    ["Role", project.role],
    ["Company", project.company],
    ["When", project.date],
    ["Built with", project.technologies.join(", ")],
  ].filter(([, value]) => value);

  return (
    <div className="relative text-white p-4 sm:p-6 md:p-8 min-h-screen">
      <PageHeader title={project.name} />

      <div className="max-w-5xl mx-auto pb-24">
        {Play ? (
          <Play />
        ) : (
          <div
            data-hero
            className="aspect-[800/427] overflow-hidden rounded-2xl border border-white/15"
            style={{ viewTransitionName: "project-media" }}
          >
            <ProjectMedia project={project} sizes={sizes} priority />
          </div>
        )}

        <div className="mt-10 md:mt-16 grid gap-12 md:grid-cols-[1fr_2fr] md:gap-16">
          <dl className="space-y-6 text-sm md:text-base">
            {facts.map(([term, value]) => (
              <div key={term}>
                <dt className="text-gray-400">{term}</dt>
                <dd className="mt-1">{value}</dd>
              </div>
            ))}
          </dl>

          <div>
            <p className="text-lg md:text-2xl leading-relaxed">
              {project.description}
            </p>
            <ProjectLinks {...project} className="mt-8" />

            <h2 className="mt-12 md:mt-16 mb-2 text-2xl md:text-3xl font-bold">
              What I built
            </h2>
            <ul>
              {project.built.map((point) => (
                <li
                  key={point}
                  className="border-b border-white/15 py-5 text-sm md:text-base text-gray-300 leading-relaxed"
                >
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <nav aria-label="Projects" className="mt-16 md:mt-24">
          <Link
            href="/projects"
            data-morph={project.slug}
            className="text-gray-300 underline decoration-white/30 underline-offset-8 transition-colors duration-500 hover:text-emerald-400"
          >
            All projects
          </Link>
          <Link
            href={`/projects/${next.slug}`}
            data-morph={next.slug}
            data-project={next.slug}
            className="group mt-16 md:mt-24 block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-emerald-400"
          >
            <span className="block text-2xl md:text-4xl font-bold transition-colors duration-500 group-hover:text-emerald-400">
              Next: {next.name}
            </span>
            <span
              data-media
              aria-hidden="true"
              className="next-rise mt-6 block aspect-[800/427] overflow-hidden rounded-2xl border border-white/15 transition-colors duration-500 group-hover:border-emerald-400/60"
            >
              <ProjectMedia project={next} sizes={sizes} />
            </span>
          </Link>
        </nav>
      </div>
    </div>
  );
}
