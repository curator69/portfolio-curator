import Image from "next/image";
import type { FeaturedProject } from "@/data/projects";
import Diagram from "./Diagrams";

type Props = {
  project: FeaturedProject;
  sizes: string;
  priority?: boolean;
};

const ProjectMedia = ({ project, sizes, priority }: Props) =>
  typeof project.visual === "string" ? (
    <Diagram name={project.visual} />
  ) : (
    <Image
      src={project.visual}
      alt={`Screenshot of ${project.name}`}
      sizes={sizes}
      preload={priority}
      className="w-full h-full object-cover object-top"
    />
  );

export default ProjectMedia;
