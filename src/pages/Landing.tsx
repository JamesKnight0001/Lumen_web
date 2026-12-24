import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, Download } from "lucide-react";
import { Footer } from "../components/Footer";
import { Reveal } from "../components/Reveal";
import { Aurora } from "../components/landing/Aurora";
import { Terminal as Hello } from "../components/landing/Terminal";
import { CodeShowcase } from "../components/landing/CodeShowcase";
import { PerfBars } from "../components/landing/PerfBars";
import { InstallTabs } from "../components/landing/InstallTabs";
import { GITHUB, VERSION } from "../lib/site";
import { LaunchScene, TargetArt } from "../components/landing/Scenes";
import "./landing.css";

const TARGETS = [
  {
    name: "Scripts", path: "running",
    text: "Run a single file as you write it. Use lists, maps and string formatting without declaring types.",
    code: "lumen run hello.lm",
  },
  {
    name: "Native apps", path: "two-backends",
    text: "Compile that same file with LLVM. Link C libraries and ship an executable for Windows or Linux.",
    code: "lumen build hello.lm -o hello",
  },
  {
    name: "Kernels", path: "drivers-and-kernels",
    text: "Work without a hosted runtime using the freestanding subset. Write directly to memory and hardware ports.",
    code: "--kind freestanding",
  },
];

export function Landing() {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [hash, key]);

  return (
    <div className="landing">
      <section className="hero">
        <Aurora />
        <div className="hero-copy">
          <a className="release" href={GITHUB + "/releases/tag/" + VERSION}>
            <span /> Lumen v{VERSION} <ArrowUpRight size={14}/>
          </a>
          <h1>Lumen<svg className="streak" viewBox="0 0 450 24" aria-hidden="true">
            <path fill="#ff872e" d="M2 21Q147 1 442 3Q341 12 2 21Z"/>
            <path fill="#ffae46" d="M187 21L392 10L309 18Z"/>
          </svg></h1>
          <p><strong>Python-like syntax. Native speed.</strong> Run your code as a script, then compile it to a standalone executable.</p>
          <div className="hero-actions">
            <Link to="#install" className="action primary"><Download size={18}/> Get Lumen</Link>
            <Link to="/docs/start" className="action secondary"><BookOpen size={18}/> Read docs</Link>
          </div>
          <Link to="#execution" className="command-trail" aria-label="Compare Lumen run and build commands">
            <span aria-hidden="true">❯</span>
            <code>lumen run hello.lm</code>
            <ArrowRight size={15}/>
            <code>lumen build hello.lm</code>
          </Link>
          <ul className="proof-strip" aria-label="Key highlights">
            <li>86&times; faster than Python</li>
            <li>~1&times; C speed</li>
            <li>Zero boilerplate</li>
          </ul>
        </div>
      </section>
      <div className="chapters">
        <Hello />

        <section className="chapter" id="performance">
          <Reveal>
            <p className="kicker">02 / Performance</p>
            <h2>How fast is Lumen?</h2>
          </Reveal>
          <Reveal scale><PerfBars /></Reveal>
          <Guide slug="performance">Explore the measurements</Guide>
        </section>

        <section className="chapter" id="examples">
          <Reveal>
            <p className="kicker">03 / Examples</p>
            <h2>Lumen by example</h2>
          </Reveal>
          <Reveal scale><CodeShowcase /></Reveal>
          <Guide slug="basics">Learn the language basics</Guide>
        </section>

        <section className="chapter" id="targets">
          <Reveal>
            <p className="kicker">04 / Targets</p>
            <h2>From a script to a kernel</h2>
          </Reveal>
          <div className="targets">
            {TARGETS.map(({name, text, path, code}, i) => (
              <Reveal key={name} delay={i * 90}>
                <Link to={`/docs/${path}`}>
                  <TargetArt index={i} />
                  <ArrowUpRight className="corner" size={20}/>
                  <h3>{name}</h3>
                  <p>{text}</p>
                  <code>{code}</code>
                </Link>
              </Reveal>
            ))}
          </div>
          <Guide slug="ffi">Call a C library from Lumen</Guide>
        </section>

        <section className="chapter" id="install">
          <Reveal className="install-intro">
            <p className="kicker">05 / Installation</p>
            <h2>Get Lumen</h2>
            <p>Choose your platform and run your first program.</p>
            <Guide slug="start">Read the documentation</Guide>
            <LaunchScene />
          </Reveal>
          <Reveal className="setup"><InstallTabs /></Reveal>
        </section>
      </div>
      <Footer />
    </div>
  );
}

function Guide({ slug, children }: { slug: string; children: string }) {
  return (
    <Link to={`/docs/${slug}`} className="guide-link">
      {children} <ArrowRight size={16} />
    </Link>
  );
}
