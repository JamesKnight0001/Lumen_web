import { useEffect, useRef, useState } from "react";
import { AlignLeft } from "lucide-react";

type Item = { id: string; text: string; level: number };

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function pageHeadings(source: string): Item[] {
  const out: Item[] = [];
  let inFence = false;
  for (const line of source.split("\n")) {
    if (line.startsWith("```")) inFence = !inFence;
    if (inFence) continue;
    const m = line.match(/^(#{2,3})\s+(.+)$/);
    if (m) {
      const text = m[2].replace(/`/g, "").trim();
      out.push({ id: slugify(text), text, level: m[1].length });
    }
  }
  return out;
}

// On-page table of contents from the body's H2/H3, with a scroll-spy marker
// that slides to the current section.
export function Toc({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const listRef = useRef<HTMLUListElement>(null);
  const [marker, setMarker] = useState<{ top: number; height: number } | null>(null);

  useEffect(() => {
    if (!items.length) return;
    const obs = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [items]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(active)}"]`);
    setMarker(el ? { top: el.offsetTop, height: el.offsetHeight } : null);
  }, [active, items]);

  if (items.length < 2) return null;
  return (
    <aside className="hidden w-56 shrink-0 xl:block">
      <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6">
        <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-fg-dim">
          <AlignLeft size={13} /> On this page
        </p>
        <ul ref={listRef} className="relative space-y-0.5 border-l-2 border-line text-sm">
          <span
            aria-hidden
            className="absolute -left-[2px] w-[2px] rounded bg-brand transition-all duration-300 ease-[var(--ease-out-expo)]"
            style={{ top: marker?.top ?? 0, height: marker?.height ?? 0, opacity: marker ? 1 : 0 }}
          />
          {items.map((i) => (
            <li key={i.id} data-id={i.id}>
              <a
                href={`#${i.id}`}
                className={`block py-1 leading-snug transition-colors ${i.level === 3 ? "pl-6" : "pl-4"} ${
                  active === i.id ? "font-medium text-fg-strong" : "text-fg-dim hover:text-fg"
                }`}
              >
                {i.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
