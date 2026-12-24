import { useState } from "react";
import { Check, Copy, FileCode2, Play, Cpu, Terminal as Prompt } from "lucide-react";
import { highlightLumen } from "../../lib/highlight";

export const hello = `fn greet(name):
    return f"Hello, {name}!"

fn main():
    print(greet("Lumen"))`;

const modes = [
  { label: "Bytecode VM", icon: Play, command: "lumen run hello.lm",
    badge: "Instant start · no build step",
    note: "Run a file while you write it. Lumen converts the script to bytecode and runs it in the built-in virtual machine." },
  { label: "Interpreter", icon: Prompt, command: "lumen run --interp hello.lm",
    badge: "Reference tree-walk · identical semantics",
    note: "Step through the syntax tree directly with Lumen’s reference interpreter. The same source produces the same greeting." },
  { label: "Native build", icon: Cpu, command: "lumen build hello.lm -o hello",
    badge: "Standalone binary · near-C speed",
    note: "Compile to a standalone executable with LLVM. Ship the binary so the next machine can run it without installing Lumen." },
];

export function Terminal() {
  const [mode, setMode] = useState(modes[0]);
  const [copyLabel, setCopyLabel] = useState("Copy code");

  async function copy() {
    try {
      await navigator.clipboard.writeText(hello);
      setCopyLabel("Copied");
    } catch {
      setCopyLabel("Select code to copy");
    }
    setTimeout(() => setCopyLabel("Copy code"), 1800);
  }

  return (
    <section id="execution" className="workbench" aria-label="Execution modes">
      <div className="selector">
        <p className="kicker">01 / Execution</p>
        <h2>One file.<br/>Three ways to run it.</h2>
        <div className="engines" role="group" aria-label="Command preview">
          {modes.map(item => (
            <button key={item.label} type="button" aria-pressed={item === mode} onClick={() => setMode(item)}>
              <item.icon size={18}/>
              <span>{item.label}
                {mode === item && <span className="mode-note">{mode.note}</span>}
              </span>
            </button>
          ))}
        </div>

      </div>
      <div className="editor">
        <div className="editor-bar">
          <FileCode2 size={17} aria-hidden="true"/>
          <span className="filename">hello.lm</span>
          <button type="button" className="copy" onClick={copy} aria-label={copyLabel} title={copyLabel}>
            {copyLabel === "Copied" ? <Check size={16}/> : <Copy size={16}/>}
            {copyLabel !== "Copy code" && <span role="status">{copyLabel}</span>}
          </button>
        </div>
        <pre><code>{hello.split("\n").map((line, i) =>
          <span className="code-line" key={i} style={{ animationDelay: `${400 + i * 85}ms` }}
            dangerouslySetInnerHTML={{ __html: highlightLumen(line) || " " }} />
        )}</code></pre>
        <div className="result" role="status">
          <div className="output-label"><Prompt size={15}/> Terminal <span className="mode-badge">{mode.badge}</span></div>
          <div key={mode.label} className="rise">
            <div><span>{mode.label === "Native build" ? "Linux" : "$"}</span> {mode.command}</div>
            {mode.label === "Native build" ? (
              <div><span>Windows</span> lumen build hello.lm -o hello.exe</div>
            ) : <p>Hello, Lumen!</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
