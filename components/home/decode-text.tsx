"use client";
import { useLayoutEffect, useRef } from "react";

const DIGITS = "0123456789";
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function scramble(text: string, resolved: number) {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (i < resolved) out += c;
    else if (/[0-9]/.test(c))
      out += DIGITS[Math.floor(Math.random() * DIGITS.length)];
    else if (/[A-Z]/.test(c))
      out += LETTERS[Math.floor(Math.random() * LETTERS.length)];
    else out += c;
  }
  return out;
}

// Mono text that "recomputes" itself once: characters cycle, then lock in left to right.
// The server renders the final text, so it stays readable without JavaScript.
export function DecodeText({
  text,
  delay = 0,
  duration = 900,
}: {
  text: string;
  delay?: number;
  duration?: number;
}) {
  // Written straight to the DOM: ~25 updates a second should not re-render React.
  const output = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const node = output.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let frame = 0;
    let last = 0;
    const start = performance.now() + delay;
    node.textContent = scramble(text, 0);
    const tick = (now: number) => {
      const progress = Math.max(0, (now - start) / duration);
      if (progress >= 1) {
        node.textContent = text;
        return;
      }
      // Step at ~25 fps: a mechanical cadence reads better than a smooth blur.
      if (now - last > 40) {
        last = now;
        node.textContent = scramble(text, Math.floor(progress * text.length));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      node.textContent = text;
    };
  }, [text, delay, duration]);

  return (
    <>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true" ref={output}>
        {text}
      </span>
    </>
  );
}
