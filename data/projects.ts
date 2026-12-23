import { StaticImageData } from "next/image";
import xcamper from "../public/images/xcamper.webp";
import neckermann from "../public/images/neckermann.webp";

type ProjectType = "Professional" | "Personal";

type Project = {
  name: string;
  description: string;
  technologies: string[];
  code_link?: string;
  demo_link?: string;
  type: ProjectType;
};

// Featured projects get a large card and their own page at /projects/<slug>.
// The slug must be the name in lower case with dashes: the page transition
// matches the two.
export type FeaturedProject = Project & {
  slug: string;
  visual: StaticImageData | "samyati" | "ticketing" | "greenlight"; // screenshot or diagram
  role: string;
  company?: string;
  date?: string;
  built: string[];
};

export const featured: FeaturedProject[] = [
  {
    slug: "xcamper",
    name: "xCamper",
    visual: xcamper,
    description:
      "A rental platform for camper vans. Owners earn from vehicles they aren't using, and travellers book them for a trip.",
    role: "Frontend Engineer",
    company: "Schbang",
    date: "2024",
    built: [
      "Delivered the platform's Next.js frontend, with Google Maps integration and Jotai for state.",
      "Built more than 20 reusable components, and raised the Lighthouse performance score from about 65 to about 90.",
      "Built real-time chat between travellers and hosts using WebSockets.",
      "Connected a headless CMS so the content team can publish without a developer, which saves about 10 requests a month.",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "PostgreSQL",
      "WebSockets",
      "Google Maps API",
      "Jotai",
    ],
    demo_link: "https://xcamper.com/about",
    type: "Professional",
  },
  {
    slug: "neckermann",
    name: "Neckermann",
    visual: neckermann,
    description:
      "A UK travel site for booking hotels, flights and holiday packages.",
    role: "Frontend Developer",
    company: "WeAssemble",
    date: "2022 to 2024",
    built: [
      "Led the frontend from start to finish in Next.js, TypeScript and Tailwind CSS.",
      "Built secure sign-in and real-time availability for flights and hotels.",
      "Built the seat selection step, so travellers can choose where they sit while booking.",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "PostgreSQL",
      "WebSockets",
      "Google Maps API",
    ],
    demo_link: "https://neckermanntravel.co.uk",
    type: "Professional",
  },
  {
    slug: "samyati",
    name: "Samyati",
    visual: "samyati",
    description:
      "A navigation app for road trips. It finds fuel, charging and rest stops along the route itself, not just near where you are.",
    role: "Personal project",
    built: [
      "Built a search that follows the route, puts up to 25 stops in order, and warns about long gaps without fuel or charging. EV drivers can filter by power and connector.",
      "Built navigation that knows which stops you've passed or skipped, reroutes around what's left, and decides which voice prompt matters most.",
      "Kept Google Maps costs down by loading place details only when tapped, and refreshing arrival times only while moving.",
    ],
    technologies: [
      "React Native",
      "TypeScript",
      "Google Maps Platform",
      "Turf.js",
    ],
    type: "Personal",
  },
  {
    slug: "ticketing",
    name: "Ticketing",
    visual: "ticketing",
    description:
      "An app for buying and selling event tickets, split into small services that each do one job and talk to each other through events.",
    role: "Personal project",
    built: [
      "Split the app into auth, tickets, orders, payments and expiration services, each with its own data store and deployment.",
      "Connected tickets, orders, payments and expiration through NATS events instead of direct calls. An unpaid order expires on its own through a Redis queue.",
      "Took payments with Stripe and built the storefront in Next.js.",
      "Set up Kubernetes to run everything, and GitHub Actions to test the auth service on every pull request.",
    ],
    technologies: [
      "TypeScript",
      "Node.js",
      "Express",
      "MongoDB",
      "Redis",
      "NATS",
      "Stripe",
      "Next.js",
      "Docker",
      "Kubernetes",
    ],
    code_link: "https://github.com/curator69/ticketing",
    type: "Personal",
  },
  {
    slug: "greenlight-api",
    name: "Greenlight API",
    visual: "greenlight",
    description:
      "A JSON API for movie data, written in Go. It covers what a real API needs around its endpoints: accounts, permissions and limits.",
    role: "Personal project",
    built: [
      "Built endpoints to list, add, update and delete movies, with filtering, sorting and pages.",
      "Added sign-up with email activation, token login, and separate read and write permissions.",
      "Added rate limiting, CORS, crash recovery and live metrics as middleware around every request.",
      "Managed the PostgreSQL schema with versioned migrations.",
    ],
    technologies: ["Go", "PostgreSQL"],
    code_link: "https://github.com/curator69/greenlight-api",
    type: "Personal",
  },
];

export const more: Project[] = [
  {
    name: "Mapp",
    description:
      "A map for construction companies, with a timeline slider that shows sites, schedules and documents across the city.",
    technologies: ["Next.js", "TypeScript", "MongoDB", "NestJS"],
    type: "Professional",
  },
  {
    name: "Roamy",
    description:
      "An event booking platform for concerts and sports, where people can also create events and choose who gets access.",
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "WebSockets"],
    type: "Professional",
  },
  {
    name: "AI Discussion",
    description:
      "Pick a topic and two AI models, then watch them debate it. In progress.",
    technologies: ["Next.js", "Node.js", "OpenAI"],
    type: "Personal",
  },
  {
    name: "Snippetbox",
    description:
      "A web app for saving and sharing text snippets, with accounts and tests.",
    technologies: ["Go", "MySQL"],
    code_link: "https://github.com/curator69/snippetbox",
    type: "Personal",
  },
  {
    name: "RSS aggregator",
    description:
      "A backend that follows RSS feeds for each user and collects new posts in the background.",
    technologies: ["Go", "Chi", "PostgreSQL"],
    code_link: "https://github.com/curator69/rssagg",
    type: "Personal",
  },
  {
    name: "React file tree",
    description:
      "A small example of building a nested file tree with recursion.",
    technologies: ["React", "TypeScript", "Tailwind CSS"],
    code_link: "https://github.com/curator69/react-recursion-file-tree-example",
    demo_link: "https://react-recursion-file-tree-example.vercel.app/",
    type: "Personal",
  },
  {
    name: "Old portfolio",
    description: "My previous site, built around 3D scenes.",
    technologies: ["React Three Fiber", "Three.js", "Tailwind CSS"],
    code_link: "https://github.com/curator69/portfolioV2",
    type: "Personal",
  },
];
