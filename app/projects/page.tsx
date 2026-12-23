import PageHeader from "@/components/home/PageHeader";
import ProjectsGrid from "@/components/projects/ProjectsGrid";
import { pageMetadata } from "@/metadata";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Selected work by Rushikesh, from travel booking platforms to Go APIs and event-driven services.",
  path: "/projects",
});

export default function Page() {
  return (
    <div className="relative text-white p-4 sm:p-6 md:p-8 min-h-screen">
      <PageHeader title="Projects" />

      <ProjectsGrid />
    </div>
  );
}
