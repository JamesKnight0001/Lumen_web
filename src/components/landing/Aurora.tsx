import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Wolf } from "./Wolf";
import "./aurora.css";

function Landscape() {
  return (
    <svg className="alpine landscape" viewBox="0 0 1000 600" aria-hidden="true">
      <defs>
        <linearGradient id="sky-light" x2="0" y2="1">
          <stop stopColor="var(--zenith)"/>
          <stop offset=".63" stopColor="var(--dusk)"/>
          <stop offset="1" stopColor="var(--skyline)"/>
        </linearGradient>
        <linearGradient id="planet" x2=".3" y2="1">
          <stop stopColor="var(--sun)"/>
          <stop offset="1" stopColor="var(--sun)" stopOpacity=".08"/>
        </linearGradient>
        <g id="foothills" fill="var(--rock)">
          <path d="M0 391L107 347L167 351L299 303L334 305L398 357L521 377L624 351L703 352L827 284L873 272L920 340L1000 391V552H0Z"/>
        </g>
        <g id="powder" fill="var(--ice)">
          <path d="M0 457L295 448L134 458ZM375 483L673 463L502 480ZM747 453L975 447L852 452Z"/>
          <path d="M46 512L401 493L182 511ZM589 518L890 489L742 510Z" opacity=".45"/>
        </g>
      </defs>
      <path fill="url(#sky-light)" d="M-80 -130H1250V385H-80Z"/>
      <g transform="translate(380 86) scale(.69)">
        <circle r="99" fill="url(#planet)"/>
        <path d="M-93 -34A99 99 0 0 1 96 -24" stroke="var(--sun)" fill="none" strokeWidth="2"/>
        <ellipse rx="214" ry="17" transform="rotate(-14)" stroke="var(--sun)" strokeWidth="1.6" fill="none" opacity=".8"/>
        <circle cx="165" cy="-55" r="5" fill="var(--sun)"/>
      </g>
      <path fill="var(--sun)" opacity=".76" d="M876 43l2 9 7 2-7 2-2 9-2-9-7-2 7-2ZM620 83l2 6 5 2-5 1-2 6-2-6-5-1 5-2Z"/>
      <path fill="var(--ridge)" d="M-80 262L155 174L216 212L314 155L347 159L389 187L497 241L680 193L790 202L947 114L986 130L1064 195L1250 111V521H-80Z"/>
      <path fill="var(--dusk)" d="M215 212L314 155L266 208L299 190L284 211ZM790 202L947 114L882 184L903 177L861 196Z"/>
      <path fill="var(--valley)" d="M-80 249L236 302L324 275L408 285L583 312L737 261L844 272L1080 198L1250 206V520H-80Z"/>
      <g className="ranges">
        {[-1000,0,1000,2000].map(x => <use key={x} href="#foothills" x={x}/>)}
      </g>
      <g transform="rotate(-7 500 430)">
        <path fill="var(--road)" d="M-180 424H1250V720H-180Z"/>
        <path fill="var(--edge)" d="M-180 425H1250V430H-180Z"/>
        <g className="tracks">
          {[-1000,0,1000,2000].map(x => <use key={x} href="#powder" x={x}/>)}
        </g>
      </g>
    </svg>
  );
}

export function Aurora() {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      entry.target.classList.toggle("offscreen", !entry.isIntersecting);
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={paused ? "sky paused" : "sky"}>
      <Landscape/>
      <svg className="alpine runner" viewBox="0 0 1000 600" aria-hidden="true">
        <Wolf/>
      </svg>
      <button type="button" onClick={() => setPaused(!paused)}
        aria-label={paused ? "Resume animation" : "Pause animation"}>
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
  );
}
