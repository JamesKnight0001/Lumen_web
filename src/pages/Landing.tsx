import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, ChevronRight, Cpu, Layers, Terminal } from "lucide-react";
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
        <Aurora />
        <div className="launch">
          <div className="hero-copy">
            <a className="release rise" href={GITHUB + "/releases/tag/" + VERSION} target="_blank" rel="noreferrer">
              <span /> Lumen v{VERSION} <ChevronRight size={14} />
            </a>
            <h1><span>Script it.</span>{"\n"}<span>Ship it native.</span></h1>
            <p className="rise">
              Lumen is a lightweight programming language with Python-like syntax. Interpret a script as you write it or compile the same file to a fast native executable.
            </p>
            <div className="hero-actions rise">
              <Link to="#install" className="action primary">Get Lumen <ArrowRight size={17} /></Link>
              <Link to="/docs/start" className="action secondary"><BookOpen size={17} /> Read docs</Link>
            </div>
          </div>
          <img className="craft" src="/launch.svg" alt="" width="680" height="540" />
        </div>
        <Hello />
      </section>

      <section className="chapter" id="performance">
        <Reveal>
          <p className="kicker">Performance</p>
          <h2>How fast is Lumen?</h2>
        </Reveal>
        <Reveal scale><PerfBars /></Reveal>
        <Guide slug="performance">Explore the measurements</Guide>
      </section>

      <section className="chapter" id="examples">
        <Reveal>
          <p className="kicker">Learn by example</p>
          <h2>Read the code. <span>See the result.</span></h2>
        </Reveal>
        <Reveal scale><CodeShowcase /></Reveal>
        <Guide slug="basics">Learn the language basics</Guide>
      </section>

      <section className="chapter">
        <Reveal>
          <p className="kicker">Flexibility</p>
          <h2>From a script <span>to a kernel.</span></h2>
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
          <p className="kicker">Installation</p>
          <h2>Start writing Lumen.</h2>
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
