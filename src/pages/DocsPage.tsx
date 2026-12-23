import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams, Navigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronRight, Clock, Code2, Gauge, Download, Github, Link2, Check } from "lucide-react";
import { docBody, titleOf, orderedSlugs, groupOf } from "../lib/docs";
import { Markdown } from "../components/Markdown";
import { Toc, pageHeadings } from "../components/Toc";
import { LaunchScene } from "../components/landing/Scenes";
import { GITHUB } from "../lib/site";

export function DocsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { hash } = useLocation();
  const body = slug ? docBody(slug) : null;
  const headings = useMemo(() => pageHeadings(body ?? ""), [body]);
  const [copied, setCopied] = useState(false);

  // Deep-link to a heading once the body is on the page.
  useEffect(() => {
    if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [slug, hash]);

  useEffect(() => {
    document.title = slug ? `${titleOf(slug)} · Lumen docs` : "Lumen docs";
  }, [slug]);

  const minutes = useMemo(() => {
    const words = (body ?? "").replace(/```[\s\S]*?```/g, "").split(/\s+/).length;
    return Math.max(1, Math.round(words / 220));
  }, [body]);

  if (!slug) return <Navigate to="/docs/start" replace />;
  if (body == null)
    return (
      <div className="page-enter px-8 py-20 text-center">
        <p className="text-5xl font-black text-fg-strong">Page not found</p>
        <p className="mt-3 text-fg-muted">This doc page doesn't exist. Try search with Ctrl K.</p>
        <Link to="/docs/start" className="press mt-8 inline-block rounded-xl bg-brand px-5 py-2.5 font-semibold text-on-brand">
          Back to docs
        </Link>
      </div>
    );

  const i = orderedSlugs.indexOf(slug);
  const prev = i > 0 ? orderedSlugs[i - 1] : null;
  const next = i >= 0 && i < orderedSlugs.length - 1 ? orderedSlugs[i + 1] : null;

  function copyLink() {
    navigator.clipboard.writeText(window.location.href.split("#")[0]).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div key={slug} className="page-enter mx-auto flex max-w-6xl gap-12 px-5 py-10 sm:px-8 lg:px-12">
      <article className="min-w-0 flex-1" data-page={slug}>
        <nav className="mb-5 flex items-center gap-1 text-sm text-fg-dim" aria-label="Breadcrumb">
          <Link to="/docs/start" className="hover:text-fg">
            Docs
          </Link>
          <ChevronRight size={14} />
          <span>{groupOf(slug)}</span>
          <ChevronRight size={14} />
          <span className="font-mono text-xs text-fg-muted">Page {i + 1} of {orderedSlugs.length}</span>
        </nav>

        <h1 className="text-balance text-4xl font-semibold tracking-[-.05em] text-fg-strong sm:text-5xl">
          {slug === "start" && <LaunchScene compact/>}
          <span>{titleOf(slug)}</span>
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="flex items-center gap-1.5 rounded-md bg-surface-2 px-3 py-1.5 text-fg-muted">
            <Clock size={13} /> {minutes} min read
          </span>
          <button
            onClick={copyLink}
            className={`press flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors ${
              copied ? "bg-brand text-on-brand" : "bg-surface-2 text-fg-muted hover:text-fg-strong"
            }`}
          >
            {copied ? <Check size={13} /> : <Link2 size={13} />} {copied ? "Link copied" : "Copy link"}
          </button>
          <a
            href={`${GITHUB}/tree/main/docs`}
            target="_blank"
            rel="noreferrer"
            className="press flex items-center gap-1.5 rounded-md bg-surface-2 px-3 py-1.5 text-fg-muted hover:text-fg-strong"
          >
            <Github size={13} /> Source
          </a>
        </div>

        {slug === "start" && (
          <nav aria-label="Quick start" className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Download, to: "/#install", title: "Install Lumen" },
              { icon: Code2, to: "/docs/basics", title: "Learn the basics" },
              { icon: Gauge, to: "/#performance", title: "Benchmarks" },
            ].map(({ icon: Icon, to, title }, index) => (
              <Link key={to} to={to} className="quick-guide group" style={{ animationDelay: index * 70 + "ms" }}>
                <Icon size={20} />
                <span>{title}</span>
                <ArrowRight size={15} className="ml-auto transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </nav>
        )}

        {headings.length > 1 && (
          <details className="mt-6 border-y border-line xl:hidden">
            <summary className="cursor-pointer py-3 text-sm font-semibold text-brand-ink">On this page</summary>
            <nav aria-label="Page sections" className="max-h-72 overflow-auto pb-3">
              {headings.map(item => (
                <a key={item.id} href={`#${item.id}`}
                  onClick={event => event.currentTarget.closest("details")?.removeAttribute("open")}
                  className={`block py-2 text-sm hover:text-brand-ink ${item.level === 3 ? "pl-5 text-fg-muted" : ""}`}>
                  {item.text}
                </a>
              ))}
            </nav>
          </details>
        )}
        <div className="prose mt-8 max-w-none">
          <Markdown source={body} />
        </div>

        <nav className="mt-16 grid gap-4 sm:grid-cols-2">
          {prev ? <Pager slug={prev} dir="prev" /> : <span className="hidden sm:block" />}
          {next && <Pager slug={next} dir="next" />}
        </nav>
      </article>

      <Toc items={headings} />
    </div>
  );
}

function Pager({ slug, dir }: { slug: string; dir: "prev" | "next" }) {
  const isNext = dir === "next";
  return (
    <Link
      to={`/docs/${slug}`}
      className={`press group rounded-2xl border border-line p-5 transition-colors duration-300 hover:border-brand hover:bg-brand ${
        isNext ? "text-right" : ""
      }`}
    >
      <span
        className={`flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-fg-dim group-hover:text-on-brand/70 ${
          isNext ? "justify-end" : ""
        }`}
      >
        {!isNext && <ArrowLeft size={13} className="transition-transform duration-300 group-hover:-translate-x-1" />}
        {isNext ? "Next" : "Previous"}
        {isNext && <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />}
      </span>
      <span className="mt-1.5 block text-lg font-bold text-fg-strong group-hover:text-on-brand">{titleOf(slug)}</span>
    </Link>
  );
}
