import "./globals.css";
import { GeistMono } from "geist/font/mono";
import { pageMetadata } from "@/metadata";
import ClientLayout from "@/components/home/client-layout";

type Props = {
  children: React.ReactNode;
};

export const metadata = pageMetadata({
  title: "Rushikesh | Software Engineer",
  description:
    "Portfolio of Rushikesh, a Software Engineer from Mumbai who builds with React, Next.js, TypeScript and Node.js.",
  path: "/",
});

export default function RootLayout({ children }: Props) {
  return (
    <html lang="en" className={GeistMono.className}>
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
