import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Github, Search, Moon, Sun, PanelLeft, Download, BookOpen, Code2, Gauge } from "lucide-react";
import { Logo } from "./Logo";
import { GITHUB } from "../lib/site";
import { useTheme } from "../lib/theme";

const LINKS = [
  { to: "/docs/start", label: "Docs", icon: BookOpen },
  { to: "/#examples", label: "Examples", icon: Code2 },
  { to: "/#performance", label: "Benchmarks", icon: Gauge },
];

export function Navbar({ onSearch, onMenu }: { onSearch: () => void; onMenu: () => void }) {
  const { pathname, hash, key } = useLocation();
  const onDocs = pathname.startsWith("/docs");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggle } = useTheme();

  useEffect(() => setOpen(false), [key]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const activeIndex = onDocs ? 0 : LINKS.findIndex((l) => l.to === pathname + hash);

  return (
    <header
      className={`masthead sticky top-0 z-40 transition-[background-color,border-color] duration-300 ${
        scrolled || onDocs ? "border-b border-line bg-bg/85 backdrop-blur-md" : "border-b border-line/60 bg-bg"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6">
        {onDocs && (
          <IconButton onClick={onMenu} label="Open docs menu" className="lg:hidden">
            <PanelLeft size={19} />
          </IconButton>
        )}
        <Logo />

        <NavPills activeIndex={activeIndex} />

        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={onSearch}
            className="doc-search press group flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm text-fg-dim hover:border-fg-dim/50 hover:text-fg"
            aria-label="Search the docs"
          >
            <Search size={15} className="transition-transform duration-300 group-hover:scale-110" />
            <span className="hidden lg:inline">Search docs</span>
            <kbd className="hidden rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-fg-muted sm:inline">
              {typeof navigator !== "undefined" && navigator.platform.includes("Mac") ? "⌘ K" : "Ctrl K"}
            </kbd>
          </button>

          <IconButton onClick={toggle} label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>
            <span className="day-switch relative block h-[18px] w-[18px]">
              <Sun
                size={18}
                className={`absolute inset-0 transition-all duration-500 ${theme === "dark" ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
              />
              <Moon
                size={18}
                className={`absolute inset-0 transition-all duration-500 ${theme === "dark" ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"}`}
              />
            </span>
          </IconButton>

          <a
            href={GITHUB}
            target="_blank"
            rel="noreferrer"
            className="press hidden rounded-xl p-2 text-fg-muted hover:bg-surface-2 hover:text-fg-strong sm:block"
            aria-label="Lumen on GitHub"
          >
            <Github size={19} />
          </a>

          <Link to="/#install"
            className="download press ml-1 hidden items-center gap-2 rounded-full bg-fg-strong px-4 py-2 text-sm font-semibold text-bg hover:bg-brand hover:text-on-brand lg:flex"
          >
            <Download size={15} /> Install
          </Link>

          {!onDocs && (
            <button
              onClick={() => setOpen((o) => !o)}
              className="press relative h-10 w-10 rounded-xl hover:bg-surface-2 md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              <span
                className={`absolute left-1/2 top-1/2 h-0.5 w-5 -translate-x-1/2 rounded bg-fg-strong transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-[5px]"}`}
              />
              <span
                className={`absolute left-1/2 top-1/2 h-0.5 w-5 -translate-x-1/2 rounded bg-fg-strong transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-[5px]"}`}
              />
            </button>
          )}
        </div>
      </div>

      {/* Mobile menu for the landing page (docs pages use the sidebar). */}
      {!onDocs && (
        <div
          className={`grid overflow-hidden transition-[grid-template-rows] duration-500 ease-[var(--ease-out-expo)] md:hidden ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <nav
            className={`min-h-0 bg-bg px-4 transition-[visibility] duration-500 ${open ? "visible" : "invisible"}`}
          >
            <div className="space-y-1 py-3">
              {LINKS.map((l, i) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium text-fg transition-all duration-500 hover:bg-surface-2 ${
                    open ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
                  }`}
                  style={{ transitionDelay: open ? `${i * 50 + 80}ms` : "0ms" }}
                >
                  <l.icon size={16}/> {l.label}
                </Link>
              ))}
              <Link to="/#install"
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 font-semibold text-on-brand"
              >
                <Download size={16} /> Install Lumen
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

// Desktop links with a flat pill that slides to the active item.
function NavPills({ activeIndex }: { activeIndex: number }) {
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [hover, setHover] = useState<number | null>(null);
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);
  const target = hover ?? (activeIndex >= 0 ? activeIndex : null);

  useLayoutEffect(() => {
    if (target == null) return setBox(null);
    const el = refs.current[target];
    if (el) setBox({ left: el.offsetLeft, width: el.offsetWidth });
  }, [target]);

  return (
    <nav className="routes relative ml-3 hidden lg:ml-7 items-center text-sm md:flex" onBlur={() => setHover(null)} onMouseLeave={() => setHover(null)}>
      <span
        aria-hidden
        className="route-track absolute top-0 h-full transition-all duration-300 ease-[var(--ease-out-expo)]"
        style={{
          left: box?.left ?? 0,
          width: box?.width ?? 0,
          opacity: box ? 1 : 0,
        }}
      />
      {LINKS.map((l, i) => (
        <Link
          key={l.to}
          to={l.to}
          ref={(el) => {
            refs.current[i] = el;
          }}
          onMouseEnter={() => setHover(i)}
          onFocus={() => setHover(i)}
          aria-current={i === activeIndex ? "page" : undefined}
          className={`relative flex items-center gap-2 rounded-xl px-3 py-2 font-semibold transition-colors ${
            i === activeIndex || i === hover ? "text-fg-strong" : "text-fg-muted"
          }`}
        >
          <l.icon size={16}/> {l.label}
        </Link>
      ))}
    </nav>
  );
}

function IconButton({
  onClick,
  label,
  children,
  className = "",
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`press rounded-xl p-2 text-fg-muted hover:bg-surface-2 hover:text-fg-strong ${className}`}
    >
      {children}
    </button>
  );
}
