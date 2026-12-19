// Run from Lumen_web with node scripts/check-site.mjs [path/to/lumen].
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true, watch: null } });
try {
  const { search } = await server.ssrLoadModule("/src/lib/search.ts");
  assert.equal(search("performance")[0]?.slug, "performance");
  assert.ok(search("historical benchmark results").some(hit =>
    hit.slug === "performance" && hit.hash === "historical-benchmark-results"));
  console.log("PASS docs search by path and heading");

  const { docBody } = await server.ssrLoadModule("/src/lib/docs.ts");
  const { WORKLOADS } = await server.ssrLoadModule("/src/components/landing/PerfBars.tsx");
  const rows = docBody("performance").split("\n").filter(line => line.startsWith("|") && line.includes(" ms"));
  assert.equal(WORKLOADS.length, rows.length);
  for (const { label, ms } of WORKLOADS) {
    const row = rows.find(line => line.toLowerCase().includes(label.toLowerCase().replace(/s$/, "")));
    // Some labels, such as Maps, are singular in the reference table.
    assert.ok(row, label);
    const times = Array.from(row.matchAll(/([\d,]+) ms/g), match => Number(match[1].replaceAll(",", "")));
    assert.deepEqual(ms, times, label);
  }
  console.log("PASS benchmark chart matches the reference table");

  const { Terminal } = await server.ssrLoadModule("/src/components/landing/Terminal.tsx");
  const preview = renderToStaticMarkup(createElement(Terminal));
  for (const label of ["Bytecode VM", "Interpreter", "Native build", "lumen run hello.lm"]) {
    assert.ok(preview.includes(label), "Missing from execution preview: " + label);
  }
  console.log("PASS execution preview exposes three modes and the default command");

  const { pageHeadings } = await server.ssrLoadModule("/src/components/Toc.tsx");
  assert.deepEqual(pageHeadings("## File paths\n```sh\n## comment\n```\n### On Linux").map(h => h.id),
    ["file-paths", "on-linux"]);
  console.log("PASS section navigation ignores headings inside code blocks");

  const { StaticRouter } = await import("react-router-dom/server.js");
  const { CommandPalette } = await server.ssrLoadModule("/src/components/CommandPalette.tsx");
  const palette = renderToStaticMarkup(createElement(StaticRouter, {location: "/"},
    createElement(CommandPalette, {onClose() {}})));
  assert.match(palette, /role="combobox"/);
  assert.match(palette, /aria-activedescendant="hit-0"/);
  assert.match(palette, /id="hit-0" role="option" aria-selected="true"/);
  console.log("PASS search identifies the first quick link for keyboard navigation");

  const binary = process.argv[2] || process.env.LUMEN_BIN;
  if (!binary) {
    console.log("SKIP example output checks (provide a Lumen binary)");
  } else {
    const { hello } = await server.ssrLoadModule("/src/components/landing/Terminal.tsx");
    const { SAMPLES } = await server.ssrLoadModule("/src/components/landing/CodeShowcase.tsx");
    const temp = mkdtempSync(resolve(".site-examples-"));
    try {
      for (const { id, code, out } of [{ id: "hello", code: hello, out: ["Hello, Lumen!"] }, ...SAMPLES]) {
        const file = resolve(temp, id + ".lm");
        writeFileSync(file, code + "\n");
        const output = execFileSync(resolve(binary), ["run", file], { encoding: "utf8" });
        assert.deepEqual(output.trimEnd().split(/\r?\n/), out, id);
        console.log("PASS " + id + ".lm");
      }
    } finally {
      rmSync(temp, { recursive: true });
    }
  }
} finally {
  await server.close();
}
