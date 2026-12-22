import { Children } from "react";

// A paragraph whose words light up one by one as it scrolls up the screen
// (see .lit in globals.css). Elements inside it count as one word.
const LitText = ({ children }: { children: React.ReactNode }) => {
  const parts = Children.toArray(children).flatMap<React.ReactNode>((child) =>
    typeof child === "string" ? child.split(/(\s+)/).filter(Boolean) : [child]
  );

  return (
    <p className="lit-text text-base md:text-lg mb-4 md:mb-6">
      {parts.map((part, i) =>
        typeof part === "string" && !part.trim() ? (
          part
        ) : (
          <span
            key={i}
            className="lit"
            style={{ "--at": i / parts.length } as React.CSSProperties}
          >
            {part}
          </span>
        )
      )}
    </p>
  );
};

export default LitText;
