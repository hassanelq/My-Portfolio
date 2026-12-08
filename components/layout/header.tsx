"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, ViewTransition } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { navigation, site } from "@/content/site";
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Sticky header: hidden while scrolling down, back as soon as the reader scrolls up.
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 8);
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 140);
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  const concealed = hidden && !open;
  // Lets sticky elements elsewhere (the tools sidebar) sit below the header when it shows.
  useEffect(() => {
    document.documentElement.dataset.header = concealed ? "hidden" : "shown";
  }, [concealed]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return (
    <header
      className="site-header"
      data-hidden={concealed}
      data-scrolled={scrolled || open}
    >
      <div className="header-inner">
        <Link
          className="wordmark"
          href="/"
          onClick={() => setOpen(false)}
          aria-label={`${site.name}, home`}
        >
          <span className="brand-symbol" aria-hidden="true">
            h<span>e</span>
          </span>
          <span>
            {site.name}
            <span className="wordmark-dot">.</span>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              href={item.href}
              key={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
            >
              {item.label}
              {pathname === item.href && (
                // Same name on every page: the dot slides from the old link to the new one.
                <ViewTransition name="nav-dot" share="nav-dot" default="none">
                  <span className="nav-dot" aria-hidden="true" />
                </ViewTransition>
              )}
            </Link>
          ))}
        </nav>
        <a className="header-contact" href={`mailto:${site.email}`}>
          Let’s talk <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <button
          className="menu-toggle"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <nav
          id="mobile-navigation"
          className="mobile-nav"
          aria-label="Mobile navigation"
        >
          {navigation.map((item, index) => (
            <Link
              href={item.href}
              key={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <span className="mono">0{index + 1}</span>
              {item.label}
              <ArrowUpRight size={18} />
            </Link>
          ))}
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </nav>
      )}
    </header>
  );
}
