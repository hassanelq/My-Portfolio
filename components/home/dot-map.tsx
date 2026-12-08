import type { CSSProperties } from "react";
import { DecodeText } from "@/components/home/decode-text";

// A small original dot-map illustration, rendered on the server as static SVG.
// All motion is CSS (see app/motion.css): dots arrive as a wave from Casablanca,
// a sonar ripple repeats, and arcs trace where the work has travelled.
const land = [
  [
    [-167, 70],
    [-136, 72],
    [-119, 57],
    [-100, 52],
    [-79, 50],
    [-61, 47],
    [-81, 25],
    [-96, 17],
    [-113, 29],
    [-128, 49],
    [-166, 56],
  ],
  [
    [-80, 12],
    [-66, 10],
    [-49, -2],
    [-35, -10],
    [-46, -25],
    [-67, -55],
    [-76, -27],
  ],
  [
    [-18, 35],
    [0, 37],
    [12, 33],
    [35, 30],
    [50, 12],
    [39, -12],
    [18, -35],
    [5, -28],
    [-2, -7],
    [-16, 7],
  ],
  [
    [-10, 36],
    [-8, 59],
    [9, 71],
    [27, 70],
    [45, 56],
    [61, 55],
    [77, 73],
    [147, 72],
    [176, 61],
    [157, 47],
    [135, 35],
    [125, 20],
    [103, 5],
    [86, 20],
    [73, 10],
    [57, 27],
    [41, 32],
    [31, 44],
    [12, 44],
  ],
  [
    [112, -13],
    [138, -10],
    [155, -25],
    [151, -38],
    [129, -35],
    [113, -23],
  ],
  [
    [-55, 59],
    [-30, 68],
    [-24, 81],
    [-51, 83],
    [-66, 72],
  ],
  [
    [46, -13],
    [51, -16],
    [48, -26],
    [44, -25],
  ],
  [
    [129, 33],
    [143, 45],
    [146, 41],
    [136, 31],
  ],
  [
    [166, -35],
    [178, -39],
    [174, -46],
    [166, -45],
  ],
];
function inside(x: number, y: number, polygon: number[][]) {
  let yes = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i],
      [xj, yj] = polygon[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      yes = !yes;
  }
  return yes;
}
const project = (lon: number, lat: number) =>
  [((lon + 180) / 360) * 1000, (82 - lat) * 2.5] as const;

const [homeX, homeY] = project(-7.5898, 33.5731);

// Places the work has reached. Keep this list factual: each entry should be backed by the CV.
const connections = [
  // Finamaze: investment-management application deployed for Saudi Arab Bank.
  { label: "RIYADH", lon: 46.6753, lat: 24.7136 },
];

export function DotMap() {
  const dots = [];
  for (let lon = -176; lon <= 178; lon += 3.6)
    for (let lat = -54; lat <= 80; lat += 3.6) {
      if (land.some((poly) => inside(lon, lat, poly))) {
        const [cx, cy] = project(lon, lat);
        const distance = Math.hypot(cx - homeX, cy - homeY);
        dots.push(
          <circle
            key={`${lon}-${lat}`}
            className="map-dot"
            style={
              {
                "--d": `${Math.round(450 + distance * 1.6)}ms`,
              } as CSSProperties
            }
            cx={cx}
            cy={cy}
            r={1.55}
            fill="currentColor"
            opacity={0.3 + (Math.cos(lon * 0.05) + 1) * 0.18}
          />,
        );
      }
    }
  return (
    <div className="map-visual">
      <svg viewBox="0 0 1000 350" aria-hidden="true">
        <defs>
          <radialGradient id="map-ripple-gradient">
            <stop offset="0.72" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.93" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask
            id="map-ripple-mask"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1000"
            height="350"
          >
            <circle
              className="map-ripple"
              cx={homeX}
              cy={homeY}
              r="620"
              fill="url(#map-ripple-gradient)"
            />
          </mask>
        </defs>
        <g id="map-dots">{dots}</g>
        {/* A brighter copy of the dots, revealed only where the ripple passes. */}
        <use
          href="#map-dots"
          className="map-dots-lit"
          mask="url(#map-ripple-mask)"
        />
        {connections.map(({ label, lon, lat }) => {
          const [x, y] = project(lon, lat);
          // Arc below the straight line so it never crosses the Casablanca label.
          const d = `M${homeX} ${homeY} Q${(homeX + x) / 2} ${Math.max(homeY, y) + 95} ${x} ${y}`;
          return (
            <g key={label} className="map-connection">
              <path className="map-arc" d={d} pathLength={1} />
              <path className="map-arc-comet" d={d} pathLength={1} />
              <circle className="map-destination" cx={x} cy={y} r="2.4" />
              <text className="map-destination-label" x={x + 9} y={y + 4}>
                {label}
              </text>
            </g>
          );
        })}
        <circle className="map-pulse" cx={homeX} cy={homeY} r="6" />
        <circle
          className="map-pulse map-pulse-late"
          cx={homeX}
          cy={homeY}
          r="6"
        />
        <circle
          className="map-home"
          cx={homeX}
          cy={homeY}
          r="4"
          fill="#98ff38"
        />
        <circle
          className="map-home"
          cx={homeX}
          cy={homeY}
          r="10"
          fill="none"
          stroke="#98ff38"
          strokeOpacity=".4"
        />
        <path
          className="map-home-line"
          d={`M${homeX + 10} ${homeY}H560`}
          stroke="#757575"
          strokeWidth=".7"
        />
        <text
          className="map-home-label"
          x="570"
          y={homeY + 4}
          fill="#a5a5a5"
          fontSize="12"
          letterSpacing="1.5"
        >
          CASABLANCA
        </text>
      </svg>
      <div className="map-coordinate mono">
        <DecodeText text="33.5731° N / 7.5898° W" delay={500} duration={1100} />
      </div>
      <div className="map-caption mono">
        BASED IN MOROCCO
        <br />
        BUILDING WITHOUT BORDERS
      </div>
    </div>
  );
}
