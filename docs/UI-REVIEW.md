# Clew UI/UX Review, Visual Audit & Hardening Report (M8)

> Two-round visual & interactive review conducted against live DeepSeek Harness (`dsh web`) running Clew on real open-source repositories (`ripgrep`, `clew`), evaluated against [`DESIGN.md`](../DESIGN.md), `clew-ui-review`, and `impeccable` criteria.

---

## 1. Visual & Viewport Matrix

| View | Viewport | Theme | Locale | Real Browser Screenshot |
|---|---|---|---|---|
| **3-Column Workbench (Graph + Code + Ask AI)** | `1440×900` | Dark | `EN` | ![Workbench Dark EN](screenshots/workbench-dark-en.png) |
| **Compact Laptop Fit & Light Contrast** | `1280×800` | Light | `EN` | ![Workbench Light EN](screenshots/workbench-light-en.png) |
| **Dual-Pane Split Compare + Peek + Git Line History** | `1920×1080` | Dark | `EN` | ![Split Peek Git](screenshots/split-peek-git.png) |
| **Chinese Workbench & Mixed Code Typography** | `1440×900` | Dark | `ZH` | ![Workbench Dark ZH](screenshots/workbench-dark-zh.png) |
| **Diagnostics & Disk Cache Controls** | `1440×900` | Dark | `EN/ZH` | ![Diagnostics Modal](screenshots/diagnostics.png) |

---

## 2. Round 1 Findings -> Round 2 Fixes

| # | Round 1 Defect Observed | Resolution Applied | Round 2 Verification Result |
|---|---|---|---|
| 1 | Ask AI textarea & `Ask Clew` submit button pushed below the fold at `1280×800` and `1440×900` | Switched `.clew-qa-pane` to `display: flex; flex-direction: column` with scrollable `.clew-qa-scroll` above sticky `.clew-qa-form` | **Verified**: Input & submit button fit cleanly inside `800px` (`y=722..792`) and `900px` (`y=818..892`) |
| 2 | Trace Summary & Ask AI rendered literal `###`, `**`, and backticks | Added XSS-safe React Markdown subset renderer (`SimpleMarkdown.tsx`) supporting headings, lists, bold, italic, and inline code | **Verified**: `hasRawMarkdown: false`; clean bold, inline code badges, and bullets rendered |
| 3 | Clicking trace nodes opened the file at top instead of scrolling to the target symbol line | Added virtualizer `scrollToIndex` effect synced to `focusedLine` and `activeTab` in `CodeReader.tsx` | **Verified**: Clicking `search_reader` (`crates/core/search.rs:396`) auto-scrolled line `396` directly into viewport (`y=606`) |
| 4 | `Evidence` tab showed duplicate edges at identical `(file, line)` | Deduplicated edges by `(source, file, line, label)` keeping highest evidence rank (`verifyTraceEvidence`) | **Verified**: Deduplicated to 27 unique edges (20 `source_verified_call`) |
| 5 | Selection toolbar wrapped `References` / `Pin` onto a 2nd line at `1440×900` | Compacted `.clew-selection-toolbar` (`flex-wrap: nowrap; overflow-x: auto;`, 96px symbol filter) | **Verified**: All 6 actions fit on a single `18.36px` tall row (`1440×900`) |
| 6 | Light-mode trace graph edges appeared low contrast on `#FCFBF8` | Added theme-specific `--clew-edge-*` tokens (`#0F766E`, `#475569`, `#B45309`, `#0369A1` in Light mode) | **Verified**: Crisp readable nodes & edges in `workbench-light-en.png` |
| 7 | `Peek` card consumed excessive vertical space in Split View | Capped `.clew-peek-card` `max-height: 155px` with internal scrolling | **Verified**: Exact `155px` card height leaving Split Compare spacious below |
| 8 | Missing `aria-label` on shortcut/zoom/history/modal-close icon buttons | Added descriptive `aria-label` across `TopBar`, `TraceGraphCanvas`, `CodeReader`, `Modals` | **Verified**: All audited buttons return non-empty `aria-label` strings |
| 9 | Code lines clipped mid-line without horizontal background extent | Set `.clew-code-line { min-width: max-content; }` inside `.clew-code-scroll` | **Verified**: Horizontal scroll preserves syntax tokens and full highlight band |

---

## 3. Accessibility, Performance & Security Audit Sign-Off

### Accessibility (`a11y`)
- Zero-trap keyboard controls verified: `Cmd/Ctrl+P` opens Command Palette, `ArrowUp`/`ArrowDown`/`Enter` navigates items, `Alt+Left`/`Alt+Right` traverses history stack, `Escape` closes Peek cards and all modals (`dialogCount: 1 -> 0`).
- Every symbolic/icon button (`◧`, `◨`, `←`, `→`, `⌘P`, `⌘⇧F`, `−`, `+`, `Reset`, tab `×`, modal `×`) carries explicit `aria-label` and visible focus outlines (`outline: 1px solid var(--clew-accent-primary)`).
- High-contrast text/surface pairs aligned with DSH light/dark theme variables (`--dsw-alias-*`); status indicators pair color with explicit text labels.

### Performance
- **Worker-offloaded Layout**: `elkjs` runs inside a dedicated Web Worker (`/api/clew/elk-worker.js`) keeping UI main thread responsive.
- **Virtualized Code Viewport**: `@tanstack/react-virtual` renders only visible code rows even across multi-thousand-line files.
- **Debounced Persistence & Search**: `CommandPaletteModal` (`100ms`), `git/line-context` (`180ms`), and `Symbol` SHA-256 disk cache (`5.7x–7.6x` speedup validated on `ripgrep`, `gin`, and `llama.cpp`).

### Security & Strict Read-Only Compliance
- **Zero Target Repo Execution**: Confirmed by code inspection (`core.hooksPath=/dev/null` on `git clone`, `execFile` without shell interpolation on `git`/`rg`, zero `eval`/script execution).
- **Path Traversal & Symlink Escape Defense**: Guarded in `packages/shared/src/path-safety.ts` (`resolveSafeRepoPath`, `realpath` containment check) and `packages/engine/src/git-meta.ts` (`readLineGitContext` unit-tested with `../../etc/passwd` returning `[]`).
- **XSS & Prompt Injection Isolation**: Code highlighting (`tokenizeCodeLine`) and Markdown (`SimpleMarkdown`) render strictly via React text/JSX nodes without `dangerouslySetInnerHTML`; M10 sends source as untrusted JSON data, verifies cited locations against excerpts and limits model-selected paths to indexed edges.
- **Live Browser Audit**: `0` console errors, `0` uncaught exceptions, `0` HTTP `4xx`/`5xx` failures across `50` audited post-navigation requests in Round 2.

## 2026-12-13 · M10 workbench review

Chromium + isolated DSH web 0.2.1-rc.5, local TypeScript fixture. Tested 1280×800, 1440×900 and 1920×1080. Wheel zoom changed from 104% to 146%, a 60 px × 23 px drag moved the SVG by the same distance. Reset fitted the canvas. Call-site links opened line 4, the note pin focused its thread, and Ctrl+P followed by scrolling loaded line 1213. The symbol toolbar now prefers getAccount over export.

[Static fallback, Chinese](screenshots/reading-graph-zh.png) · [Annotation focus](screenshots/reading-note-zh.png)

The host reported a transport failure in this run. These screenshots document recovery and navigation. The model workflow uses structured JSON data and a scoped empty inherited tool allowlist. Citation checks establish location only.

[Dark English DSH, offline protocol fixture](screenshots/reading-fixture-dark-en.png) shows a simulated provider response. After correcting the user message envelope, DSH serialized three user-role requests for planning, analysis and follow-up. The test intercepted fetch in an isolated process and returned synthetic SSE. This verifies message transport within the host and client rendering. It does not measure live model accuracy.

### Model picker, explorer and dialogs

[Live Flash follow-up](screenshots/reading-live-zh.png) · [Dark palette](screenshots/explorer-palette-en.png) · [Import dialog](screenshots/import-dialog-zh.png)

Tested with a small nested TypeScript project in an isolated DSH profile. A file filter revealed the two parent folders of storage.ts. ArrowDown, End and Enter opened it. Ctrl+P found files and symbols. Escape returned to the reader. The light Chinese and dark English workbenches both listed Flash and Pro. Flash answered a reading goal and a follow-up across two source files. Checked layouts at 1280×800, 1440×900 and 1920×1080. The final pass shortened unique model labels and fixed identifier selection on import lines.

## M11 · Bilingual workbench

Chromium and DSH web, with a small isolated TypeScript account service. The [Chinese trace and follow-up](screenshots/bilingual-trace-zh.png) use real DeepSeek Flash responses to English questions. Verified locale persistence across page reloads, F1 and Escape, explorer filtering, keyboard navigation, Find, hiding and restoring the assistant, and model selection. A second pass covered the final welcome screen and narrower toolbar layout.

- [Chinese help](screenshots/bilingual-help-zh.png)
- [Chinese View menu at 1120 × 780](screenshots/bilingual-view-zh.png)
- [English source reader in dark mode](screenshots/bilingual-reader-en.png)

### Source selection

[Chromium selection and composer](screenshots/source-selection-zh.png) shows the expression `readProfile(id)` on line 4. Verified reverse multi-line dragging, gutter selection, Shift-click extension, exact inline offsets [18, 33), focus transfer and retained highlighting. DeepSeek Flash answered the English question in Chinese with the expression's return value and subsequent use.

## M12 · Guided reading and trace views

Chromium with an isolated DSH profile and DeepSeek Flash. Tested light Chinese on a small TypeScript account service and dark English on Clew's own engine source at 36d813e. Reviewed 1280 × 800, 1440 × 900 and 1920 × 1080. The screenshots below are browser captures.

- [Repository tour and glossary](screenshots/guide-start-zh.png) — advanced from README to a candidate entry. Generating a suggested question populated the composer with zero analysis requests.
- [Call tour](screenshots/guide-calls-zh.png) — followed five stops across two files. The separate formatAccount branch stayed outside the numbered route.
- [Model-selected path](screenshots/guide-path-en.png) — jumped to the goToDefinition call in graph.ts and followed its definition in navigation.ts.
- [Expanded graph](screenshots/graph-expanded-en.png) — the Clew canvas grew from 642 to 1160 px after viewport resizing. Escape restored its width. Also checked filter no-results recovery, neighborhood view and keyboard activation of a source link in both locales.

Static evidence verifies call sites only. Entry names are suggestions and a tour intentionally covers one branch. Long labels use ellipsis in the diagram, with the full name in the node tooltip.

## M13 · Logic flow and small screens

Chromium against DSH 0.2.1-rc.5 with real DeepSeek Flash responses. The Chinese TypeScript example shows the same function in multiple stages. The English engine trace opens the scoring condition at graph.ts line 45. File names, line jumps and graph links come from the source index.

- [Paper walkthrough](screenshots/flow-paper-zh.png) and [function graph](screenshots/flow-map-zh.png)
- [Graphite walkthrough](screenshots/flow-graphite-en.png) and [Sakura reader](screenshots/theme-sakura-zh.png)
- [Theme chooser](screenshots/themes-zh.png), [Fjord on a laptop](screenshots/flow-fjord-zh.png) and [overlay drawer](screenshots/drawer-en.png)

Tested 1440, 1280, 1120, 950, 800 and 680 px browser widths. A 680 px browser left 624 px for Clew after the host rail. The reader retained the full 624 px under the overlay. Verified theme persistence across reload and question draft preservation across panel collapse.

## M14 · Chat, workflows and notes

Real Chromium sessions with DSH 0.2.1-rc.5 and DeepSeek Flash used an isolated TypeScript account fixture. The Chinese Paper run rendered the question after 106 ms, the first linked preview after 7.49 s and the complete four-stage diagram after 10.87 s. These timings describe one run. Selecting the exception branch opened the source with related function links. A follow-up annotation produced a preview at 3.95 s and completed at 5.86 s. Saving a suggestion showed an AI marker on the line and a searchable card in Notes. The imported files were read only.

- [Live answer preview](screenshots/preview-zh.png)
- [Branching workflow and source in Paper](screenshots/process-zh.png)
- [Source anchors and note controls](screenshots/notes-zh.png)

The initial toolbar rule hid the repository selector when the goal form disappeared. Removing the rule restored normal selection. Shorter graph gaps and narrower stages changed the four-step fixture from 56% zoom to 74% in the split view. The 1280 × 800 layout docks one sidebar. The 1440 × 900 and 1920 × 1080 views leave room for both.

The [Graphite English run](screenshots/process-en.png) returned three stages. Selecting “Normalize text” opened storage.ts and displayed two line links. The compact view kept the conversation visible. The same fixture produced different summaries in separate runs, so the UI labels the workflow as inferred.

A fresh Chinese session explained normalize without opening a diagram. The stored suggestions survived a DSH restart. Browser checks confirmed that a nonmatching search hides cards, AI filtering restores them and editing updates a saved note.

## M15 · Reading and notebook

A Chromium session in an isolated DSH profile opened a copy of the Clew client. The initial computed sizes were 13px for source, 12.5px for files, 11px for small buttons and 12px for note input. The new defaults measured 15px, 14px, 13px and 15px. Checked both locales at 1280 × 800, 1440 × 900 and 1920 × 1080.

- [Paper notebook](screenshots/notebook-zh.png) shows a source excerpt, note and reply. Simulated a failed create request, verified text survived, retried and dismissed deletion. Drafts on separate lines stayed separate. The downloaded Markdown included the searched reply.
- [Resume](screenshots/resume-zh.png) returned to line 625 with line 621 at the top after resizing, switching files and reloading. The first reload selected an unrelated repository. Prioritizing the most recently read repository fixed it.
- [Compact Graphite](screenshots/reading-en.png) keeps the notebook beside the reader when the explorer collapses. Long source lines still scroll horizontally. See [findings and remaining work](READER-UX.md).

## M16 · Chromium / DSH Web

- [中文 1440 × 900](screenshots/import-zh.png) 展示真实 Git 导入后的解析计数，后台作业结束前已打开 arg_utils.py。另测下载中取消，jobs/get 返回 cancelled。
- [English 1280 × 800](screenshots/import-en.png) shows Graphite with the explorer reopened via Ctrl+B. The toolbar wraps and keeps Cancel visible. The file opened during a warm import.

## M17 · 真实 vLLM 专题走查

DSH Web、Chromium、DeepSeek Flash，vLLM 4e2e45f。同一问题可产生不同的证据组合。以下为实测截图，未模拟模型结果。

- 1440 × 900，中文 Paper。「我想要学习 PagedAttention」产生 [5 个模块与 6 个阅读步骤](screenshots/study-zh.png)。[流程图](screenshots/study-flow-zh.png) 分别展示写入与读取的依赖。[时序图](screenshots/study-sequence-zh.png) 产生 6 条消息，点消息打开接收步骤。[调用图](screenshots/study-call-zh.png) 默认显示局部，切至全图可见 24 个节点。键盘激活边定位 rocm_attn.py 第 423 行并突出 359–471 行。
- 1280 × 800，英文 Graphite。[英文导读](screenshots/study-en.png) 记录于最后增加独立关键行标签之前。6 个阅读步骤、5 条消息，导读、调用节点和边可定位。第一轮英文结果仅保留一个阶段，改用同一条带定位的讲解生成阶段，复测通过。
- 1920 × 1080，中文 Paper。验证独立分支、消息和调用处跳转。Ctrl+P、Ctrl+Shift+F、Esc、帮助文案另行验证。走查后恢复中文 Sakura。
- 初版全调用图分屏缩至 21%，改为局部上下游，保留全图及选择器。密图仍可能需要缩放。没有真实跑遍所有模型、语言与无网络状态。静态边过滤、空邻域、越界、无效前驱及多输入关系使用单元测试验证。

## M18 · Chromium and DSH, 2026-12-14

- [1920 × 1080, Markdown](screenshots/markdown-zh.png) — edited a note with tasks, code, a table and a quote. Verified replies, export, keyboard save, inert raw HTML, images and unsafe links. Simulated IME composition in chat and verified that Enter did not submit. Esc preserved the expanded draft.
- [1440 × 900, saved analysis](screenshots/chat-history-zh.png) — asked DeepSeek about PagedAttention in vLLM. After restarting the host, reopened seven steps from history without a second generation.
- [1280 × 800, Graphite](screenshots/inbox-en.png) — isolated DSH profile with static fallback and note events. Reopened three notifications after restart, marked them read and checked the count on reload. One post-clear tab lookup timed out. Reload confirmed zero chats and retained notes, then a fresh browser run passed the whole clear-and-open sequence.

## M19–20 · DSH Web / Chromium · 2026-12-17

1440 × 900，vLLM 4e2e45f，DeepSeek Flash。[学习报告](screenshots/report-zh.png)包含 9 个落点和 4 个职责。块大小 4，位置 5，物理块号 7，对应槽位 29。CPU 与 XPU 案例需分开读。架构初版有两个孤立组件。[学习笔记](screenshots/book-zh.png)实测 Markdown 表格、插入选区、点击预览链接返回 block_table.cpp L63。

## M21 · DSH Web / Chromium · 2026-12-17

[1920 × 1080 墨绿](screenshots/inline-zh.png)。实际保存 block_table.cpp 第 63 和 64 行的注释，Enter 前进、Esc 关闭，刷新后复查。修复了空行号栏中加号高度为零和窄屏下行尾注释超出视区的问题。用加号打开第 65 行，选区提问填入逐行讲解草稿，学习笔记插入历史报告后显示 9 个源码链接。

## M22 · Chromium · 2026-12-17

- [Ink, Chinese](screenshots/architecture-zh.png) and [Paper, English UI](screenshots/architecture-en.png). Reopened the vLLM result after reload. Nine anchored rows across four groups. Verified a jump to L63 and a module follow-up draft with the correct symbol. No new request was sent by the draft action.
- The model left CPU NEON isolated and did not cover all allocation policy. Its slot_mapping label on an XPU dependency needs review because read and write metadata differ. The prompt now asks for a consumer check and open questions. Parser tests cover suggestions.

## M23 · vLLM allocation walkthrough and website

The final prompt was tested on vLLM 4e2e45f using DeepSeek Flash. Asking specifically about KVCacheManager.allocate_slots and BlockPool produced [five modules and ten anchored items](screenshots/allocation-zh.png). [Three follow-up questions](screenshots/allocation-report-zh.png) remained. Selecting the first filled the question box without sending. The actual allocation call at kv_cache_manager.py L676 goes through the coordinator. Check the premise of a suggested question before accepting it.

Saved a [two-link notebook page](screenshots/paged-notebook-zh.png) with Ctrl S, reopened it after reload, then followed a range link back to block_table.cpp L63–68. Checked all five screenshots, language and theme on the [local homepage](screenshots/home-zh.png) and verified the document fits at 390 px. Full offline installation and marketplace acceptance remain untested.

## M24 · Clew mark · 2026-12-17

Compared the silhouette and negative space of Git, Linear, Obsidian and Zed using Simple Icons. Chose the open book from four GPT Image sketches and drew a native SVG. Checked PNG exports from 16 to 512 px, the [DSH sidebar and toolbar](screenshots/brand-sidebar.png), [English Paper](screenshots/architecture-en.png) at 1280 × 800, [Chinese Ink](screenshots/inline-zh.png) at 1920 × 1080 and [the homepage](screenshots/home-zh.png) at 1440 × 900. Earlier historical screenshots retain the original artwork.

## M25 · Homepage redesign · 2026-12-17

Rebuilt the static homepage as a bilingual editorial field guide with a deep-pine source-map illustration, a three-part parsing explanation, repository case notes, actual vLLM workbench screenshots, theme switching, and a copyable install path. Checked static serving (HTTP 200), JavaScript syntax, 91 translation keys, in-page anchors, and local image assets. The CUA browser host reported `browser access host unavailable`, so this version has no new visual screenshots and still needs a real viewport review.

## M26 · Atlas · 2026-12-17

DSH Web 0.2.1-rc.5 ran in temporary profiles. Each of the [six cases](ATLAS.md) passed local import, overview, symbol search, file read at the expected definition and an edge evidence lookup through the authenticated plugin RPC. Kubernetes returned a 1,541,737-byte overview. A server-rendered React test checked sectors, routes and pagination on a 55-module ring. A layout test selected an edge outside the initial 44 sectors.

The browser access host was unavailable. Keyboard focus, wheel interactions, responsive layouts and theme contrast still need a browser walkthrough. These checks did not invoke a live model.

## M28–M30 · Guided reading and review

Verified source escaping and saved excerpts through React server rendering. Exercised journal RPC validation, concurrent marks, removal with history, per-step search and the revisit filter. Browser access was unavailable. Live dialog focus, narrow layouts and clipboard behavior remain unverified. An isolated DSH 0.2.1-rc.5 profile passed install and runtime verification, failed verification as expected after removal, and passed again after relinking.
