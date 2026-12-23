import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./Logo";
import { EXTENSION, GITHUB, INSTALLER, VERSION } from "../lib/site";

const COLUMNS: { title: string; links: { label: string; to: string; external?: boolean }[] }[] = [
  {
    title: "Learn",
    links: [
      { label: "Get started", to: "/docs/start" },
      { label: "Language basics", to: "/docs/basics" },
      { label: "Standard library", to: "/docs/stdlib" },
      { label: "Writing Lumen", to: "/docs/writing-lumen" },
    ],
  },
  {
    title: "Build",
    links: [
      { label: "Running programs", to: "/docs/running" },
      { label: "Native backends", to: "/docs/two-backends" },
      { label: "C FFI", to: "/docs/ffi" },
      { label: "Performance", to: "/docs/performance" },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "GitHub", to: GITHUB, external: true },
      { label: "Installer", to: INSTALLER, external: true },
      { label: "VS Code extension", to: EXTENSION, external: true },
    ],
  },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-fg-muted">
            A small, fast language with Python-like syntax that compiles to native code.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-surface-2 px-3 py-1 font-mono text-xs text-fg-muted">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />v{VERSION} · MIT license
          </p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-fg-dim">{c.title}</p>
            <ul className="space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.label}>
                  {l.external ? (
                    <a
                      href={l.to}
                      target="_blank"
                      rel="noreferrer"
                      className="link-grow group inline-flex items-center gap-1 pb-0.5 text-fg-muted transition-colors hover:text-fg-strong"
                    >
                      {l.label}
                      <ArrowUpRight
                        size={13}
                        className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </a>
                  ) : (
                    <Link to={l.to} className="link-grow pb-0.5 text-fg-muted transition-colors hover:text-fg-strong">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
