<div align="center">
  <img src="assets/brand/clew-icon-128.png" alt="Clew" width="84" height="84" />
  <h1>Clew</h1>
  <p><strong>Follow a question through the source.</strong></p>
  <p><a href="README.zh-CN.md">简体中文</a> · <a href="HELP.md#english">Help</a> · <a href="https://xzwsloser.github.io/clew/">Website</a> · <a href="docs/ARCHITECTURE.md">Architecture</a></p>
</div>

Clew is a read-only source reader for DeepSeek Harness Web. Ask how a feature works, explore the architecture, then follow the explanation into the code and keep notes linked to the lines you read.

## Demo

![PagedAttention architecture in vLLM](docs/screenshots/allocation-zh.png)

[Report](docs/screenshots/allocation-report-zh.png) · [Line comments](docs/screenshots/inline-zh.png) · [Markdown notebook](docs/screenshots/paged-notebook-zh.png)

## Install

### Install with an agent

Paste this prompt into a coding agent on the machine running DSH Web. [Review the installation guide](INSTALL.md).

```text
Install Clew in my DeepSeek Harness web profile using https://raw.githubusercontent.com/xzwsloser/clew/main/INSTALL.md and verify that it loads. Tell me how to open it. Preserve existing settings and local changes. Never print secrets or login URLs.
```

### Manual setup

Build from source with Node.js 24+, pnpm 12.15.0, Git, ripgrep and DeepSeek Harness. Tested with DSH Web `0.2.1-rc.5`. No language server is required.

```bash
git clone https://github.com/xzwsloser/clew.git
cd clew
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
dsh plugin --profile web add "$(pwd)/packages/plugin"
node docs/validation/verify-install.mjs
dsh web --host 127.0.0.1 --port 18765
```

Open the full local URL printed by DSH. Keep the sign-in token private. Choose **Clew → Import Repo** and enter a directory on the DSH host or a Git URL. Browse files after scanning. Topic analysis needs the complete index.

## Find a starting point with Atlas

Open **Atlas → Files** and search for `ScheduleOne` in Kubernetes. Open the definition, compare the group and single-Pod branches, then return to Atlas. Select a module arc to explore its neighbors, or a link to inspect import lines. Atlas works without a model. Expand the coverage row to check exclusions and index limits.

[See six pinned examples and the verification script](docs/ATLAS.md). Static imports describe dependencies. Use **Ask AI** to explore how data moves through a feature.

## Read one step at a time

Open **Guided** in a study with cited steps. Compare the report with the current source, follow an input or a branch, or draft a question about one line. Mark a step **Read** or **Revisit**. Reopening the saved study restores your place. Use **Studies** in the toolbar to search saved steps by topic, file or symbol. Select **Revisit only** to review marked steps across topics. Clearing history also removes its progress.

## Try it with vLLM

Start in **Ask AI** with a concrete question.

> Teach me PagedAttention. How does a token move from a logical position to a physical KV block? Show the cache write and read paths and distinguish the backends.

1. **Architecture** groups code by responsibility. Solid arrows show inferred data transfers. Dashed arrows show structural dependencies such as a shared layout. Select a heading for details or a row to open source.
2. **Report** pairs each explanation with a line to inspect. In the [CPU mapping code](https://github.com/vllm-project/vllm/blob/4e2e45ff4fb6e99394d2206c4c4a41995263830a/csrc/cpu/block_table.cpp#L63-L68), position 5 with block size 4 yields logical block 1 and offset 1. If the table maps block 1 to physical block 7, the slot is `7 × 4 + 1 = 29`.
3. Select the division and remainder expressions. Choose **Ask about selection → Example** and try position 8. Click × to remove the selection or choose **Study** to ask about a new topic across the repository.
4. Click **+** beside a line. Enter saves and moves to the next line. Esc exits. Click a saved comment to edit it. Use **Annotate** for longer discussions, replies and Markdown export.
5. Open **Notebook** in the toolbar. Insert a selection link or a report and follow the link from the live preview. Ctrl / ⌘ + S saves all pages. Save before refreshing.

![Live Markdown and a source link](docs/screenshots/paged-notebook-zh.png)

## Configuration and limitations

- DSH manages credentials and model selection. Questions may send source snippets, paths, commit metadata and prior conversation to the selected model. Check permissions before analyzing private code.
- Browse and search Python, C, C++, Go, Rust and TypeScript / JavaScript without a model. The appearance menu controls reading size and theme.
- In **Calls**, dashed edges are inferred calls. Architecture, Flow and Sequence are AI interpretations. A verified location cannot establish runtime behavior. Retrieval can miss modules or mix mutually exclusive backends.
- Clew stores comments and pages in DSH and never edits or runs imported code. Links follow relative paths and line numbers in the current checkout. Recheck them after updates. DSH keeps the latest 20 exchanges and 50 notifications per repository.

## Update and uninstall

From the linked checkout, run the following commands, restart DSH Web and reload the page.

```bash
git pull --ff-only
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
```

Remove the plugin from the Web profile with `dsh plugin --profile web remove @clew/dsh-plugin`.

## Development and license

```bash
pnpm run typecheck
pnpm run lint
pnpm test
pnpm run build
```

[Contributing](CONTRIBUTING.md) · [Browser review](docs/UI-REVIEW.md) · [Benchmarks](docs/validation/E2E-REPORT.md) · [MIT](LICENSE)
