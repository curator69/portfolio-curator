import PageHeader from "@/components/home/PageHeader";
import ContactForm from "@/components/contact/ContactForm";
import CopyEmail from "@/components/contact/CopyEmail";
import { socials } from "@/data/socials";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact | Rushikesh Portfolio",
  description:
    "Get in touch with Rushikesh. Available for freelance work and open to new opportunities.",
  alternates: {
    canonical: "https://portfolio-curator.vercel.app/contact",
  },
};

export default function Page() {
  return (
    <div className="relative text-white p-4 sm:p-6 md:p-8 min-h-screen">
      <PageHeader title="Contact" />

      <div className="max-w-5xl mx-auto pb-24 grid lg:grid-cols-2 gap-16 lg:gap-24">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold">
            Have a project in mind?
          </h2>
          <p className="mt-5 md:mt-7 max-w-[48ch] text-sm md:text-base text-gray-300 leading-relaxed">
            I&apos;m available for freelance work and open to new opportunities.
            Send me a message, or just say hello.
          </p>

          <div className="mt-10 md:mt-14">
            <CopyEmail />
            {socials.map(({ name, href }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between border-t border-white/15 py-5 transition-colors duration-500 hover:text-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400"
              >
                <span className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2">
                  {name}
                </span>
                <svg
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  className="w-4 h-4 fill-none stroke-current stroke-[1.5] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 group-hover:-translate-y-1"
                >
                  <path d="M3 13 13 3M5 3h8v8" />
                </svg>
              </a>
            ))}
            <p className="border-t border-white/15 pt-5 text-sm text-gray-400">
              Based in Mumbai, India. Available remotely worldwide.
            </p>
          </div>
        </div>

        <ContactForm />
      </div>
    </div>
  );
}
