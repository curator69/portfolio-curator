import PageHeader from "@/components/home/PageHeader";
import ProjectsGrid from "@/components/projects/ProjectsGrid";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects | Rushikesh Portfolio",
  description:
    "Explore Rushikesh's professional and personal projects — from travel platforms and mapping tools to open-source Go APIs and React apps.",
  alternates: {
    canonical: "https://portfolio-curator.vercel.app/projects",
  },
};

export default function Page() {
  return (
    <div className="relative text-white p-4 sm:p-6 md:p-8 min-h-screen">
      <PageHeader title="Projects" />

      <ProjectsGrid />
    </div>
  );
}
