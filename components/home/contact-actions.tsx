"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

// Copies the address for visitors without a mail client set up. The mailto link stays primary.
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(id);
  }, [copied]);
  return (
    <button
      type="button"
      className="copy-email mono"
      data-copied={copied}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
        } catch {
          // Clipboard unavailable (insecure context or denied): the mailto link still works.
        }
      }}
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      <span aria-live="polite">{copied ? "COPIED" : "COPY ADDRESS"}</span>
    </button>
  );
}

// A link that leans toward the pointer when it comes near, with its icon leaning further.
// Only for precise pointers, and never under prefers-reduced-motion.
export function MagneticLink({
  href,
  className,
  label,
  children,
}: {
  href: string;
  className?: string;
  label: string;
  children: React.ReactNode;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const node = link.current;
    if (
      !node ||
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const reach = 140;
    const pull = 0.2;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = node.getBoundingClientRect();
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height / 2);
        const near = Math.hypot(dx, dy) < reach;
        node.style.setProperty("--mx", `${near ? dx * pull : 0}px`);
        node.style.setProperty("--my", `${near ? dy * pull : 0}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <a
      ref={link}
      href={href}
      className={`magnetic ${className ?? ""}`}
      aria-label={label}
    >
      <span className="magnetic-inner">{children}</span>
    </a>
  );
}
