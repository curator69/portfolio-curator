import { useRef, useState } from "react";

type Props<T extends string> = {
  options: readonly T[];
  selected: T;
  onSelect: (option: T) => void;
};

const cell = "px-1 py-2 text-center text-[13px] sm:text-sm md:text-base";

// Pick an option by clicking it, or by dragging the pill onto it. The pill is a
// green copy of the row, clipped to one cell, so letters turn dark exactly
// where it covers them.
export default function Filter<T extends string>({
  options,
  selected,
  onSelect,
}: Props<T>) {
  const last = options.length - 1;
  const [pill, setPill] = useState(options.indexOf(selected)); // can sit between two
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{
    x: number;
    y: number;
    from: number;
    to: number;
    moved: boolean;
  } | null>(null);

  const settle = (index: number) => {
    setPill(index);
    setDragging(false);
    if (options[index] !== selected) onSelect(options[index]);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const { clientX: x, clientY: y } = e;
    drag.current = { x, y, from: pill, to: pill, moved: false };
    // Keep receiving moves once the cursor leaves the filter. Capturing on the
    // button, not the row, keeps plain clicks working.
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start || !e.buttons) return;
    const dx = e.clientX - start.x;
    if (!start.moved) {
      if (Math.hypot(dx, e.clientY - start.y) < 5) return; // still a click
      start.moved = true;
      setDragging(true);
    }
    const width = e.currentTarget.clientWidth / options.length;
    start.to = Math.min(last, Math.max(0, start.from + dx / width));
    setPill(start.to);
  };

  const onPointerEnd = () => {
    if (drag.current?.moved) settle(Math.round(drag.current.to));
    else drag.current = null;
  };

  const columns = { gridTemplateColumns: `repeat(${options.length}, 1fr)` };
  const step = 100 / options.length;

  return (
    <div
      className="w-full max-w-md rounded-full border border-white/15 bg-black/60 p-1 mb-10 md:mb-14"
      style={{ viewTransitionName: "project-filter" }}
    >
      <div
        role="group"
        data-nodrag
        aria-label="Filter projects"
        className={`relative grid touch-pan-y select-none ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={columns}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={(e) => {
          // The click that follows a drag has already been handled
          if (drag.current?.moved && e.detail) e.stopPropagation(); // detail is 0 for keys
          drag.current = null;
        }}
      >
        {options.map((option, index) => (
          <button
            key={option}
            type="button"
            aria-pressed={selected === option}
            className={`${cell} cursor-[inherit] rounded-full transition-colors duration-500 hover:text-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400`}
            onClick={() => settle(index)}
          >
            {option}
          </button>
        ))}

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 grid bg-emerald-400 text-black ${
            dragging
              ? ""
              : "transition-[clip-path] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          }`}
          style={{
            ...columns,
            clipPath: `inset(0 ${(last - pill) * step}% 0 ${pill * step}% round 999px)`,
          }}
        >
          {options.map((option) => (
            <span key={option} className={cell}>
              {option}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
