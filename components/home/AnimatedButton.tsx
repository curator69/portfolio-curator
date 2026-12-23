"use client";

import Link from "next/link";

interface AnimatedButtonProps {
  href?: string; // without one, it's a button: `onClick`, or else submit
  onClick?: () => void;
  text: string;
  primary?: boolean;
  download?: string;
  newTab?: boolean;
  disabled?: boolean;
}

// Leans towards the cursor, and springs back when it leaves
const magnet = {
  style: {
    transition:
      "color 0.5s, background-color 0.5s, border-color 0.5s, translate 0.6s cubic-bezier(0.3, 1.9, 0.5, 1)",
  },
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
    if (
      e.pointerType !== "mouse" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const el = e.currentTarget;
    const x = e.nativeEvent.offsetX - el.offsetWidth / 2;
    const y = e.nativeEvent.offsetY - el.offsetHeight / 2;
    el.style.translate = `${x * 0.18}px ${y * 0.35}px`;
  },
  onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.translate = "";
  },
};

const AnimatedButton = ({
  href,
  onClick,
  text,
  primary = false,
  download,
  newTab,
  disabled,
}: AnimatedButtonProps) => {
  const className = `group relative overflow-hidden rounded-full border px-5 py-2.5 text-sm md:text-base whitespace-nowrap disabled:opacity-60 disabled:cursor-wait aria-disabled:opacity-60 aria-disabled:cursor-wait focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 ${
    primary
      ? "border-emerald-400 bg-emerald-400 text-black"
      : "border-white/25 text-white hover:border-emerald-400 hover:text-black"
  }`;

  // The fill rises from below the button on hover
  const content = (
    <>
      <span
        className={`pointer-events-none absolute inset-0 translate-y-full rounded-[50%] transition-[transform,border-radius] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:rounded-none ${
          primary ? "bg-white" : "bg-emerald-400"
        }`}
      />
      <span className="relative pointer-events-none">{text}</span>
    </>
  );

  if (!href)
    return (
      <button
        type={onClick ? "button" : "submit"}
        // Ignoring clicks instead of `disabled` keeps the keyboard's place
        onClick={disabled ? undefined : onClick}
        aria-disabled={(onClick && disabled) || undefined}
        disabled={!onClick && disabled}
        className={className}
        {...magnet}
      >
        {content}
      </button>
    );

  if (newTab)
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener"
        className={className}
        {...magnet}
      >
        {content}
      </a>
    );

  return download ? (
    <a href={href} download={download} className={className} {...magnet}>
      {content}
    </a>
  ) : (
    <Link href={href} className={className} {...magnet}>
      {content}
    </Link>
  );
};

export default AnimatedButton;
