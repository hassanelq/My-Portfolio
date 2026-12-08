// Abstract static diagrams give each project a visual identity without embedding demos.
// Each kind illustrates the project's subject. Strokes marked `mark-draw` (pathLength 1)
// and groups marked `mark-fade` are animated on scroll by app/motion.css. On hover, a
// `mark-trace` pulse runs along each diagram's primary line.
export type ProjectMarkKind =
  | "payoff"
  | "smile"
  | "frontier"
  | "curves"
  | "signal"
  | "regression"
  | "pipeline";

const HIGHLIGHT = "#e4e1d9";
const SECONDARY = "#6f6759";
const MUTED = "#555";

// Deterministic pseudo-noise in [-1, 1], so server and client render identical SVG.
const noise = (i: number) => (((i * 37 + 11) % 23) / 11.5 - 1) * 0.9;

function sample(f: (x: number) => number, from: number, to: number, step = 5) {
  const points: string[] = [];
  for (let x = from; x <= to; x += step)
    points.push(`${points.length ? "L" : "M"}${x} ${f(x).toFixed(1)}`);
  return points.join("");
}

function Line({
  d,
  color = HIGHLIGHT,
  opacity,
  dash,
  trace,
}: {
  d: string;
  color?: string;
  opacity?: number;
  dash?: boolean;
  trace?: boolean;
}) {
  const line = (
    <path
      className={dash ? undefined : "mark-draw"}
      pathLength={dash ? undefined : 1}
      d={d}
      stroke={color}
      strokeOpacity={opacity}
      strokeDasharray={dash ? "2 4" : undefined}
    />
  );
  if (!trace) return line;
  return (
    <>
      {line}
      <path className="mark-trace" pathLength={1} d={d} />
    </>
  );
}

function Payoff() {
  // A call option: the kinked payoff at expiry, and its smooth value before expiry.
  const strike = 170;
  const value = (x: number) =>
    110 - (80 / 120) * 22 * Math.log(1 + Math.exp((x - strike) / 22));
  return (
    <>
      <Line d={`M${strike} 125V40`} color="#3a3a3a" dash />
      <Line d={`M40 110H${strike}L290 30`} color={SECONDARY} />
      <Line d={sample(value, 40, 290)} trace />
    </>
  );
}

function Smile() {
  // Implied volatility across strikes: market quotes and two calibrated maturities.
  const short = (x: number) => 100 - 0.0045 * (x - 180) ** 2;
  const long = (x: number) => 106 - 0.0022 * (x - 180) ** 2;
  return (
    <>
      <Line d={sample(long, 50, 290)} color={SECONDARY} opacity={0.6} />
      <Line d={sample(short, 50, 290)} trace />
      <g className="mark-fade">
        {Array.from({ length: 12 }, (_, i) => {
          const x = 60 + i * 20;
          return (
            <circle
              key={x}
              cx={x}
              cy={short(x) + noise(i) * 5}
              r={2}
              fill={SECONDARY}
            />
          );
        })}
      </g>
    </>
  );
}

function Frontier() {
  // Feasible portfolios under the efficient frontier, with the chosen allocation circled.
  return (
    <>
      <Line d="M55 125 Q80 60 270 20" color="#d9d6cd" trace />
      <g className="mark-fade">
        {Array.from({ length: 60 }, (_, i) => (
          <circle
            key={i}
            cx={70 + ((i * 31) % 208)}
            cy={40 + ((i * 47) % 82)}
            r={1.9}
            fill={SECONDARY}
          />
        ))}
        <circle
          className="mark-target"
          cx="118"
          cy="57"
          r="5"
          stroke="#f3f3f3"
        />
      </g>
    </>
  );
}

function Curves() {
  // A family of term structures, one highlighted. On hover the family fans out, like a rate shock.
  const curve = (i: number) =>
    `M30 ${115 - i * 5} C 85 ${120 - i * 9}, 140 ${15 + i * 12}, 292 ${25 + i * 12}`;
  return (
    <>
      <g className="mark-fan">
        {[0, 1, 2, 4, 5, 6].map((i) => (
          <Line key={i} d={curve(i)} color={SECONDARY} opacity={0.45} />
        ))}
      </g>
      <Line d={curve(3)} trace />
    </>
  );
}

function Signal() {
  // Daily sentiment scores around neutral, with their moving average.
  const score = (i: number) => Math.sin(i * 0.55) * 26 + noise(i) * 16;
  const bars = Array.from({ length: 18 }, (_, i) => ({
    x: 45 + i * 14,
    s: score(i),
  }));
  const average = bars
    .map(({ x }, i) => {
      const window = bars.slice(Math.max(0, i - 2), i + 1);
      const mean = window.reduce((sum, b) => sum + b.s, 0) / window.length;
      return `${i ? "L" : "M"}${x + 3} ${(75 - mean).toFixed(1)}`;
    })
    .join("");
  return (
    <>
      <Line d="M30 75H300" color="#303030" dash />
      <g className="mark-fade">
        {bars.map(({ x, s }, i) => (
          <rect
            key={x}
            className={
              s > 0 ? "mark-bar mark-bar-up" : "mark-bar mark-bar-down"
            }
            style={{ "--i": i } as React.CSSProperties}
            x={x}
            y={s > 0 ? 75 - s : 75}
            width={6}
            height={Math.max(1, Math.abs(s))}
            fill={s > 0 ? "#8d7e68" : "#3f3c37"}
          />
        ))}
      </g>
      <Line d={average} trace />
    </>
  );
}

function Regression() {
  // Observed prices around a fitted line, with one valuation circled.
  const fit = (x: number) => 115 - 0.3 * (x - 40);
  return (
    <>
      <Line d={`M40 ${fit(40) - 16}L290 ${fit(290) - 16}`} color={MUTED} dash />
      <Line d={`M40 ${fit(40) + 16}L290 ${fit(290) + 16}`} color={MUTED} dash />
      <g className="mark-fade">
        {Array.from({ length: 34 }, (_, i) => {
          const x = 48 + ((i * 53) % 236);
          return (
            <circle
              key={i}
              cx={x}
              cy={fit(x) + noise(i) * 15}
              r={1.9}
              fill={SECONDARY}
            />
          );
        })}
        <circle
          className="mark-target"
          cx="214"
          cy={fit(214) - 4}
          r="5"
          stroke="#f3f3f3"
        />
      </g>
      <Line d={`M40 ${fit(40)}L290 ${fit(290)}`} color="#d9d6cd" trace />
    </>
  );
}

function Pipeline() {
  // Three stages connected in sequence: intake, production, delivery.
  return (
    <>
      {[45, 135, 225].map((x, i) => (
        <g key={x}>
          <rect
            className="mark-draw"
            pathLength={1}
            x={x}
            y={40 + (i % 2) * 20}
            width="50"
            height="48"
            rx="3"
            stroke={i === 1 ? "#d9d6cd" : SECONDARY}
          />
          <g className="mark-fade">
            <path
              d={`M${x + 13} ${60 + (i % 2) * 20}h24m-24 8h14`}
              stroke="#626262"
            />
          </g>
          {i < 2 && (
            <Line
              d={`M${x + 50} ${65 + (i % 2) * 20}h20v${i === 0 ? 20 : -20}h20`}
              color={MUTED}
            />
          )}
        </g>
      ))}
      {/* An order travelling through intake, production and delivery. */}
      <path
        className="mark-trace"
        pathLength={1}
        d="M95 65h20v20h20H185h20v-20h20"
      />
    </>
  );
}

const marks: Record<ProjectMarkKind, () => React.ReactNode> = {
  payoff: Payoff,
  smile: Smile,
  frontier: Frontier,
  curves: Curves,
  signal: Signal,
  regression: Regression,
  pipeline: Pipeline,
};

export function ProjectMark({ kind }: { kind: ProjectMarkKind }) {
  const Mark = marks[kind];
  return (
    <svg
      className="project-mark"
      viewBox="0 0 320 150"
      fill="none"
      aria-hidden="true"
    >
      <path
        className="mark-draw"
        pathLength={1}
        d="M20 125H300"
        stroke="#303030"
      />
      <path
        className="mark-draw"
        pathLength={1}
        d="M30 135V15"
        stroke="#303030"
      />
      <Mark />
    </svg>
  );
}
