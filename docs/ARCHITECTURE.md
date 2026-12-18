# ARCHITECTURE.md — Clew System Architecture

> **Clew** — _Find your way through complex codebases._ / _循着线索，读懂复杂源码。_

## 1. Architectural Principles

1. **Hexagonal Layering**: Pure core understanding engine (`@clew/engine`) and shared Zod contracts (`@clew/shared`) have zero dependency on DeepSeek Harness (`cordis`), React, or browser APIs.
2. **Reuse the Harness**: Clew never implements its own LLM gateway, model credentials, or agent loop; it composes `ctx.agents`, `ctx.tools`, `ctx.skills`, `ctx.storageDomain`, `ctx.connection`, and `ctx.slots`.
3. **Strict Read-Only & Untrusted Data Boundary**: Clew never edits files or executes scripts inside user repositories. All paths undergo traversal + `realpath` symlink-escape checks; source snippets are treated strictly as untrusted data.
4. **Deterministic-First + Reverse Verification**: Tree-sitter WASM + `ripgrep` perform deterministic indexing, navigation, and subgraph retrieval; every LLM-proposed trace edge is verified against immutable source hashes before presentation.

---

## 2. System Context Diagram

```mermaid
flowchart LR
    User(["Developer / Reader"]) -->|Web UI & Keyboard| DSHWeb["DeepSeek Harness Web Shell\n(dsh-web-frontend + Slots + Theme)"]
    DSHWeb <-->|Authenticated RPC + SSE\n/api/clew/*| ClewHost["Clew DSH Plugin Host\n(@clew/dsh-plugin)"]

    ClewHost -->|Pure Engine Calls| ClewEngine["Clew Core Engine\n(@clew/engine + web-tree-sitter WASM + rg)"]
    ClewHost -->|Durable Metadata\nZod-Validated| DSHStorage["DSH Storage Domain\n(ctx.storageDomain)"]
    ClewHost -->|Agent Turns & Skills| DSHAgent["DSH Agent Runtime\n(ctx.agents / ctx.tools / ctx.skills)"]

    ClewEngine -->|Read-Only Access\nPath + Symlink Guard| LocalRepo[("Imported Local / Cloned Git Repo\n(Python / C / C++ / Go / Rust / TS/JS)")]
    ClewEngine -->|Bounded Disposable Cache| DiskCache[("Local Symbol & AST Cache\n(repoRoot + parserVersion)")]
```

---

## 3. Hexagonal Module Dependency & Multi-Language Parser Extension

```mermaid
flowchart TB
    subgraph Client["Browser Client (@clew/dsh-plugin/client)"]
        UI["ClewWorkbench React UI\n(3-Col Layout + Virtualized Reader + Ask AI)"]
        Worker["ELK Graph Layout Web Worker\n(Same-Origin Asset)"]
        UI <-->|PostMessage Graph DTO| Worker
    end

    subgraph Plugin["DSH Host Adapter (@clew/dsh-plugin)"]
        Host["Cordis Plugin Entry\n(RPC / SSE / Slot / Tool / Skill Registration)"]
        AppSvc["Application Services\n(RepoService, JobQueue, TraceService, AnnotationService)"]
        AgentBridge["DSH Agent & Skill Bridge\n(Normalized Sequenced Events)"]
        StorageAdapter["Storage & Cache Adapter\n(ctx.storageDomain + Disk Cache)"]
        Host --> AppSvc
        AppSvc --> AgentBridge
        AppSvc --> StorageAdapter
    end

    subgraph Engine["Host-Agnostic Core (@clew/engine)"]
        Scanner["RepoScanner (.gitignore / .clewignore / binary guard)"]
        ParserReg["Pluggable LanguageParser Registry"]
        WasmParsers["WASM Tree-sitter Parsers\n(Py / C / C++ / Go / Rust / TS / JS)"]
        RgFallback["Ripgrep Text & Word-Boundary Fallback"]
        Nav["Zero-Config Navigation\n(Go-to-Def / Find-Refs / Peek / Git Line Context)"]
        Graph["Subgraph Retriever & Token Budget Trimmer"]
        Verifier["Reverse Source-Line Evidence Verifier & Dedupe"]

        Scanner --> ParserReg
        ParserReg --> WasmParsers
        ParserReg --> RgFallback
        WasmParsers --> Nav
        RgFallback --> Nav
        Nav --> Graph
        Graph --> Verifier
    end

    subgraph Shared["Shared Contracts (@clew/shared)"]
        Contracts["Zod Schemas, Error Codes, Event Protocol, Path Guards"]
    end

    Client <-->|IPC / SSE| Host
    Plugin --> Engine
    Plugin --> Shared
    Engine --> Shared
    Client --> Shared
```

---

## 4. Core Execution Sequence (Reading Goal -> Trace Graph -> Verified UI)

```mermaid
sequenceDiagram
    actor U as User
    participant UI as Clew Client UI
    participant Host as Clew Host (RPC/SSE)
    participant Eng as @clew/engine
    participant Agent as DSH Agent + Runtime Skill

    U->>UI: Submit reading goal ("How does request scheduling work?")
    UI->>Host: RPC clew/trace/start (repoId, goal, focusSymbol)
    Host-->>UI: { jobId, correlationId }
    Host->>Eng: Deterministic scan/index check + entry symbol retrieval
    Eng-->>Host: Candidate subgraph + Token-budgeted context packet
    Host-->>UI: SSE progress (stage: retrieving, filesRead, cacheHit)

    Host->>Agent: ctx.agents.create + followup (invoke clew-implementation-trace skill)
    loop Skill-driven deterministic tool calls
        Agent->>Host: Tool call (clew_expand_subgraph / clew_read_span)
        Host->>Eng: Execute bounded AST/rg lookup
        Eng-->>Host: Verified source spans
        Agent-->>Host: agent/assistant-stream chunks
        Host-->>UI: Normalized SSE delta (seq, correlationId)
    end
    Agent-->>Host: turn/end (structured trace proposal)

    Host->>Eng: verifyTraceProposal(snapshotHash, proposal)
    Eng-->>Host: Verified TraceGraph (source_verified_call / static_dependency / inferred_dynamic / dataflow / unverified)
    Host->>Host: Persist summary in ctx.storageDomain
    Host-->>UI: SSE trace_ready (verified TraceGraph)
    UI->>UI: Run ELK layout in Web Worker & sync code reader highlight
```

---

## 5. Background Job State Machine & Cache/Data Flow

```mermaid
stateDiagram-v2
    [*] --> Queued: Enqueue scan/index/trace job
    Queued --> Scanning: Acquire repo lock & respect .gitignore
    Queued --> Downloading: Remote Git
    Downloading --> Downloading: Transient retry
    Downloading --> Failed
    Downloading --> Cancelled
    Downloading --> Scanning
    Scanning --> Parsing: Publish read-only tree
    Parsing --> Indexing: Merge in scan order
    Parsing --> Cancelled
    Parsing --> Failed
    Indexing --> Ready: Persist manifest & update disk cache
    Scanning --> Cancelled: User cancel / AbortSignal
    Indexing --> Cancelled: User cancel / AbortSignal
    Scanning --> Failed: Path guard / I/O error
    Indexing --> Failed: Fatal parser error
    Failed --> Queued: User retry
    Cancelled --> Queued: User retry
```

### Storage Split Summary

- **`ctx.storageDomain` (Durable User State)**: Imported repo metadata, saved reading paths, exploration trails, line annotations (with anchor commit/hash), user settings, and compact trace history.
- **Disposable Local Disk Cache (`$DSH_HOME/cache/clew/`)**: Per-file parsed symbol tables, import graphs, and AST line maps keyed by `(repoRoot, parserVersion)`. Recheck content hashes when HEAD or the dirty fingerprint changes. Rebuild invalid JSONL snapshots. See [progressive imports](LARGE-REPOSITORIES.md).

## Intelligent reading workflow

See [AI reading design](AI-READING.md) for retrieval planning, evidence validation and the shared Q&A graph.

## Clew language selection

The web client uses the host locale until a user selects English or simplified Chinese. The plugin stores the validated preference in the active DSH profile through `language/get` and `language/set` in the global storage domain. A failed save leaves a session override and a visible warning. DSH shell labels remain host-controlled.

Each `trace/run` and `qa/ask` takes an optional `language` validated by the shared schema. The request snapshots the display language. Trace cache keys include it. Selection questions bypass the cache. Retrieval still preserves exact identifiers. The evidence prompt requests localized claim text while retaining paths, JSON keys and citation coordinates. Older callers omitting the field follow the question language for model output. Static fallback summaries use the explicit locale. Stored notes and previous answers keep their original text.

### Precise source selections

The main reader normalizes a browser Range into one-based lines and optional zero-based UTF-16 columns with an exclusive end. Token wrappers, gutter labels and pins do not contribute to column offsets. The host validates the coordinates, reads the indexed source, checks both boundary lines and derives the exact numbered excerpt. The selected text gets priority over surrounding whole lines in the existing context budget. Model outputs still require line-based citation verification. Without columns, the existing whole-line behavior applies. Annotations stay line-based.

## Graph views and guided reading

### Static code dependency map

The **Code dependencies** view is separate from the AI-authored logic walkthrough. It groups indexed files by directory, aggregates parser-resolved static imports into module edges, and exposes up to five line-level import records per edge plus a bounded file list per module. Selecting evidence opens the read-only source reader at that location. Unresolved imports are counted so a missing edge is not mistaken for proof of no dependency. The map does not claim runtime order, data flow, or business architecture.

This follows Archify Code Analysis' useful workbench pattern: a module-level Atlas view paired with source-backed findings and navigation. Clew currently borrows the separation between graph and evidence inspector, but uses its own parser facts and directory grouping; it does not yet implement Archify's explicit module rules, cycle/coupling diagnostics, or finding overlays.

The client projects an immutable trace into All, Neighbors or Path before ELK layout. A search keeps one-hop context. The SVG renderer rounds the worker's orthogonal bends and retains original endpoints. Larger results (over six nodes) initially show an available model path, then a direct neighborhood when possible. All remains accessible. Scope affects presentation only.

Repository tours use the indexed root README and deduplicated overview candidates, up to six files. The call tour chooses a continuous run of source-verified calls from the selected model path or a bounded static walk when no eligible path edge exists. It alternates definition and call-site locations, stops at cycles and caps the tour at nine stops. Reading suggestions are local. Only explicit submission invokes existing DSH analysis. Navigation reuses the reader, graph selection and exploration trail.

## Logic walkthrough and appearance

The existing DSH analysis request includes indexed symbol names and numbered excerpts. It asks for ordered descriptions independently of the directed call path. The host validates each optional step against a bounded schema, a supplied symbol excerpt and a non-empty numbered line. Location validation does not establish semantic truth. The client labels AI interpretations, never adds edges from their order, and falls back to verified static call sites when steps are unavailable.

The DSH global storage domain holds a validated theme identifier. Only built-in palettes can be selected. The client stores panel geometry and visibility in a local reducer, with separate state for wide and single-panel layouts. Dismissing a narrow drawer does not remove the assistant or explorer from the React tree.

## M14 · 从对话到流程和笔记

```mermaid
flowchart LR
  Chat[右栏对话] --> Scope{有选区}
  Scope -->|有| QA[qa/ask]
  Scope -->|无| Repo[trace/run]
  QA --> Trace[TraceService]
  Repo --> Trace
  Trace --> DSH[DSH restricted agent]
  DSH --> Check[Zod 与片段行校验]
  Check --> Preview[请求内逐条预览]
  Check --> Intent{最终意图}
  Intent -->|explain| Answer[解释与引用]
  Intent -->|flow| DAG[流程阶段与依赖]
  Intent -->|annotate| Draft[带引用的建议]
  Draft -->|用户保存| Notes[DSH 笔记]
```

浏览器在现有 RPC 上声明接受 NDJSON。每个请求携带独立的阶段、已完成要点和最终 RPC 结果。非流式调用仍返回 JSON。推理帧、检索计划和未完成的 JSON 不进入预览。客户端按请求代次隔离仓库切换前的结果。最近三轮问答参与检索与解释，仓库级缓存包含历史。缺失有效阶段的流程不缓存。

流程使用独立于静态调用边的有向图。每个阶段指向带行号的符号片段，可附加五处位置。只保留指向前序有效阶段的依赖，删除无效阶段后重映射索引，禁止补连、环和重复边。阶段依赖属于模型解读，行号校验仅说明引用在输入片段内。解释和笔记请求保留已打开的流程。模型没有笔记写权限，只有用户点击保存才调用 annotations/create。

## M15 · 阅读状态与笔记

```mermaid
flowchart LR
  View[CodeReader] -->|可见位置| Reading[useReading]
  Reading -->|按仓库防抖| RPC[reading/position]
  RPC --> Index[ProjectService 校验索引与行数]
  Index --> Store[DSH positions]
  Store -->|repo/list + reading/get| Reading
  Reading -->|字号和行高| View
  Notes[NotesPanel] -->|保存成功后更新| Service[AnnotationService]
  Notes --> Filter[filterNotes]
  Filter --> Download[本地 Markdown]
```

字号存入 DSH 全局配置。最近阅读位置单独按仓库保存，记录文件、行号和时间。会话中按文件记忆切换位置。索引对象通过弱引用关联文件总行数，复用读取结果，重新索引后重新计算。Markdown 下载在浏览器完成，正文、路径和源码使用长于内容中反引号串的围栏。详见 [M15](READER-UX.md)。

## M17 · Topic study

```mermaid
flowchart LR
  Ask[Chat] --> Plan[DSH topic plan]
  Plan --> Retrieval[Engine symbol and call retrieval]
  Retrieval --> Context[Bounded code windows]
  Context --> Lesson[DSH guided claims]
  Lesson --> Verify[Anchor and dependency checks]
  Verify --> Map[Modules, flow and sequence]
  Retrieval --> Calls[Checked and inferred calls]
  Map --> Reader[Read-only range and key line]
  Calls --> Reader
```

[Topic study design and evidence limits](TOPIC-STUDY.md). The existing streaming analysis endpoints carry the lesson. No model-generated edge can promote a call to verified status.

## M18 · Repository reading history

The annotations table remains the source of truth for Markdown text and replies. Rendering and export happen in the client. The renderer drops HTML, replaces images with alt text and permits only explicit HTTP(S) links. Export fences source and metadata and conservatively fences entries containing HTML, image syntax or suspicious protocols.

```mermaid
flowchart LR
  A[Web question with remember enabled] --> B[Trace or QA completion]
  B --> J[JournalService]
  N[Annotation save or reply] --> J
  J --> K[DSH journals KV by repoId]
  K --> G[journal/get]
  G --> U[useJournal]
  U --> R[Local analysis replay]
  U --> C[journal/read or journal/clear]
  C --> J
```

A serialized read-modify-write updates each bounded journal under Zod validation. The latest 20 completed exchanges include source evidence, paths and diagrams. The latest 50 notices hold read state and target IDs. Targets can expire independently. Clearing a journal leaves annotations intact. A failed history write does not discard the returned answer. Transient progress and unsent input stay out of storage. The client keeps replay separate from model context, which uses at most three recent exchanges from the current session. Replayed locations refer to the original analysis and may drift after a repository update.

### Learning notebooks

The DSH books table holds a revisioned Markdown collection per repository. The host serializes writes and rejects stale revisions. Drafts survive repository changes in the mounted workbench. Fragment links carry a relative path and a bounded line range. The reader applies the existing filesystem checks on navigation. Links follow line numbers in the current checkout and can drift after updates.

## Repository Atlas

```mermaid
flowchart LR
  Scanner --> Facts[Parser facts and package markers]
  Facts --> Index[RepositoryIndex]
  Index --> Engine[Group sources and resolve imports]
  Engine --> Graph[Weighted links and findings]
  Graph --> Host[AtlasService snapshot]
  Host --> RPC[DSH connection]
  Host --> Tool[clew_atlas]
  RPC --> Wheel[SVG wheel and paged inspector]
  Wheel --> Reader[Source and question draft]
```

Shared schemas validate compact overview tuples and 30-row evidence pages. The engine retains file and package targets separately. The host memoizes per immutable index with a WeakMap. `repo/atlas` returns array indices local to its snapshot. `repo/atlas-page` uses stable module IDs and an ordered pair encoded as JSON for an edge. The old `repo/architecture-map` route remains available.

The DSH runtime overview skill can call `clew_atlas` with modules, links, files or imports. The isolated analysis agent retains its existing tool restrictions. It receives bounded source excerpts from the host. The client only prepares a draft and waits for the reader to submit it. See [scope, evidence and examples](ATLAS.md).

## Guided reading

Guided reading joins verified file locations to the existing logical steps, explicit input edges and structural uses. Source previews use the existing indexed file reader. A changed line keeps the original excerpt visible. The client sends a step number and optional mark through journal/checkpoint. The host validates the index against the saved exchange and serializes changes before returning the checkpoint. Storage stays bounded by the existing 20-exchange history. Clearing or evicting an exchange also removes its progress.
