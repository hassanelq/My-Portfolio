"use client";
import { useEffect, useRef, useState } from "react";

// A geometric Brownian motion, ticking slowly: a quiet signal that this site simulates things.
// Seeded so the server and the browser render the same first frame.
const POINTS = 64;
const WIDTH = 150;
const HEIGHT = 26;
const SIGMA = 0.22;
const MU = 0.06;
const DT = 1 / 252;
const START = 100;

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(random: () => number) {
  const u = Math.max(random(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}

function step(price: number, random: () => number) {
  return (
    price *
    Math.exp(
      (MU - 0.5 * SIGMA ** 2) * DT + SIGMA * Math.sqrt(DT) * gaussian(random),
    )
  );
}

function initialSeries(random: () => number) {
  const series = [START];
  while (series.length < POINTS)
    series.push(step(series[series.length - 1], random));
  return series;
}

function toPath(series: number[]) {
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  return series.map((value, i) => {
    const x = (i / (POINTS - 1)) * WIDTH;
    const y = HEIGHT - 2 - ((value - min) / span) * (HEIGHT - 4);
    return [x, y] as const;
  });
}

export function LiveSparkline() {
  const [random] = useState(() => mulberry32(1973));
  const [series, setSeries] = useState(() => initialSeries(random));
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    if (root.current) observer.observe(root.current);
    const id = window.setInterval(() => {
      if (!visible || document.hidden) return;
      setSeries((s) => [...s.slice(1), step(s[s.length - 1], random)]);
    }, 850);
    return () => {
      window.clearInterval(id);
      observer.disconnect();
    };
  }, [random]);

  const points = toPath(series);
  const d = points
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("");
  const [hx, hy] = points[points.length - 1];
  const last = series[series.length - 1];
  const change = (last / series[0] - 1) * 100;

  return (
    <div className="live-sparkline mono" ref={root} aria-hidden="true">
      <span className="live-sparkline-label">SIM · GBM σ 22%</span>
      <svg
        viewBox={`-3 -3 ${WIDTH + 6} ${HEIGHT + 6}`}
        width={WIDTH + 6}
        height={HEIGHT + 6}
      >
        <path d={d} suppressHydrationWarning />
        <circle cx={hx} cy={hy} r="2" suppressHydrationWarning />
      </svg>
      <span className="live-sparkline-value" suppressHydrationWarning>
        {last.toFixed(2)}
      </span>
      <span
        className={change >= 0 ? "live-sparkline-up" : "live-sparkline-down"}
        suppressHydrationWarning
      >
        {change >= 0 ? "+" : "−"}
        {Math.abs(change).toFixed(1)}%
      </span>
    </div>
  );
}
