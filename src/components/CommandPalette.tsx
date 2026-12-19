import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { type LucideIcon, Search, BookOpen, Hash, CornerDownLeft, ArrowUp, ArrowDown, Braces, Gauge, Library, Terminal, X } from "lucide-react";
import { search, type Hit } from "../lib/search";
import { groupOf, titleOf } from "../lib/docs";
import "./palette.css";

const topics: Record<string, LucideIcon> = {
  start: BookOpen, running: Terminal, basics: Braces, functions: Braces, stdlib: Library, performance: Gauge,
};
const quick: Hit[] = Object.keys(topics).map(slug => ({ slug, title: titleOf(slug) }));

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const nav = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const hits = useMemo(() => q.trim() ? search(q) : quick, [q]);

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    node.querySelector("input")?.focus();
    return () => node.close();
  }, []);

  useEffect(() => {
    dialog.current?.querySelector(`#hit-${sel}`)?.scrollIntoView({ block: "nearest" });
  }, [sel, hits]);

  function go(i: number) {
    const h = hits[i];
    if (!h) return;
    onClose();
    nav(`/docs/${h.slug}${h.hash ? "#" + h.hash : ""}`);
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.nativeEvent.isComposing || !hits.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const delta = e.key === "ArrowDown" ? 1 : -1;
      setSel(i => (i + delta + hits.length) % hits.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(sel);
    }
  }

  return (
    <dialog ref={dialog} className="palette pop" aria-label="Search documentation"
      onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div>
        <div className="palette-banner">
          <strong>Lumen docs</strong>
          <button type="button" aria-label="Close search" onClick={onClose}><X size={17}/></button>
        </div>
        <div className="query">
          <Search size={20}/>
          <input
            value={q}
            onChange={e => { setQ(e.target.value); setSel(0); }}
            onKeyDown={onKey}
            placeholder="Search pages and headings…"
            aria-label="Search"
            role="combobox"
            aria-controls="matches"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-activedescendant={hits.length ? `hit-${sel}` : undefined}
          />
          {q && <button type="button" aria-label="Clear search" onClick={() => {
            setQ(""); setSel(0); dialog.current?.querySelector("input")?.focus();
          }}><X size={16}/></button>}
        </div>
        <p className="results-heading" role="status">
          {q.trim() ? `${hits.length} ${hits.length === 1 ? "result" : "results"}` : "Quick links"}
        </p>
        <div id="matches" role="listbox" aria-label="Documentation results">
          {hits.map((h, i) => {
            const Icon = h.heading ? Hash : topics[h.slug] ?? BookOpen;
            return (
              <div key={i} id={`hit-${i}`} role="option" aria-selected={i === sel}
                onMouseMove={() => setSel(i)} onClick={() => go(i)}>
                <Icon size={17}/>
                <span>{h.heading ?? h.title}</span>
                <small>{h.heading ? h.title : groupOf(h.slug)}</small>
                <CornerDownLeft size={15}/>
              </div>
            );
          })}
        </div>
        {!hits.length && <p className="no-hits">Try a topic like “maps”, “build” or “closure”.</p>}
        <footer>
          <span><ArrowUp size={13}/><ArrowDown size={13}/> Navigate</span>
          <span><CornerDownLeft size={13}/> Open</span>
          <span><kbd>Esc</kbd> Close</span>
        </footer>
      </div>
    </dialog>
  );
}
