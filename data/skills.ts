import type { StaticImageData } from "next/image";
import typescript from "../public/icons/skills/typescript.svg";
import javascript from "../public/icons/skills/javascript.svg";
import react from "../public/icons/skills/react.svg";
import nextjs from "../public/icons/skills/nextjs.svg";
import vuejs from "../public/icons/skills/vuejs.webp";
import nuxtjs from "../public/icons/skills/nuxtjs.svg";
import reactNative from "../public/icons/skills/reactNative.webp";
import tailwindcss from "../public/icons/skills/tailwindcss.svg";
import threejs from "../public/icons/skills/threejs.webp";
import reduxtoolkit from "../public/icons/skills/reduxtoolkit.webp";
import zustand from "../public/icons/skills/zustand.webp";
import jotai from "../public/icons/skills/jotai.webp";
import nodejs from "../public/icons/skills/nodejs.svg";
import express from "../public/icons/skills/express.svg";
import nestjs from "../public/icons/skills/nestjs.svg";
import golang from "../public/icons/skills/golang.webp";
import postgresql from "../public/icons/skills/postgresql.svg";
import mongodb from "../public/icons/skills/mongodb.svg";
import docker from "../public/icons/skills/docker.webp";
import kubernetes from "../public/icons/skills/kubernetes.webp";

type Skill = { name: string; imageUrl: StaticImageData; type: string };

export const skills: Skill[] = [
  { name: "TypeScript", imageUrl: typescript, type: "Frontend" },
  { name: "JavaScript", imageUrl: javascript, type: "Frontend" },
  { name: "React", imageUrl: react, type: "Frontend" },
  { name: "Next.js", imageUrl: nextjs, type: "Frontend" },
  { name: "Vue.js", imageUrl: vuejs, type: "Frontend" },
  { name: "Nuxt.js", imageUrl: nuxtjs, type: "Frontend" },
  { name: "React Native", imageUrl: reactNative, type: "Frontend" },
  { name: "Tailwind CSS", imageUrl: tailwindcss, type: "Frontend" },
  { name: "Three.js", imageUrl: threejs, type: "Frontend" },
  { name: "Redux Toolkit", imageUrl: reduxtoolkit, type: "State" },
  { name: "Zustand", imageUrl: zustand, type: "State" },
  { name: "Jotai", imageUrl: jotai, type: "State" },
  { name: "Node.js", imageUrl: nodejs, type: "Backend" },
  { name: "Express", imageUrl: express, type: "Backend" },
  { name: "NestJS", imageUrl: nestjs, type: "Backend" },
  { name: "Go", imageUrl: golang, type: "Backend" },
  { name: "PostgreSQL", imageUrl: postgresql, type: "Data and deployment" },
  { name: "MongoDB", imageUrl: mongodb, type: "Data and deployment" },
  { name: "Docker", imageUrl: docker, type: "Data and deployment" },
  { name: "Kubernetes", imageUrl: kubernetes, type: "Data and deployment" },
];
