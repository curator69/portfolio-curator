import Link from "next/link";

interface AnimatedButtonProps {
  href?: string; // without one, it's a submit button
  text: string;
  primary?: boolean;
  download?: string;
  newTab?: boolean;
  disabled?: boolean;
}

const AnimatedButton = ({
  href,
  text,
  primary = false,
  download,
  newTab,
  disabled,
}: AnimatedButtonProps) => {
  const className = `group relative overflow-hidden rounded-full border px-5 py-2.5 text-sm md:text-base whitespace-nowrap transition-colors disabled:opacity-60 disabled:cursor-wait duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 ${
    primary
      ? "border-emerald-400 bg-emerald-400 text-black"
      : "border-white/25 text-white hover:border-emerald-400 hover:text-black"
  }`;

  // The fill rises from below the button on hover
  const content = (
    <>
      <span
        className={`absolute inset-0 translate-y-full rounded-[50%] transition-[transform,border-radius] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:rounded-none ${
          primary ? "bg-white" : "bg-emerald-400"
        }`}
      />
      <span className="relative">{text}</span>
    </>
  );

  if (!href)
    return (
      <button type="submit" disabled={disabled} className={className}>
        {content}
      </button>
    );

  if (newTab)
    return (
      <a href={href} target="_blank" rel="noopener" className={className}>
        {content}
      </a>
    );

  return download ? (
    <a href={href} download={download} className={className}>
      {content}
    </a>
  ) : (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
};

export default AnimatedButton;
