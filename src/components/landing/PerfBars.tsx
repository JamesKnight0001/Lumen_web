import { useState } from "react";
import { useInView } from "../../lib/useInView";
import { useCountUp } from "../../lib/useCountUp";

// Historical wall-clock results from /docs/performance, in milliseconds.
const LANGS = ["Lumen LLVM", "C -O2", "Rust -O", "Java", "Node", "CPython"];
export const WORKLOADS = [
  { label: "Floats", detail: "50 million iterations of a floating-point reduction", ms: [54, 53, 53, 184, 110, 4684] },
  { label: "Integers", detail: "50 million integer loop iterations with modulo", ms: [56, 54, 57, 133, 164, 4900] },
  { label: "Recursion", detail: "Recursive Fibonacci at n = 35", ms: [35, 21, 29, 96, 178, 1244] },
  { label: "Maps", detail: "1 million updates across 100,000 keys, then 100,000 lookups", ms: [19, 12, 28, 115, 109, 170] },
];

export function PerfBars() {
  const [work, setWork] = useState(WORKLOADS[0]);
  const [ref, seen] = useInView<HTMLDivElement>();
  const [lumen, c, , , , python] = work.ms;
  const max = Math.max(...work.ms);

  return (
    <div ref={ref} className="bench">
      <div className="stat" aria-live="polite">
        <svg viewBox="0 0 400 186" aria-hidden="true">
          <g transform="translate(200 91) rotate(-13)" fill="none" stroke="currentColor">
            <ellipse rx="196" ry="55"/>
            <ellipse rx="186" ry="72" strokeDasharray="1 10" strokeWidth="4"/>
            <circle className="stat-orbit" cx="172" cy="-26" r="6" fill="#ff8536" stroke="none"/>
          </g>
        </svg>
        <div key={work.label} className="rise">
          <p className="measure">{(python / lumen).toFixed(1)}<span>&times;</span></p>
          <p>as fast as CPython</p>
        </div>
        <p className="experiment">{work.detail} took <strong>{lumen} ms</strong> in Lumen and <strong>{c} ms</strong> in C with -O2.</p>
      </div>
      <div className="chart">
        <div className="choices" role="group" aria-label="Benchmark workload">
          {WORKLOADS.map(item => (
            <button key={item.label} aria-pressed={item === work} onClick={() => setWork(item)}>
              {item.label}
            </button>
          ))}
        </div>
        {LANGS.map((lang, i) => (
          <div key={lang} className="timing">
            <span>{lang}</span>
            <div className="rail">
              <div style={{
                transform: `scaleX(${seen ? Math.log(work.ms[i]) / Math.log(max) : 0})`,
                transitionDelay: `${i * 35}ms`,
              }}/>
            </div>
            <Count key={work.label} value={work.ms[i]} />
          </div>
        ))}
        <p className="scale-note">Shorter is faster &middot; Log scale from 1 ms</p>
      </div>
      <div className="conditions">
        <span>Historical results &middot; Windows x86-64 &middot; Best of five runs</span>
        <span>LLVM/Clang 21.1.6, GCC 16.1, Rust 1.96, OpenJDK 25, Node 24, CPython 3.14</span>
      </div>
    </div>
  );
}

function Count({ value }: { value: number }) {
  const [n, ref] = useCountUp(value, 800);
  return <span className="text-right font-mono tabular-nums" ref={ref as React.RefObject<HTMLSpanElement>}>{n.toLocaleString("en-US")} ms</span>;
}
