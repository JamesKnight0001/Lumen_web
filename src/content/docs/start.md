New to Lumen? Read [Lumen in 15 minutes](https://github.com/JamesKnight0001/Lumen/blob/main/docs/guides/lumen-in-15-minutes.md), [Coming from Python](https://github.com/JamesKnight0001/Lumen/blob/main/docs/guides/coming-from-python.md) or [Coming from C](https://github.com/JamesKnight0001/Lumen/blob/main/docs/guides/coming-from-c.md).

Start with a program you can run in both hosted modes. From the Lumen repository root, `lumen run examples/01_hello.lm` prints `Hello from Lumen!`. On Windows, `lumen build examples/01_hello.lm -o hello.exe` builds an executable that prints the same line; on Linux, `lumen build examples/01_hello.lm -o hello` builds a native ELF executable via `--backend llvm`. If you are building the compiler from source, see the project README and the Linux guide. [Build the compiler](https://github.com/JamesKnight0001/Lumen/blob/main/README.md#run-your-first-program) · [Linux guide](https://github.com/JamesKnight0001/Lumen/blob/main/README-linux.md) · [Run a program](/docs/running)

## Learn by running a program

| Question | Guide | Working example |
| --- | --- | --- |
| How do I write a script? | [Layout and entry points](/docs/basics) | [Hello world](https://github.com/JamesKnight0001/Lumen/blob/main/examples/01_hello.lm) |
| How do I pass a function or capture a variable? | [Functions and closures](/docs/functions) | [Callbacks and counters](https://github.com/JamesKnight0001/Lumen/blob/main/examples/08_functions.lm) |
| How do I split an application into files? | [Imports and packages](/docs/imports) | [Relative imports](https://github.com/JamesKnight0001/Lumen/blob/main/examples/relimports/main.lm) |
| How do I build a graphical program with a server? | [Execution modes](/docs/two-backends) | [Dodge game and replay service](https://github.com/JamesKnight0001/Lumen/blob/main/examples/dodge/README.md) |
| How do I build a native desktop app? | [Desktop UI design and feature status](https://github.com/JamesKnight0001/Lumen/blob/main/docs/lumen/desktop-ui.md) | [GTK4/Win32 modules, notes sample, and packaging](https://github.com/JamesKnight0001/Lumen/tree/main/examples/desktop/) |

## Language reference

- **Writing statements** — [Layout, comments, and entry points](/docs/basics) · [Values and operators](/docs/values) · [Variables, constants, and destructuring](/docs/variables)
- **Controlling execution** — [Branches, loops, and pattern matching](/docs/control-flow) · [Functions, closures, and defaults](/docs/functions) · [Errors and recovery](/docs/errors) · [Generators](https://github.com/JamesKnight0001/Lumen/blob/main/docs/syntax/generators.md) · [Async and await](https://github.com/JamesKnight0001/Lumen/blob/main/docs/syntax/async.md)
- **Working with data** — [Strings and formatting](/docs/strings) · [Lists and comprehensions](/docs/lists) · [Ordered maps](/docs/maps) · [Structs, methods, and enums](/docs/structs)
- **Organizing a program** — [Imports and packages](/docs/imports) · [Standard library and builtin methods](/docs/stdlib) · [Every library function](https://github.com/JamesKnight0001/Lumen/blob/main/docs/syntax/library.md)
- **Describing native data & compute** — [Pointers, memory, atomics, SIMD, threads, and `@gpu`](/docs/systems-and-memory)

## Execution and interop

- **Running and diagnosing code** — [Overview](/docs/overview) · [CLI commands](/docs/running) · [Diagnostics and stack traces](/docs/diagnostics)
- **Choosing a target** — [Interpreter and native backends](/docs/two-backends) · [Toolchain selection and reproducible builds](/docs/toolchain) · [Linux support](https://github.com/JamesKnight0001/Lumen/blob/main/README-linux.md) · [Current limitations](/docs/limitations)
- **Understanding runtime behavior** — [Memory management](/docs/memory) · [Performance measurements](/docs/performance)
- **Crossing the native boundary** — [Calling C](/docs/ffi) · [Exporting a Windows library](/docs/dlls) · [Freestanding kernels and drivers](/docs/drivers-and-kernels)

All programs in the repository, with what they show and where they run, are in [Examples](https://github.com/JamesKnight0001/Lumen/blob/main/examples/README.md).

## Writing examples in these pages

Every Lumen block in these pages runs in the full test gate
(`python Lumen/tests/docs/run_doc_blocks.py`), on the bytecode VM and on
LLVM. A block runs on its own and must finish without an error. A
top-level line such as `print(len("abc"))  # 3` states the output it
prints. Text after two or more spaces and a `(` is an explanation and is
not compared. A block's output is compared only when every `print` in it
has such a comment.

Some blocks cannot run on their own. Mark them after the opening
```` ``` ````:

| Fence | Meaning |
| --- | --- |
| `lumen,no-run: <reason>` | Shown but not run, such as a server that never exits. The reason is required. |
| `lumen,native` | Runs only as a native program, for code that starts threads. |
| `lumen,after-previous` | Runs after the page's previous Lumen block, for a section that uses earlier declarations. |
| `lumen,file: <name>.lm` | Saved as that file next to the page's later blocks, for multi-file examples. |
| `lumen,error` | Must fail. Its last `# error: <text>` comment must appear in the error. |

## Guides for AI agents

Use the guide that matches the task. Each is a standalone Markdown file.

- [Writing Lumen programs](/docs/writing-lumen) covers source syntax, common semantic differences, and runnable examples.
- [Compiler source map](/docs/compiler) follows a program through the codebase and identifies the implementation files for different kinds of changes.
- [Verification guide](/docs/verification) gives commands for testing the compiler and comparing a Lumen program across execution modes.
