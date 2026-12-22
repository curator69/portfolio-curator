import Link from "next/link";
import CrypticName from "./CrypticName";
import Monogram from "./Monogram";

// Same lettering as the home page, lined up with the content column
const PageHeader = ({ title }: { title: string }) => (
  <header className="max-w-5xl mx-auto pt-24 md:pt-28 mb-10 md:mb-14">
    <Link
      href="/"
      aria-label="Go to home"
      className="absolute top-5 left-5 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400"
    >
      <Monogram />
    </Link>
    {/* Long titles shrink to stay on one line */}
    <div
      style={{
        fontSize: `min(11vw, 6rem, ${100 / title.length}vw, ${1120 / title.length}px)`,
      }}
    >
      <CrypticName text={title} className="uppercase leading-none" />
    </div>
  </header>
);

export default PageHeader;
