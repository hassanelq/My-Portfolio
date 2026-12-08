import type { CSSProperties } from "react";

// Small looping previews for the "Curiosity, in practice" cards. Static SVG rendered on the
// server; the loops are CSS (app/motion.css) and stop under prefers-reduced-motion.
export type ExplorePreviewKind = "lab" | "tools" | "arcade";

const vars = (values: Record<string, number>) => values as CSSProperties;

function Lab() {
  // A call option's value against spot at four volatilities. The highlight cycles
  // through them, as if someone were moving the volatility slider.
  const strike = 150;
  const curve = (width: number) => {
    const points: string[] = [];
    for (let x = 20; x <= 280; x += 6) {
      const y =
        74 - (58 / 130) * width * Math.log(1 + Math.exp((x - strike) / width));
      points.push(`${points.length ? "L" : "M"}${x} ${y.toFixed(1)}`);
    }
    return points.join("");
  };
  return (
    <svg
      className="explore-preview"
      viewBox="0 0 300 90"
      fill="none"
      aria-hidden="true"
    >
      <path d={`M${strike} 84V14`} stroke="#333" strokeDasharray="2 4" />
      <path d={`M20 74H${strike}L280 16`} stroke="#3f3c37" />
      {[8, 16, 26, 38].map((width, i) => (
        <path
          key={width}
          className={
            i === 1 ? "preview-vol preview-vol-reference" : "preview-vol"
          }
          style={vars({ "--i": i })}
          d={curve(width)}
        />
      ))}
    </svg>
  );
}

function Tools() {
  // Twenty years of monthly saving: contributions grow linearly, compounding on top.
  const years = 20;
  return (
    <svg
      className="explore-preview"
      viewBox="0 0 300 90"
      fill="none"
      aria-hidden="true"
    >
      <path d="M10 84H290" stroke="#303030" />
      {Array.from({ length: years }, (_, i) => {
        const x = 14 + i * 14;
        // 1.7 px per yearly contribution keeps year 20 (about 75 px at 7%) inside the frame.
        const contributed = (i + 1) * 1.7;
        const total = 1.7 * ((1.07 ** (i + 1) - 1) / 0.07) * 1.07;
        return (
          <g key={i} className="preview-bar" style={vars({ "--i": i })}>
            <rect
              x={x}
              y={84 - total}
              width={8}
              height={total - contributed}
              fill="#a2937b"
            />
            <rect
              x={x}
              y={84 - contributed}
              width={8}
              height={contributed}
              fill="#3f3c37"
            />
          </g>
        );
      })}
    </svg>
  );
}

function Arcade() {
  // A fair coin, flipped sixty times: heads up, tails down. Zero house edge.
  const steps = 60;
  let y = 45;
  let seed = 7;
  const points = ["M10 45"];
  for (let i = 1; i <= steps; i++) {
    seed = (seed * 16807) % 2147483647;
    y += seed % 2 ? -4 : 4;
    y = Math.max(8, Math.min(82, y));
    points.push(`H${(10 + i * 4.6).toFixed(1)}V${y}`);
  }
  return (
    <svg
      className="explore-preview"
      viewBox="0 0 300 90"
      fill="none"
      aria-hidden="true"
    >
      <path d="M10 45H290" stroke="#303030" strokeDasharray="2 4" />
      <path className="preview-walk" pathLength={1} d={points.join("")} />
    </svg>
  );
}

const previews = { lab: Lab, tools: Tools, arcade: Arcade };

export function ExplorePreview({ kind }: { kind: ExplorePreviewKind }) {
  const Preview = previews[kind];
  return <Preview />;
}
