import { useState } from "react";
import { Download, Monitor, Terminal as TermIcon, Wrench } from "lucide-react";
import { hello } from "./Terminal";
import { CodeBlock } from "../CodeBlock";
import { GITHUB, INSTALLER } from "../../lib/site";

const TABS = [
  { id: "windows", label: "Windows", icon: Monitor },
  { id: "linux", label: "Linux", icon: TermIcon },
  { id: "source", label: "From source", icon: Wrench },
] as const;

type Tab = (typeof TABS)[number]["id"];

// Platform-specific install steps. Commands come from the Lumen READMEs.
export function InstallTabs() {
  const [tab, setTab] = useState<Tab>("windows");

  return (
    <div className="platform">
      <div className="choices" role="tablist" aria-label="Platform">
        {TABS.map((t, index) => (
          <button
            key={t.id}
            role="tab"
            id={`platform-${t.id}`}
            aria-controls="platform-steps"
            tabIndex={tab === t.id ? 0 : -1}
            onKeyDown={event => {
              const keys: Record<string, number> = {
                ArrowLeft: (index + TABS.length - 1) % TABS.length,
                ArrowRight: (index + 1) % TABS.length,
                Home: 0,
                End: TABS.length - 1,
              };
              const next = TABS[keys[event.key]];
              if (!next) return;
              event.preventDefault();
              setTab(next.id);
              document.getElementById(`platform-${next.id}`)?.focus();
            }}
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className="press"
          >
            <t.icon size={15} className="hidden min-[380px]:block" />
            <span className="hidden sm:inline">{t.label}</span>
            <span className="sm:hidden">{t.id === "source" ? "Source" : t.label}</span>
          </button>
        ))}
      </div>

      <div key={tab} className="rise" id="platform-steps" role="tabpanel" aria-labelledby={`platform-${tab}`}>
        {tab === "windows" && (
          <>
            <Step n={1} title="Download and run the installer">
              It puts <code className="rounded bg-surface-2 px-1.5 font-mono text-[0.85em]">lumen</code> on your PATH and
              can install the editor tools.
            </Step>
            <a
              href={INSTALLER}
              target="_blank"
              rel="noreferrer"
              className="installer-link group"
            >
              <Download size={18} className="transition-transform duration-300 group-hover:translate-y-0.5" />
              Download the latest installer
            </a>
            <Step n={2} title="Save this program as hello.lm" />
            <CodeBlock lang="lumen" title="hello.lm" code={hello} />
            <Step n={3} title="Run the script and build an executable" />
            <CodeBlock lang="powershell" code={`lumen doctor\nlumen run hello.lm\nlumen build hello.lm -o hello.exe`} />
          </>
        )}
        {tab === "linux" && (
          <>
            <Step n={1} title="Install clang and lld">Pick the line for your distribution.</Step>
            <CodeBlock
              lang="sh"
              code={`sudo apt update && sudo apt install -y clang lld   # Debian / Ubuntu\nsudo dnf install -y clang lld                      # Fedora\nsudo pacman -S clang lld                           # Arch`}
            />
            <Step n={2} title="Install Lumen">
              From the <a className="text-brand-ink underline" href={GITHUB}>Lumen repository</a> root, run the script to link <code className="rounded bg-surface-2 px-1.5 font-mono text-[0.85em]">lumen</code> into ~/.local/bin.
            </Step>
            <CodeBlock lang="sh" code={`sh ./install-linux.sh`} />
            <Step n={3} title="Check your toolchain and run a program" />
            <CodeBlock lang="sh" code={`lumen doctor\nlumen run examples/01_hello.lm`} />
          </>
        )}
        {tab === "source" && (
          <>
            <Step n={1} title="Build the compiler with Cargo">Run these commands in PowerShell from the <a className="text-brand-ink underline" href={GITHUB}>Lumen repository</a> root.</Step>
            <CodeBlock
              lang="powershell"
              code={`cargo build --release --manifest-path .\\compiler\\Cargo.toml\n$lumen = (Resolve-Path .\\compiler\\target\\release\\lumen.exe).Path\n& $lumen run .\\examples\\01_hello.lm`}
            />
            <Step n={2} title="Compile to a native executable" />
            <CodeBlock lang="powershell" code={`& $lumen doctor --json\n& $lumen build .\\examples\\01_hello.lm -o hello.exe\n.\\hello.exe`} />
          </>
        )}
      </div>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children?: React.ReactNode }) {
  return (
    <div className="install-step">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-fg-strong font-mono text-xs font-bold text-bg">
        {n}
      </span>
      <div>
        <p className="font-semibold text-fg-strong">{title}</p>
        {children && <p className="mt-0.5 text-sm text-fg-muted">{children}</p>}
      </div>
    </div>
  );
}
