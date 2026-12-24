import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Wolf } from "./Wolf";
import "./aurora.css";

const TILES = [-1000, 0, 1000, 2000];

function Landscape() {
  return (
    <svg className="alpine landscape" viewBox="0 0 1000 600" aria-hidden="true">
      <defs>
        <linearGradient id="sky-light" x2="0" y2="1">
          <stop offset="0" stopColor="var(--zenith)" />
          <stop offset=".36" stopColor="var(--sky-mid)" />
          <stop offset=".72" stopColor="var(--dusk)" />
          <stop offset="1" stopColor="var(--skyline)" />
        </linearGradient>
        <linearGradient id="horizon-glow" x2="0" y2="1">
          <stop offset="0" stopColor="var(--skyline)" stopOpacity="0" />
          <stop offset=".68" stopColor="var(--aurora-a)" stopOpacity=".22" />
          <stop offset="1" stopColor="var(--skyline)" stopOpacity=".48" />
        </linearGradient>
        <linearGradient id="aurora-grad-a" x1="0" y1="0" x2="1" y2=".15">
          <stop offset="0" stopColor="var(--aurora-a)" stopOpacity="0" />
          <stop offset=".28" stopColor="var(--aurora-a)" stopOpacity=".42" />
          <stop offset=".65" stopColor="var(--aurora-b)" stopOpacity=".28" />
          <stop offset="1" stopColor="var(--aurora-a)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="aurora-grad-b" x1="0" y1=".2" x2="1" y2="0">
          <stop offset="0" stopColor="var(--aurora-b)" stopOpacity="0" />
          <stop offset=".38" stopColor="var(--aurora-b)" stopOpacity=".30" />
          <stop offset=".74" stopColor="var(--aurora-a)" stopOpacity=".22" />
          <stop offset="1" stopColor="var(--aurora-b)" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="planet-halo" cx="50%" cy="50%" r="50%">
          <stop offset=".46" stopColor="var(--sun)" stopOpacity=".28" />
          <stop offset=".72" stopColor="var(--aurora-a)" stopOpacity=".10" />
          <stop offset="1" stopColor="var(--sun)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="planet" x2=".3" y2="1">
          <stop stopColor="var(--sun)" />
          <stop offset=".72" stopColor="var(--sun)" stopOpacity=".34" />
          <stop offset="1" stopColor="var(--sun)" stopOpacity=".06" />
        </linearGradient>
        <linearGradient id="valley-haze" x2="0" y2="1">
          <stop offset="0" stopColor="var(--skyline)" stopOpacity=".24" />
          <stop offset="1" stopColor="var(--valley)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="road-grad" x2="0" y2="1">
          <stop offset="0" stopColor="var(--road)" />
          <stop offset=".35" stopColor="var(--road-deep)" />
          <stop offset="1" stopColor="var(--road-deep)" />
        </linearGradient>
        <linearGradient id="rim-glow-grad" x2="0" y2="1">
          <stop offset="0" stopColor="var(--rim-glow)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--rim-glow)" stopOpacity=".38" />
        </linearGradient>
        <linearGradient id="meteor-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--sun)" stopOpacity=".95" />
          <stop offset="1" stopColor="var(--sun)" stopOpacity="0" />
        </linearGradient>

        {/* Repeating cloud strata (1000px tile) */}
        <g id="cloud-band" fill="var(--cloud)">
          <path d="M24 166Q96 150 176 157Q238 148 310 162Q210 170 112 169Z" opacity=".46" />
          <path d="M402 128Q468 117 540 123Q596 116 648 126Q560 132 456 131Z" opacity=".34" />
          <path d="M718 178Q792 164 888 170Q944 166 986 177Q900 183 780 182Z" opacity=".42" />
          <path d="M168 206Q248 197 328 203Q266 211 196 210Z" opacity=".26" />
        </g>

        {/* Repeating mid-valley silhouettes (1000px tile) */}
        <g id="mid-valley">
          <path fill="var(--valley)" d="M0 282L134 252L242 296L348 264L452 288L592 246L736 274L848 242L942 280L1000 282V525H0Z" />
          <path fill="url(#valley-haze)" d="M0 282L134 252L242 296L348 264L452 288L592 246L736 274L848 242L942 280L1000 282V352H0Z" />
        </g>

        {/* Repeating foothills (1000px tile) */}
        <g id="foothills" fill="var(--rock)">
          <path d="M0 391L107 347L167 351L299 303L334 305L398 357L521 377L624 351L703 352L827 284L873 272L920 340L1000 391V552H0Z" />
          <path fill="var(--edge)" opacity=".11" d="M299 303L334 305L352 321L314 316ZM827 284L873 272L888 292L842 296Z" />
        </g>

        {/* Primary snow-track layer locked 1:1 with wolf stride (1000px tile) */}
        <g id="powder">
          <path fill="var(--ice)" d="M0 448L148 439L286 442L122 451ZM342 468L498 455L662 459L482 472ZM714 446L846 439L978 444L824 451Z" />
          <path fill="var(--ice)" opacity=".55" d="M44 494L254 478L404 484L198 498ZM554 504L742 486L914 492L726 508Z" />
          <path fill="var(--edge)" opacity=".28" d="M88 435L176 433L138 437ZM434 443L520 441L478 445ZM786 435L892 433L846 437Z" />
        </g>

        {/* Faster foreground slip-drift streaks (1000px tile) */}
        <g id="powder-near">
          <path fill="var(--edge)" opacity=".22" d="M20 532L210 521L104 533ZM460 546L690 531L562 547ZM800 526L990 516L902 527Z" />
          <path fill="var(--ice)" opacity=".6" d="M188 576L448 556L288 579ZM636 588L910 564L760 590Z" />
        </g>

        <path id="star4" d="M0 -8L1.6 -2L7 0L1.6 2L0 8L-1.6 2L-7 0L-1.6 -2Z" />
      </defs>

      {/* Sky dome */}
      <path fill="url(#sky-light)" d="M-120 -160H1320V385H-120Z" />
      <path fill="url(#horizon-glow)" d="M-120 140H1320V385H-120Z" />

      {/* Living aurora / prism sky ribbons (compositor-only transform & opacity) */}
      <g className="aurora-ribbons">
        <path
          className="aurora-ribbon-a"
          fill="url(#aurora-grad-a)"
          d="M-60 156Q180 78 430 124T910 82L1160 56L1160 142Q860 174 560 144T-60 218Z"
        />
        <path
          className="aurora-ribbon-b"
          fill="url(#aurora-grad-b)"
          d="M-80 206Q210 132 490 166T1040 120L1200 108L1200 178Q890 210 590 186T-80 250Z"
        />
      </g>

      {/* Ringed planet with atmospheric halo & orbiting satellite */}
      <g transform="translate(382 88) scale(.72)">
        <circle r="158" fill="url(#planet-halo)" />
        <path
          d="M-212 18A214 17 0 0 1 212 -18"
          transform="rotate(-14)"
          stroke="var(--sun)"
          strokeWidth="1.2"
          fill="none"
          opacity=".36"
        />
        <circle r="99" fill="url(#planet)" />
        <path d="M-93 -34A99 99 0 0 1 96 -24" stroke="var(--sun)" fill="none" strokeWidth="2.1" opacity=".9" />
        <path d="M-76 -62A99 99 0 0 1 78 -60" stroke="var(--sun)" fill="none" strokeWidth=".9" opacity=".45" />
        <path
          d="M-214 0A214 17 0 0 0 214 0"
          transform="rotate(-14)"
          stroke="var(--sun)"
          strokeWidth="1.8"
          fill="none"
          opacity=".88"
        />
        <g className="orbit-sat">
          <circle cx="165" cy="-54" r="5.5" fill="var(--sun)" />
          <circle cx="165" cy="-54" r="10.5" fill="var(--sun)" opacity=".18" />
        </g>
        <circle cx="-138" cy="48" r="2.8" fill="var(--aurora-a)" opacity=".75" />
      </g>

      {/* Multi-tier twinkling starfield */}
      <g fill="var(--sun)">
        <g className="twinkle-a">
          <use href="#star4" x="876" y="43" />
          <use href="#star4" x="512" y="138" transform="scale(.78)" style={{ transformOrigin: "512px 138px" }} />
          <circle cx="712" cy="44" r="1.9" />
          <circle cx="952" cy="112" r="1.5" />
          <circle cx="236" cy="56" r="1.6" />
        </g>
        <g className="twinkle-b">
          <use href="#star4" x="620" y="83" transform="scale(.78)" style={{ transformOrigin: "620px 83px" }} />
          <circle cx="808" cy="88" r="2.1" />
          <circle cx="566" cy="36" r="1.4" />
          <circle cx="916" cy="64" r="1.2" />
          <circle cx="180" cy="128" r="1.3" />
        </g>
        <g className="twinkle-c">
          <circle cx="748" cy="118" r="1.5" />
          <circle cx="654" cy="146" r="1.3" />
          <circle cx="842" cy="142" r="1.7" />
          <circle cx="472" cy="58" r="1.4" />
          <circle cx="980" cy="34" r="1.6" />
        </g>
      </g>

      {/* Staggered diagonal shooting stars */}
      <path className="meteor-a" fill="url(#meteor-grad)" d="M0 0L128 -44L10 -1.5Z" />
      <path className="meteor-b" fill="url(#meteor-grad)" d="M0 0L92 -31L7 -1.2Z" />

      {/* Drifting stylized anime cloud strata */}
      <g className="clouds">
        {TILES.map((x) => <use key={x} href="#cloud-band" x={x} />)}
      </g>

      {/* Far static misty ridge */}
      <path fill="var(--ridge)" d="M-120 262L155 174L216 212L314 155L347 159L389 187L497 241L680 193L790 202L947 114L986 130L1064 195L1290 111V521H-120Z" />
      <path fill="var(--dusk)" opacity=".72" d="M215 212L314 155L266 208L299 190L284 211ZM790 202L947 114L882 184L903 177L861 196Z" />

      {/* Mid parallax mountain valley */}
      <g className="valleys">
        {TILES.map((x) => <use key={x} href="#mid-valley" x={x} />)}
      </g>

      {/* Near parallax foothills */}
      <g className="ranges">
        {TILES.map((x) => <use key={x} href="#foothills" x={x} />)}
      </g>

      {/* Sculpted anime snow-track ground rotated -7deg to match Wolf */}
      <g transform="rotate(-7 500 430)">
        <path fill="url(#road-grad)" d="M-200 424H1320V740H-200Z" />
        <path fill="url(#rim-glow-grad)" d="M-200 406H1320V425H-200Z" />
        <path fill="var(--edge)" d="M-200 424H1320V430H-200Z" />
        <path fill="#ffffff" opacity=".48" d="M-200 424H1320V425.6H-200Z" />
        <g className="tracks">
          {TILES.map((x) => <use key={x} href="#powder" x={x} />)}
        </g>
        <g className="tracks-near">
          {TILES.map((x) => <use key={x} href="#powder-near" x={x} />)}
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
      <Landscape />
      <svg className="alpine runner" viewBox="0 0 1000 600" aria-hidden="true">
        <Wolf />
      </svg>
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? "Resume animation" : "Pause animation"}
      >
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
  );
}
