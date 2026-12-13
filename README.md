<div align="center">
  <img src="assets/brand/clew-icon-128.png" alt="A fox reading a book" width="84" height="84" />
  <h1>Clew</h1>
  <p><strong>Follow a question through the source.</strong></p>
  <p><a href="README.zh-CN.md">简体中文</a> · <a href="HELP.md#english">Help</a> · <a href="https://xzwsloser.github.io/clew/">Website</a> · <a href="docs/ARCHITECTURE.md">Architecture</a></p>
</div>

Clew is a read-only code reader for DeepSeek Harness. Import a repository, ask how a feature works, then follow the explanation back to specific lines. Switch to the call graph to see the surrounding branches.

![Clew tracing its own retrieval engine in Graphite](docs/screenshots/flow-graphite-en.png)

## Start with a question

The screenshot above shows Clew reading its own retrieval engine. The first steps explain how the query becomes search terms, how symbols get ranked and how traversal begins. Selecting **Score candidate symbols** opens the scoring condition in `graph.ts`.

| Question | Try this |
|---|---|
| Where do I start? | Choose **Start tour** for the root README, likely entry points and representative files. **Guide** includes a glossary and editable question prompts. |
| How does data change? | Enter a question at the top and choose **Trace calls**. In **Flow**, select a step to inspect its function, explanation and source location. A function can appear more than once. |
| Which functions call one another? | Open **All** or **Neighbors**. Click a node for its definition or a link for its call site. **Path** appears when the model selects a valid chain. |
| What does this expression do? | Drag over an expression or Shift-click a range of lines. **Ask about selection** lets you write a question. **Explain** sends immediately. |
| How do I pick up where I left off? | Annotate lines, mark file reading status or save a reading path under **Trail**. |

[See a branching call graph](docs/screenshots/flow-map-zh.png) · [Follow a call step by step](docs/screenshots/guide-path-en.png)

## Run locally

Install Node.js 24+, pnpm (the repository pins 12.15.0), DeepSeek Harness and ripgrep. Git is required for remote imports and commit history. The local walkthrough was tested with DSH 0.2.1-rc.5.

```bash
git clone https://github.com/xzwsloser/clew.git
cd clew
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
dsh plugin --profile web add "$(pwd)/packages/plugin"
dsh web --host 127.0.0.1 --port 18765
```

Open the full local URL printed by DSH and keep its sign-in token private. Choose **Clew → Import Repo** and supply a directory on the DSH machine or a Git URL. Configure credentials and models in DSH. The picker under the question box controls both tracing and Q&A.

After updating a linked local installation, rebuild, restart DSH web and reload the page. Run a new trace to see the latest logic steps.

## Make room for the code

Use the half-circle menu to follow the host or choose **Paper**, **Sakura**, **Fjord** or **Graphite**. Theme and language preferences belong to the current DSH profile. New analyses request the selected language. Previous answers keep their original text.

| [Paper](docs/screenshots/flow-paper-zh.png) | [Sakura](docs/screenshots/theme-sakura-zh.png) | [Fjord](docs/screenshots/flow-fjord-zh.png) | [Graphite](docs/screenshots/flow-graphite-en.png) |
|---|---|---|---|
| Warm ivory | Soft rose | Cool navy | Dark charcoal |

- Toggle the explorer and assistant with the two panel icons. Drag a divider to resize or double-click it to collapse. Collapsing a panel keeps your drafts in the current workspace.
- Narrow windows dock one panel at a time. In the smallest layout, panels become [temporary drawers](docs/screenshots/drawer-en.png). Press Esc to dismiss. The outer DSH sidebar has its own controls.
- Outside text fields, use Ctrl/⌘ + B for the explorer and Ctrl/⌘ + Alt + B for the assistant. Press F1 for help.

## Evidence and privacy

Clew never edits imported source or runs scripts from the target repository. Traces and questions can send relevant snippets, paths, commit information and conversation context to the selected model through DSH. Check your permissions before analyzing private code.

Clew checks source locations for AI steps. Interpretations can still be wrong, and a static call site does not prove a branch runs for every input. When a model or valid steps are unavailable, you can still inspect static calls, search and navigate.

## Contributing

Clew supports Python, C, C++, Go, Rust, TypeScript and JavaScript. [Shared](packages/shared) defines contracts, [Engine](packages/engine) indexes and verifies source, and [Plugin](packages/plugin) connects the reader to DSH. Check changes with `pnpm run typecheck`, `pnpm run lint`, `pnpm test` and `pnpm run build`.

[Contributing](CONTRIBUTING.md) · [UI review](docs/UI-REVIEW.md) · [Repository benchmarks](docs/validation/E2E-REPORT.md) · [MIT license](LICENSE)
