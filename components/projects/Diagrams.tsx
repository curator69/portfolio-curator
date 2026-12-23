// Pictures for projects that have no screenshot, drawn from how they really
// work. Lights run along the lines the way requests and events do.

export const Box = ({
  x,
  y,
  w = 124,
  text,
  strong = false,
}: {
  x: number;
  y: number;
  w?: number;
  text: string;
  strong?: boolean;
}) => (
  <g>
    <rect
      x={x - w / 2}
      y={y - 23}
      width={w}
      height={46}
      rx={10}
      fill={strong ? "#34d399" : "#06251b"}
      stroke="#34d399"
      strokeOpacity={strong ? 1 : 0.45}
    />
    <text
      x={x}
      y={y + 5}
      textAnchor="middle"
      fontSize={15}
      fill={strong ? "#04261c" : "#fff"}
    >
      {text}
    </text>
  </g>
);

const Line = ({ d, delay = 0 }: { d: string; delay?: number }) => (
  <g fill="none" stroke="#34d399">
    <path d={d} strokeOpacity={0.35} />
    <path
      d={d}
      pathLength={100}
      strokeWidth={2.5}
      strokeLinecap="round"
      className="signal"
      style={{ animationDelay: `${delay}s` }}
    />
  </g>
);

type DrawingProps = { under?: React.ReactNode };

export const services = [
  { name: "Auth", x: 95 },
  { name: "Tickets", x: 247 },
  { name: "Orders", x: 399 },
  { name: "Payments", x: 551 },
  { name: "Expiration", x: 703 },
];

const Ticketing = ({ under }: DrawingProps) => (
  <>
    {services.slice(0, 4).map(({ name, x }, i) => (
      <Line
        key={name}
        d={`M400 88 C400 140 ${x} 120 ${x} 177`}
        delay={i * 0.5}
      />
    ))}
    {services.slice(1).map(({ name, x }, i) => (
      <Line key={name} d={`M${x} 223 V312`} delay={1 + i * 0.4} />
    ))}
    {under}
    <Box x={400} y={65} w={180} text="Next.js client" strong />
    {services.map(({ name, x }) => (
      <Box key={name} x={x} y={200} text={name} />
    ))}
    <Box x={475} y={335} w={580} text="NATS events" />
  </>
);

export const steps = [
  { text: "Request", x: 140, y: 110, strong: true },
  { text: "Rate limit", x: 400, y: 110 },
  { text: "Sign-in check", x: 660, y: 110 },
  { text: "Permissions", x: 660, y: 290 },
  { text: "Movies", x: 400, y: 290 },
  { text: "PostgreSQL", x: 140, y: 290 },
];

const Greenlight = ({ under }: DrawingProps) => (
  <>
    {[
      "M220 110 H320",
      "M480 110 H580",
      "M660 133 V267",
      "M580 290 H480",
      "M320 290 H220",
    ].map((d, i) => (
      <Line key={d} d={d} delay={i * 0.45} />
    ))}
    {under}
    {steps.map((step) => (
      <Box key={step.text} w={160} {...step} />
    ))}
  </>
);

export const route =
  "M70 330 C190 330 200 120 340 130 S500 310 610 260 S690 110 735 90";
// `at` is how far along the route each stop is, from 0 to 1
export const stops = [
  { x: 262, y: 158, text: "Fuel", dy: -40, at: 0.3 },
  { x: 433, y: 205, text: "Food", dy: 56, at: 0.54 },
  { x: 610, y: 260, text: "Charging", dy: 52, at: 0.754 },
];

const Samyati = ({ under }: DrawingProps) => (
  <>
    {/* The corridor that gets searched, then the route inside it */}
    <path
      d={route}
      fill="none"
      stroke="#34d399"
      strokeOpacity={0.1}
      strokeWidth={84}
      strokeLinecap="round"
    />
    <Line d={route} />
    {under}
    {stops.map(({ x, y, text, dy }) => (
      <g key={text}>
        <circle cx={x} cy={y} r={16} fill="#34d399" fillOpacity={0.2} />
        <circle cx={x} cy={y} r={6} fill="#34d399" />
        <text x={x} y={y + dy} textAnchor="middle" fontSize={15} fill="#fff">
          {text}
        </text>
      </g>
    ))}
    {[
      [70, 330],
      [735, 90],
    ].map(([x, y]) => (
      <circle
        key={x}
        cx={x}
        cy={y}
        r={9}
        fill="#03150f"
        stroke="#fff"
        strokeWidth={3}
      />
    ))}
  </>
);

const diagrams = {
  samyati: {
    label:
      "Diagram: a route with a search corridor around it, and fuel, food and charging stops found along the way.",
    Drawing: Samyati,
  },
  ticketing: {
    label:
      "Diagram: a Next.js client calls the auth, tickets, orders and payments services. Tickets, orders, payments and expiration share events through NATS.",
    Drawing: Ticketing,
  },
  greenlight: {
    label:
      "Diagram: a request passes a rate limit, a sign-in check and a permissions check before it reaches the movies endpoint and PostgreSQL.",
    Drawing: Greenlight,
  },
};

export type DiagramName = keyof typeof diagrams;

type Props = {
  name: DiagramName;
  playing?: boolean; // hides the looping lights
  under?: React.ReactNode; // drawn above the lines but below the boxes
  children?: React.ReactNode; // drawn on top
} & Pick<React.SVGProps<SVGSVGElement>, "ref">;

const Diagram = ({ name, playing, under, children, ref }: Props) => {
  const { label, Drawing } = diagrams[name];
  return (
    <svg
      ref={ref}
      viewBox="0 0 800 427"
      role="img"
      aria-label={label}
      data-playing={playing || undefined}
      className="w-full h-full bg-[#03150f] [&[data-playing]_.signal]:invisible [@media(max-width:639px)]:[&_text]:text-[19px]"
    >
      <Drawing under={under} />
      {children}
    </svg>
  );
};

export default Diagram;
