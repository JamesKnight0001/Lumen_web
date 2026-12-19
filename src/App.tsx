import { lazy, Suspense, useEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { ScrollProgress } from "./components/ScrollProgress";
import { Landing } from "./pages/Landing";
import { NotFound } from "./pages/NotFound";

// Docs, sidebar and search carry every doc page, so they load on demand.
const DocsPage = lazy(() => import("./pages/DocsPage").then((m) => ({ default: m.DocsPage })));
const Sidebar = lazy(() => import("./components/Sidebar").then((m) => ({ default: m.Sidebar })));
const CommandPalette = lazy(() => import("./components/CommandPalette").then((m) => ({ default: m.CommandPalette })));

function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" aria-label="Loading">
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-surface-2 border-t-brand" />
    </div>
  );
}

function isTyping(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
}

export default function App() {
  const [palette, setPalette] = useState(false);
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  const onDocs = pathname.startsWith("/docs");

  // Ctrl/Cmd-K or "/" opens search anywhere.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      } else if (e.key === "/" && !isTyping(e.target)) {
        e.preventDefault();
        setPalette(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!onDocs) document.title = "Lumen · a small, fast language that compiles to native";
  }, [onDocs]);

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only z-[80] rounded-lg bg-brand px-4 py-2 font-semibold text-on-brand focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar onSearch={() => setPalette(true)} onMenu={() => setMenu((m) => !m)} />
      {palette && (
        <Suspense fallback={null}>
          <CommandPalette onClose={() => setPalette(false)} />
        </Suspense>
      )}

      {onDocs ? (
        <>
          <ScrollProgress />
          <Suspense fallback={<Loading />}>
            <div className="mx-auto flex max-w-[90rem]">
              <Sidebar open={menu} onNav={() => setMenu(false)} />
              <main id="main" className="min-w-0 flex-1">
                <Routes>
                  <Route path="/docs/:slug?" element={<DocsPage />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
            </div>
          </Suspense>
        </>
      ) : (
        <main id="main" key={pathname}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      )}
    </div>
  );
}
