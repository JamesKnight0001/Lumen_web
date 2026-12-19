import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, Download, Cpu, Layers, Terminal } from "lucide-react";
import { Footer } from "../components/Footer";
import { Reveal } from "../components/Reveal";
import { Aurora } from "../components/landing/Aurora";
import { Terminal as Hello } from "../components/landing/Terminal";
import { CodeShowcase } from "../components/landing/CodeShowcase";
import { PerfBars } from "../components/landing/PerfBars";
import { InstallTabs } from "../components/landing/InstallTabs";
import { GITHUB, VERSION } from "../lib/site";
import "./landing.css";

const TARGETS = [
  {
    icon: Terminal, name: "Scripts", path: "running",
    text: "Run a single file as you write it. Use lists, maps and string formatting without declaring types.",
    code: "lumen run hello.lm",
  },
  {
    icon: Layers, name: "Native apps", path: "two-backends",
    text: "Compile that same file with LLVM. Link C libraries and ship an executable for Windows or Linux.",
    code: "lumen build hello.lm -o hello",
  },
  {
    icon: Cpu, name: "Kernels", path: "drivers-and-kernels",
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
        <div className="scene" aria-hidden="true" />
        <Aurora />
        <div className="hero-copy">
          <a className="release" href={GITHUB + "/releases/tag/" + VERSION}>
            <span /> Lumen v{VERSION} <ArrowUpRight size={14}/>
          </a>
          <h1>Lumen<svg aria-hidden="true" viewBox="0 0 500 35">
            <path fill="#ff862d" d="M3 27Q146 -8 478 5L382 9L499 12Q173 15 28 34L83 23Z"/>
          </svg></h1>
          <p><strong>Write Python-like scripts.</strong> Run them as you write, then compile to a lightweight native binary.</p>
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
        </div>
      </section>
      <Hello />

      <section className="chapter" id="performance">
        <Reveal>
          <p className="kicker">02 / Performance</p>
          <h2>Lumen on the clock</h2>
        </Reveal>
        <Reveal scale><PerfBars /></Reveal>
        <Guide slug="performance">Explore the measurements</Guide>
      </section>

      <section className="chapter" id="examples">
        <Reveal>
          <p className="kicker">03 / Examples</p>
          <h2>A closer look at the syntax</h2>
        </Reveal>
        <Reveal scale><CodeShowcase /></Reveal>
        <Guide slug="basics">Learn the language basics</Guide>
      </section>

      <section className="chapter">
        <Reveal>
          <p className="kicker">04 / Targets</p>
          <h2>From a script to a kernel</h2>
        </Reveal>
        <div className="targets">
          {TARGETS.map(({icon: Icon, name, text, path, code}, i) => (
            <Reveal key={name} delay={i * 90}>
              <Link to={`/docs/${path}`}>
                <Icon size={30} strokeWidth={1.6} />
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
        <Reveal>
          <p className="kicker">05 / Installation</p>
          <h2>Get Lumen</h2>
        </Reveal>
        <Reveal scale className="mx-auto max-w-3xl"><InstallTabs /></Reveal>
        <Guide slug="start">Read the documentation</Guide>
      </section>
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
