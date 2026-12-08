"use client";
import { useSyncExternalStore } from "react";

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Casablanca",
  hour: "2-digit",
  minute: "2-digit",
});

// The clock is an external store: the browser ticks it, and React re-renders only when
// the displayed minute changes. The server snapshot is empty because the page is
// pre-rendered at build time, when the real time is unknown.
function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
}
const getSnapshot = () => formatter.format(new Date());
const getServerSnapshot = () => "";

export function LocalTime() {
  const time = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!time) return null;
  const [hours, minutes] = time.split(":");
  return (
    <time
      className="local-time mono"
      aria-label={`Local time in Casablanca: ${time}`}
    >
      {hours}
      <span className="local-time-colon" aria-hidden="true">
        :
      </span>
      {minutes}
    </time>
  );
}
