import { Metadata } from "next";

// The only place the site's address is written. Change it here when it moves.
export const siteUrl = "https://portfolio-curator.vercel.app";

type Page = { title: string; description: string; path: string };

// Next replaces a parent's openGraph object instead of merging it, so every
// page builds the full set here to get its own title in link previews.
export const pageMetadata = ({ title, description, path }: Page): Metadata => {
  const fullTitle = path === "/" ? title : `${title} | Rushikesh`;
  const images = [
    {
      url: "/og.png",
      width: 1200,
      height: 630,
      alt: "Rushikesh, a Software Engineer from Mumbai, India",
    },
  ];
  return {
    metadataBase: new URL(siteUrl),
    title: fullTitle,
    description,
    authors: [{ name: "Rushikesh" }],
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "Rushikesh",
      url: path,
      title: fullTitle,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images,
    },
  };
};
