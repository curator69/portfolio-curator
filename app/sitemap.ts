import type { MetadataRoute } from "next";
import { featured } from "@/data/projects";
import { siteUrl } from "@/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const projects = featured.map(({ slug }) => `/projects/${slug}`);
  return ["", "/about", "/projects", ...projects, "/contact"].map((path) => ({
    url: siteUrl + path,
  }));
}
