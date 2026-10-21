"use client";

import { useState, useId } from "react";

interface MonogramProps {
  letter: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

// Rounds trig output before it's stringified into SVG attributes. Math.sin/cos
// can differ by 1 ULP between Node's SSR runtime and the browser, which
// otherwise causes a hydration mismatch once the full-precision float is
// serialized into the HTML string.
const round = (n: number) => Math.round(n * 1000) / 1000;

const Monogram: React.FC<MonogramProps> = ({
  letter = "R",
  className = "",
  size = "md",
  animated = true,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const sizeClasses = {
    sm: "w-10 h-10",
    md: "w-12 h-12 sm:w-14 sm:h-14",
    lg: "w-16 h-16 sm:w-20 sm:h-20",
  };

  return (
    <div
      className={`relative ${sizeClasses[size]} ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background layers */}
      <div className="absolute inset-0 rounded-full bg-black/40 backdrop-blur-sm"></div>
      <div
        className={`absolute inset-0 rounded-full border border-emerald-500/30 transition-all duration-300 ${
          isHovered ? "border-emerald-400/60 scale-105" : ""
        }`}
      ></div>

      {/* Inner glow */}
      <div
        className={`absolute inset-1 rounded-full bg-emerald-900/5 blur-sm transition-opacity duration-300 ${
          isHovered ? "opacity-100" : "opacity-0"
        }`}
      ></div>

      {/* Stylized R with lotus/chakra elements */}
      <div className="absolute inset-0 flex items-center justify-center">
        <svg
          viewBox="0 0 100 100"
          className={`w-3/4 h-3/4 transition-all duration-300 ${
            isHovered ? "scale-110" : ""
          }`}
        >
          {/* Lotus/chakra-inspired background */}
          <g
            className={`transition-opacity duration-500 ${
              isHovered ? "opacity-100" : "opacity-70"
            }`}
          >
            {[...Array(6)].map((_, i) => (
              <path
                key={i}
                d={`M 50 50 L ${round(50 + 35 * Math.cos((i * Math.PI) / 3))} ${round(
                  50 + 35 * Math.sin((i * Math.PI) / 3)
                )} A 35 35 0 0 1 ${round(
                  50 + 35 * Math.cos(((i + 1) * Math.PI) / 3)
                )} ${round(50 + 35 * Math.sin(((i + 1) * Math.PI) / 3))} Z`}
                fill={`url(#${uid}-petalGradient)`}
                opacity="0.3"
                className={animated ? "animate-petal-pulse" : ""}
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </g>

          {/* Stylized R */}
          <g transform="translate(35, 30) scale(0.35)">
            <path
              d="M30,20 h40 a20,20 0 0 1 0,40 h-10 l25,30 h-25 l-20,-30 h-10 v30 h-20 v-70 h20 Z"
              fill={`url(#${uid}-letterGradient)`}
              className={animated ? "animate-letter-draw" : ""}
              strokeLinecap="round"
              strokeLinejoin="round"
              stroke="#10b981"
              strokeWidth="3"
            />
          </g>

          {/* Center dot */}
          <circle
            cx="50"
            cy="50"
            r="5"
            fill={`url(#${uid}-centerGradient)`}
            className={`transition-all duration-300 ${
              isHovered && animated ? "animate-center-pulse" : ""
            }`}
          />

          <defs>
            <linearGradient
              id={`${uid}-petalGradient`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.3" />
            </linearGradient>
            <linearGradient
              id={`${uid}-letterGradient`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#10b981" stopOpacity="1" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient
              id={`${uid}-centerGradient`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.7" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Animated rings */}
      <svg
        className="absolute inset-0 w-full h-full -rotate-90"
        viewBox="0 0 100 100"
      >
        {/* Outer ring */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke={`url(#${uid}-monogramGradient)`}
          strokeWidth="1.5"
          strokeDasharray="283"
          strokeDashoffset="283"
          className={animated ? "animate-monogram-draw" : ""}
        />

        {/* Inner ring - appears on hover */}
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke={`url(#${uid}-monogramGradient2)`}
          strokeWidth="1"
          strokeDasharray="239"
          strokeLinecap="round"
          style={{
            strokeDashoffset: isHovered ? "0" : "239",
            transition: "stroke-dashoffset 0.6s ease-out",
          }}
        />

        {/* Five dots */}
        {[...Array(5)].map((_, i) => (
          <circle
            key={i}
            cx={round(50 + 45 * Math.cos((i * 2 * Math.PI) / 5 - Math.PI / 2))}
            cy={round(50 + 45 * Math.sin((i * 2 * Math.PI) / 5 - Math.PI / 2))}
            r="2"
            fill="#10b981"
            className={animated ? "animate-monogram-pulse" : ""}
            style={{ animationDelay: `${i * 0.3}s` }}
          />
        ))}

        <defs>
          <linearGradient
            id={`${uid}-monogramGradient`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient
            id={`${uid}-monogramGradient2`}
            x1="100%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.2" />
          </linearGradient>
        </defs>
      </svg>

      {/* Particle effects on hover */}
      {isHovered && animated && (
        <div className="absolute inset-0">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-emerald-400 rounded-full animate-monogram-particle"
              style={{
                left: `${50 + Math.cos((i / 6) * Math.PI * 2) * 50}%`,
                top: `${50 + Math.sin((i / 6) * Math.PI * 2) * 50}%`,
                animationDelay: `${i * 0.2}s`,
              }}
            ></div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Monogram;
