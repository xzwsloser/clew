# DESIGN.md — Clew Visual & Interaction Design Specification

> **Clew** — *Find your way through complex codebases.* / *循着线索，读懂复杂源码。*  
> Surface aesthetic: `Professional, Technical, Calm, Editorial, Precise, Compact, Developer-oriented`.

---

## 1. Visual Philosophy & Anti-Slop Rules
- **Source-First Hierarchy**: The interactive trace graph and read-only source reader occupy the dominant center canvas (>=55% of viewport width). Navigation and AI drawers remain compact and collapsible.
- **Restraint Over Ornament**: High-contrast 1px hairline borders, crisp monospace code typography, calm neutral surfaces, and warm copper-amber (`#E07A2F`) + slate-teal (`#2DD4BF` / `#0F766E`) semantic accents derived from the Clew thread-and-node motif.
- **Explicitly Forbidden**:
  - Large blue/purple SaaS gradients, glowing buttons, or neon shadows.
  - Gratuitous glassmorphism (`backdrop-filter` blur cards over busy code).
  - Coloured pill-badge spam or excessive marketing whitespace inside the workbench.
  - Static fake progress percentages or hardcoded placeholder metrics.

---

## 2. Brand Identity & Visual Concept Archive

The Clew mark combines an open book with the initial C. The mint cover (#A3F5CF) and amber page (#FFB561) share a fold on dark pine (#082523). Keep the built-in rounded tile on light and dark surfaces. The open right side and the page fold must remain visible at 16 px.

Edit [the SVG master](assets/brand/clew-icon.svg) and run `sh assets/brand/export.sh` with librsvg installed to update every PNG and the SVG copies distributed with the plugin and homepage. The fox illustrations are archived. Product screenshots must come from the running application.

The explorer and right-hand conversation follow the panel placement described in the [VS Code UI guide](https://code.visualstudio.com/docs/getstarted/userinterface). The [Zed project panel and file finder](https://zed.dev/docs/visual-customization) informed the separation between tree filtering and global navigation. Keep the primary trace action visible after import, group search and layout commands under Find and View, and put secondary selection actions under More actions. F1 and Help open the same localized guide.

| Asset | Purpose | Preview |
|---|---|---|
| Open book | DSH sidebar, workbench and website | ![Clew](assets/brand/clew-icon-64.png) |
| PNG exports | 16, 24, 32, 64, 128, 256 and 512 px | `assets/brand/clew-icon-{size}.png` |
| Archived mascot | Pathfinder Forest Fox | ![Clew Mascot](assets/brand/clew-mascot.png) |
| **Brand Concept Archive** | 3 GPT Image formal logo concepts + 2 mascot concepts | `assets/brand/concepts/{logo-concept-1..3,mascot-concept-1..2}.png` |
| **Workbench Concept** | Original design-phase 3-column workbench moodboard (`1376x768`) | ![Workbench Concept](assets/design/workbench-concept.png) |
| **Homepage Concept** | Editorial SVG landing wireframe | ![Landing Concept](assets/design/landing-concept.svg) |

---

## 3. Semantic Design Tokens (Host Theme Integration)
Inside DeepSeek Harness (`dsh`), Clew inherits host light/dark mode (`body[data-ds-dark-theme]`) via `--dsw-alias-*` tokens and layers Clew-scoped `--clew-*` semantic variables with crisp fallbacks for standalone homepage / test rendering:

| Token | Light Mode Value | Dark Mode Value | Usage |
|---|---|---|---|
| `--clew-bg-canvas` | `var(--dsw-alias-bg-base, #F8F7F4)` | `var(--dsw-alias-bg-base, #111317)` | Root workbench / page background |
| `--clew-bg-surface` | `var(--dsw-alias-bg-layer-1, #FFFFFF)` | `var(--dsw-alias-bg-layer-1, #181B21)` | Panels, reader header, cards |
| `--clew-bg-elevated` | `var(--dsw-alias-bg-layer-2, #F1EFE9)` | `var(--dsw-alias-bg-layer-2, #1E222A)` | Popovers, Peek cards, command palette |
| `--clew-bg-code` | `#FCFBF8` | `#0E1014` | Read-only source code viewport |
| `--clew-border-subtle` | `var(--dsw-alias-border-l2, #E4E1DA)` | `var(--dsw-alias-border-l2, #262A33)` | 1px panel dividers & card hairlines |
| `--clew-border-strong` | `var(--dsw-alias-border-l4, #CFCAC0)` | `var(--dsw-alias-border-l4, #353B47)` | Focused inputs, active nodes |
| `--clew-text-primary` | `var(--dsw-alias-label-primary, #16181D)` | `var(--dsw-alias-label-primary, #ECEEF2)` | Headings, symbol names, UI labels |
| `--clew-text-secondary` | `var(--dsw-alias-label-secondary, #4B515C)` | `var(--dsw-alias-label-secondary, #9AA2B1)` | File paths, metadata, captions |
| `--clew-text-muted` | `var(--dsw-alias-label-tertiary, #7A818E)` | `var(--dsw-alias-label-tertiary, #666F80)` | Line numbers, timestamps, shortcuts |
| `--clew-accent-primary` | `#C85A17` | `#E07A2F` | Active trace thread, current line gutter, primary CTA |
| `--clew-accent-verified` | `#0F766E` | `#2DD4BF` | `source_verified_call` badges, verified citations |
| `--clew-accent-inferred` | `#B45309` | `#F59E0B` | `inferred_dynamic` edges, warnings, annotation markers |
| `--clew-accent-danger` | `#B91C1C` | `#F87171` | Errors, cancelled/expired anchor markers |

### Typography & Bilingual Code-Mixed Rhythm
- **UI Sans**: `var(--dsw-font-family-sans, "Inter", "PingFang SC", "Noto Sans SC", system-ui, sans-serif)`
- **Code Monospace**: `var(--dsw-font-family-code, "JetBrains Mono", "Fira Code", ui-monospace, monospace)` with `font-variant-ligatures: none` in the source reader for exact column/selection alignment.
- **Scale**: `11px` micro badges/metadata, `12px` tree rows & dense toolbar controls, `13px` code & body text, `14px` section headings, `16px–18px` panel headers.
- **Spacing & Radii**: 4px base grid (`4, 8, 12, 16, 24`); compact radii (`4px` controls/badges, `6px` panels/nodes, `8px` dialogs/command palette).

---

## 4. Information Architecture & Component Tree (Mermaid)

```mermaid
flowchart TD
    Root["ClewWorkbench (DSH main slot: clew)"] --> TopBar["TopCommandBar (Repo Selector, Goal Input, Cmd+P / Cmd+Shift+F, Theme/Locale, Diagnostics, READ-ONLY Badge)"]
    Root --> Columns["Resizable 3-Column Split"]

    Columns --> Left["Left Rail (240-360px, collapsible)"]
    Left --> L1["Repository & Index Status"]
    Left --> L2["Exploration Trail (Auto-recorded jumps + Pin to Path)"]
    Left --> L3["Core Modules & Recommended Paths"]
    Left --> L4["Virtualized File Tree (outline / bookmarks)"]

    Columns --> Center["Center Workspace (Dominant >=55%)"]
    Center --> CTop["TraceGraphCanvas (ELK Web Worker Layout, Zoom/Pan, Group, Edge Filter)"]
    Center --> CBot["ReadOnlyCodeReader (Tabs, Split Compare, Status Tags, Peek Card, Virtualized Lines, Selection Toolbar)"]
    Center --> CModal["Overlays: CommandPalette / GlobalSearch / PeekDefinitionsModal / DiagnosticsModal"]

    Columns --> Right["Right Context Drawer (280-420px, collapsible)"]
    Right --> R1["Contextual Ask-AI & Safe Markdown Narrative (Clickable Citations, Sticky Composer)"]
    Right --> R2["Line Annotations Thread (Create / Edit / Resolve / Anchor Status)"]
    Right --> R3["Git Line History & Graph Evidence Inspector"]
```

---

## 5. Core User Journey & Interactive State Transitions (Mermaid)

```mermaid
stateDiagram-v2
    [*] --> EmptyWorkspace: No repo loaded
    EmptyWorkspace --> Indexing: Import local path / Git URL
    Indexing --> IndexingError: Invalid path / traversal / cancelled
    IndexingError --> Indexing: Retry
    Indexing --> ReadyOverview: Index ready (symbols + overview)

    ReadyOverview --> TracingGoal: Submit NL reading goal
    TracingGoal --> ReadyTrace: Verified trace graph rendered
    TracingGoal --> EmptyResults: No grounded symbols found

    ReadyTrace --> ReadingCode: Click graph node / citation / Cmd+P
    ReadingCode --> PeekCandidates: Go to Definition (>1 match)
    PeekCandidates --> ReadingCode: Select candidate (push History + Trail)
    ReadingCode --> SelectionQA: Highlight lines -> Ask AI / Annotate
    SelectionQA --> ReadyTrace: Click AI citation -> sync graph + reader
```

---

## 6. Required Interactive & Accessibility States
Every data-backed panel must explicitly render:
- `Idle / Empty` (clear onboarding CTA without fake sample results)
- `Loading / Progress` (real staged phase + processed file count + Cancel button)
- `Success` (live interactive state)
- `No Results` (empty search / zero references with recovery hints)
- `Error / Cancelled` (explicit reason + Retry action)
- Full keyboard support (`Cmd/Ctrl+P`, `Cmd/Ctrl+Shift+F`, `Alt+Left/Right` history, `Esc` dismiss, `Tab` focus rings).

## 7. Product Homepage Direction

The static homepage uses an editorial field-notes structure: warm paper canvas, deep pine feature panels, mint source evidence, and a restrained amber thread accent. Lead with the reading practice, then show the evidence model, real repository case notes, actual workbench screenshots, and a copyable install path. Distinguish illustrative diagrams from captured product UI. Parser counts must describe the inspected checkout and parser-visible static imports, not runtime behavior. Keep English and Chinese content, color theme switching, mobile navigation, and visible keyboard focus in parity.

## Explorer and analysis panels

The repository explorer uses 26 px rows with 16 px indentation guides. Directory chevrons indicate expansion and file marks distinguish languages. A left accent and tinted row identify the open file. Filter matches retain their ancestors. The right composer groups the selection, question, model picker and submit action. Ctrl/Cmd+Enter submits a question. The file palette reserves the right column for paths.

## Reading a call graph

Archify's [main-path and branch guidance](https://github.com/tt-a1i/archify) informed the distinction between a numbered route and parallel calls. [React Flow controls](https://reactflow.dev/api-reference/components/controls) informed the separation of viewport controls from graph scope. The implementation keeps the existing SVG and ELK worker.

The top row controls the subgraph. The footer explains edge direction or the active call site and provides zoom controls. Attach source navigation to the entire link with a generous hit area. Keep neighboring branches visible until hover or focus. Number the model path only. Dash inferred and unverified edges. Workspace expansion temporarily hides other panels without unmounting them.

The Guide tab pairs a compact ordered list with one observation prompt, editable question and glossary. Show the exact source file and line at each step. Position in the list describes the current location, not mastery.

## Workbench appearance and responsive panels

The half-circle menu controls Clew independently of the DSH shell. Host mode follows DSH. Paper uses warm neutrals, Sakura uses a rose and lavender light palette, Fjord pairs blue-gray surfaces with cool accents, and Graphite uses charcoal and amber. The palettes take inspiration from [Nord](https://www.nordtheme.com/docs/colors-and-palettes) and [Catppuccin](https://catppuccin.com/palette/). Each palette supplies surface, border, text, syntax and edge tokens. The host navigation keeps its own appearance.

Inspired by [VS Code layout controls](https://code.visualstudio.com/docs/configure/custom-layout), two persistent toolbar icons show which sides are open. ResizeObserver measures the Clew container. At 1040 px and above both panels can dock. From 740 to 1039 px only one docks. Below 740 px the active drawer overlays the reader. Keep a 440 px minimum reading area when docked. Collapsing hides the panel while keeping its tree filters, selected tab and drafts mounted.

The Flow view puts an action and function name above a short explanation. The location opens the precise excerpt line. A function may appear in multiple steps. Graph views retain actual edges and show a compact description on each node when available.

## M14 · 对话驱动的工作区

右栏为唯一 AI 输入区。顶部保留仓库、检索、视图和偏好设置。紧凑布局默认打开对话。选区操作和轨迹操作可聚焦或填入同一个输入框。问题靠右显示，回答预览带真实阶段和源码引用。图面只显示动作标题和源码位置数量，当前阶段的解释、函数与行号在图下显示。滚轮缩放，拖拽空白区平移。笔记在代码行末展示摘要，在右栏显示锚定源码、作者标识和状态。

## M15 · 阅读字号与笔记

默认源码、问答、笔记 15px。全局阅读字号范围 13–20px。虚拟行高取字号的 1.75 倍向上取整，对照视图使用相同行高。行号与文件树按 13–16px 调整。笔记以最近更新时间排序，顶部保留文件、状态、搜索与导出，卡片包含完整相对路径、摘录和回复。窄屏允许操作栏换行。

## 渐进导入

连接时显示阶段，接收时显示 Git 报告的对象数，扫描时只显示已发现文件数。扫描后关闭模态框，在顶部展示阶段、计数、可读状态与取消操作。未知总量不显示百分比。下载失败提示检查 DSH 网络和本地目录备选方案。

## 专题导读

学习任务优先显示完整导读，暂时收起文件树。模块按首次出现排序，步骤编号对应模型的阅读顺序。点击模块、阶段、时序消息或调用点后切入分屏。调用图以局部关系为默认视图，虚线表示推断，可切换全图。源码同时展示定义范围和关键行。无前驱关系时不补时序。图谱可全屏，Esc 恢复。

## M18 · Long-form reading

Keep the selection removable and model visible beside the composer. Keep prior questions and answers together, with retrieval statistics behind a disclosure. The bell shows unread activity for the active repository. Require confirmation to clear history and name the data that survives.

Use an expanding field for short questions. Transfer the selection and text into a modal for longer input. Enter sends only in compact mode outside composition. Esc returns to the rail. Markdown notes use the same expansion pattern with an adjacent live preview when space permits. Keep wide tables horizontally scrollable within the preview.

### Reading surfaces
Ink uses deep teal surfaces and mint links. Reader typography follows the size menu. Each open line comment reserves a second virtual row below the original line. A line number remains a source coordinate. Use Annotations for discussions and Notebook for long-form writing.

## Atlas

The wheel starts with side panels hidden. Arcs carry module labels. Ticks indicate file density. A terminal dot marks each import target. Selection widens the focused sector and dims unrelated routes. Show visible and total counts above the wheel. Keep the full list available alongside it, or below in narrow containers. Returning from source keeps the selection and search within the current repository. A selected evidence row can seed the existing question composer.
