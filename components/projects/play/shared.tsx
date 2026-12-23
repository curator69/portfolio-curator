import { useCallback, useEffect, useRef } from "react";

// Timeouts that can be cancelled together, and are when the page goes away.
// Demos advance on these, never on animation events: with reduced motion
// there are no animations.
export const useTimers = () => {
  const ids = useRef(new Set<ReturnType<typeof setTimeout>>());

  const clear = useCallback(() => {
    ids.current.forEach(clearTimeout);
    ids.current.clear();
  }, []);

  const later = useCallback((run: () => void, ms: number) => {
    const id = setTimeout(() => {
      ids.current.delete(id);
      run();
    }, ms);
    ids.current.add(id);
  }, []);

  useEffect(() => clear, [clear]);

  return { later, clear };
};

export const lessMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

// Lights up a box of the diagram
export const Glow = ({
  x,
  y,
  w = 124,
  bad = false,
}: {
  x: number;
  y: number;
  w?: number;
  bad?: boolean;
}) => (
  <rect
    x={x - w / 2 - 4}
    y={y - 27}
    width={w + 8}
    height={54}
    rx={14}
    fill={bad ? "#fb7185" : "#34d399"}
    fillOpacity={0.18}
    stroke={bad ? "#fb7185" : "#34d399"}
    strokeWidth={3}
    className="play-glow"
  />
);

// The picture in its frame, with the controls underneath
export const Stage = ({
  picture,
  status,
  children,
}: {
  picture: React.ReactNode;
  status: string;
  children: React.ReactNode;
}) => (
  <>
    <div
      data-hero
      data-nodrag
      className="aspect-[800/427] overflow-hidden rounded-2xl border border-white/15"
      style={{ viewTransitionName: "project-media" }}
    >
      {picture}
    </div>
    <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-start md:justify-between md:gap-10">
      {/* Room for the longest message, so the page doesn't jump */}
      <p
        role="status"
        className="min-h-[4.9rem] md:min-h-[3.25rem] max-w-[60ch] text-sm md:text-base text-gray-300 leading-relaxed"
      >
        {status}
      </p>
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        {children}
      </div>
    </div>
  </>
);
