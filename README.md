<div align="center">
  <img src="assets/brand/clew-icon-128.png" alt="A fox reading a book" width="84" height="84" />
  <h1>Clew</h1>
  <p><strong>Follow a question through the source.</strong></p>
  <p><a href="README.zh-CN.md">简体中文</a> · <a href="HELP.md#english">Help</a> · <a href="https://xzwsloser.github.io/clew/">Website</a> · <a href="docs/ARCHITECTURE.md">Architecture</a></p>
</div>

Clew is a read-only code reader for DeepSeek Harness. Ask chat to explain code, map a workflow or draft line annotations. Follow each answer back to the source.

## Learn a topic

In vLLM, ask “I want to learn PagedAttention”. Start in **Modules** and select a source range to open the split reader. **Flow** shows dependencies. **Sequence** links messages to receiving steps. Both are AI interpretations. In **Calls**, select a node for its definition or an arrow for its call site. Dashed links are inferred. Select source to ask a follow-up or save a note.

![PagedAttention module guide](docs/screenshots/study-en.png)

## Start with a question

Ask Clew to map a workflow. It groups related work into stages. Click a stage to see what changes, which functions are involved and where to read the code. Arrows represent inferred dependencies.

| Question | Try this |
|---|---|
| Where do I start? | Choose **Start tour** for the root README, likely entry points and representative files. **Guide** includes a glossary and editable question prompts. |
| How does data change? | Ask chat for a workflow. Select a stage and follow its source links. |
| How do I document a decision? | Ask for annotations. Review each suggestion before saving it to Clew. Search, edit or resolve saved notes. |
| What does this expression do? | Drag over it and choose **Ask about selection**. Click × to return to repository scope. |
| How do I pick up where I left off? | Annotate lines, mark file reading status or save a reading path under **Trail**. |

[See a partial answer](docs/screenshots/preview-zh.png) · [Inspect saved notes](docs/screenshots/notes-zh.png)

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

Open files as soon as scanning finishes. Open files get parsing priority. Q&A, definitions and workflows wait for the complete index. Cancel in the import dialog during download or in the toolbar while reading. [Benchmarks and design](docs/LARGE-REPOSITORIES.md)

After updating a linked local installation, rebuild, restart DSH web and reload the page. Run a new trace to see the latest logic steps.

## Return to your reading

In chat, Enter sends and Shift + Enter inserts a line break. Expand the composer for long questions. In the expanded window, Enter adds a line, Ctrl / ⌘ + Enter sends and Esc collapses the window without losing text.

Write notes and replies in Markdown. Expand to preview headings, tables, tasks and fenced code alongside your text. Ctrl / ⌘ + B applies bold and Ctrl / ⌘ + Enter saves. Save before refreshing. Unsent drafts are temporary.

DSH keeps the latest 20 exchanges and 50 in-app notifications per repository, including read status. Use the bell to revisit a note or answer. **Review analysis** reopens saved diagrams without another model request. History can include private paths and source snippets. Recheck references after source changes. Confirm **Clear history** in the inbox to remove that repository’s conversations and notifications while keeping saved notes.

[Markdown preview](docs/screenshots/markdown-zh.png) · [Saved analysis](docs/screenshots/chat-history-zh.png) · [Inbox](docs/screenshots/inbox-en.png)

Use the half-circle menu to adjust reading size from 13 to 20 px. **Continue reading** reopens the last location for the repository. In **Notes**, filter by file, state or text and export matching notes with excerpts and replies to Markdown. [Reader design and review](docs/READER-UX.md)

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
