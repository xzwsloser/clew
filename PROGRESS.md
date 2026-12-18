# PROGRESS.md — Session Recovery & Live Status

## 2026-12-18 · M30 专题回顾

按当前仓库已保存的专题搜索步骤、模块、源码路径和符号，可筛选待复习并直接进入精读。79 项测试、类型检查、Lint、构建通过。7b870ef 的 CI 和 Pages 已通过，安装文档和官网脚本在线内容已核对。

## 2026-12-18 · M29 Agent 安装

README、插件包和官网可直接复制安装提示词。根目录 INSTALL.md 面向安装助手，包含路径选择、已有安装与验证。使用 /tmp 下独立 DSH_HOME，从 GitHub 克隆 5f0041e 后完整安装，验证健康接口。卸载后验证按预期失败，重新链接后通过。Node 26.15.0、pnpm 12.15.0、DSH 0.2.1-rc.5。

## 2026-12-18 · M28 精读

增加按步骤精读、当前源码对照、分支与调用点、选区提问及专题阅读进度。已通过 78 项测试，含 SSR 与进度 RPC。浏览器宿主不可用，未实测布局。M27 的 Pages 分离部署后已通过并核对线上文件。

## 2026-12-18 · Pages 部署

35e5636 的 CI 通过。Pages 运行 50086370564 上传成功约 250 毫秒后查询到零个产物，后续 API 确认 github-pages 存在且未过期。将上传和部署分为两个有依赖关系的任务，让部署可独立重试。只有部署任务需要 Pages 写权限。

## 2026-12-17 · M27 官网实测案例

首页 OpenPI 图由 `node docs/validation/export-openpi.mjs <OpenPI 根目录>` 生成，复用引擎与客户端环图布局。图中 11 个模块目录与 15 条依赖的导入行已对照固定版本检查。六个案例链接到指定版本的源码，Kubernetes 明示部分索引。检查了 91 个中英翻译键、站内锚点、本地资源和 SVG 导出效果。完整网页仍待浏览器走查。

## 2026-12-17 · M26 Atlas

主分支 cdd60fb 加入分组、导入解析和分页服务，adaea9e 接入交互图，96a71b9 改进中英文专题检索和选区提问，6208fd0 增加 DSH 原生工具。见 [代码入口和实测](docs/ATLAS.md)。75 个测试通过。隔离 DSH 的六组 RPC 路径已验证，Kubernetes 达到 25,000 文件上限。首轮 SSH 等待期间另一次推送超时，原推送随后成功。浏览器宿主不可用，改做 SSR 与真实插件接口验收。没有验证实时模型、浏览器布局和插件市场发布。

## 2026-12-17 · M25 官网项目实读案例与视觉重设计

重写 GitHub Pages 首页：编辑式深松绿/暖纸视觉、源码阅读工作流、OpenPI π0.5 / OpenVLA / Kubernetes / vLLM 实读札记、中英切换、主题切换与复制安装命令。样例数字标明来自本地检出、仅代表解析器可见源码的静态导入，不等价于运行时架构；页面也说明 Qwen3-VL 与 DeepSeek-V3 的本地样本边界。静态站点 HTTP 200，91 个唯一翻译键、页内锚点和本地资源路径检查无缺失，`node --check website/app.js` 通过。浏览器预览宿主不可用，暂未进行真实截图走查。

## 2026-12-17 · M24

书页 C 标志已同步到插件、README 和介绍页。运行 sh assets/brand/export.sh 可重新导出。68 项测试、类型检查、Lint、构建和打包预检通过。

## 2026-12-17 · M23

中英文 README、包说明、帮助和首页已更新。第三次 vLLM 实测见 docs/UI-REVIEW.md。68 项测试、构建与 npm pack 预检通过，未上架。

## 2026-12-17 · M22

架构节点展示内部职责与数据，单列布局等结构依赖，允许从模块与待查问题继续追问。vLLM 实测仍需人工核对后端边界。

## 2026-12-17 · M21

逐行注释、提问快捷方式和墨绿主题已完成，66 项测试、类型、Lint、构建通过。

## 2026-12-17 · M20

独立 Markdown 学习笔记，仓库内源码链接、报告插入和并发保存保护。浏览器已从预览跳回 block_table.cpp 第 63 行。

## 2026-12-17 · M19

按职责聚合专题架构，学习报告保留解释、关键行与观察提示。64 项测试及类型、Lint、构建通过。详见 docs/TOPIC-STUDY.md。

## 2026-12-14 · M18 阅读记录（基于 e5ca225）

- 右栏支持 Markdown 编辑、预览、回复与导出。DSH journals 按仓库保存最近 20 轮问答和 50 条通知，支持已读、回看与清空。
- typecheck、lint、63 项测试及 build 通过。实际 vLLM 回看、隔离环境通知和清空记录验证见 docs/UI-REVIEW.md。清空后首次定位笔记标签超时，重载及独立复测通过。

## 2026-12-14 · M17 专题导读（基于 bf71825）

- 设计与证据边界见 docs/TOPIC-STUDY.md，截图及验收见 docs/UI-REVIEW.md。新增专题检索、长函数关键窗口、模块导读、流程 DAG、调用邻域与时序视图。
- 真实 DSH + DeepSeek Flash 中英文走查。定位冲突导致英文只保留一个步骤，已统一讲解和节点的锚点。调用图从全量适配改为局部默认。最后中文实测 5 个模块、6 步、6 条交互。
- 类型检查、Lint、59 项测试及构建通过。完整的运行时顺序和具体后端分派仍需读者核对。

## 2026-12-14 · M16 大仓库渐进导入（基于 84b12b6）

- 设计与数据见 docs/LARGE-REPOSITORIES.md。Git 断连与索引耗时分别处理。独立 DSH 未继承终端代理，90 秒超时自动重试，给服务加 GitHub 专用运行时代理后验证通过。
- 本机 DSH 已实际导入 vLLM 4e2e45f。两种语言与主题可在索引期间读文件，下载取消、热建复测通过。类型检查、Lint、51 项测试及构建通过。尚不支持 Git 断点续传，完整索引仍常驻内存。

## 2026-12-14 · M15 阅读与笔记（基于 ac7de3b）

- 从实际走查整理需求与验收标准，见 docs/READER-UX.md。调整代码、对照、笔记与文件树字号，支持 DSH 记忆字号、按仓库续读和会话内标签位置。
- 笔记面板拆分，按文件和状态组合搜索，可导出筛选结果。隔离选区草稿，失败保留，删除二次确认。
- 首次刷新测试发现默认选择列表首项，修复为优先最近阅读仓库。中英文浏览器复测可回到跨页位置。模拟保存请求失败后重试成功。47 项测试、类型检查、Lint 和构建通过。本机 DSH 已启动并验证帮助。

## 2026-12-13 · M14 对话驱动的流程与笔记（基于 9fb85d9）

- 单一右栏对话支持仓库与选区、真实分析阶段、按引用行核对的回答预览。流程、解释、笔记建议使用同一 DSH 代理和语言偏好。
- 图面改为阶段 DAG。主位置与附加位置从请求片段解析，支持分支、汇合和点击跳转。AI 笔记用户确认后写入 DSH，显示行旁摘要和锚定代码。
- 验收时发现移除顶部输入框导致仓库选择器被 CSS 隐藏，已修复。一次生成识别为流程却没有有效阶段，已统一文件行号协议并停止缓存空流程。英文引擎示例出现过无效引用，当前独立过滤不合格的要点并提示，全部不合格时仍回退。
- typecheck、lint、45 项测试与 build 通过。本机 DSH Web 已重启，中文帮助及主题菜单已加载。浏览器验收记录见 docs/UI-REVIEW.md。

## 2026-12-13 · M13 逻辑流程、主题和紧凑布局（基于 bfa331d）

- 追踪与选区问答共用逻辑步骤契约，宿主校验片段和引用行，逻辑顺序与静态边保持独立。已验证同一函数多步骤与跨文件跳转。
- 主题跟随宿主或选用暖纸、樱花、峡湾、石墨，保存在 DSH 配置。侧栏按 Clew 宽度调整，收起保留草稿。中英文 README 使用最新截图。
- 隔离环境使用真实 DeepSeek Flash 在账户示例及 Clew 引擎上验证，39 项测试通过。验收见 docs/UI-REVIEW.md。

## 2026-12-13 · M12 导读与调用图（基于 36d813e，发布目标 main）

- 新增本地导读和术语表，按源码证据在定义与调用处之间跳转，保留并列调用的独立分支。提问草稿只填入输入框。参考 Archify 与 React Flow 调整分层、焦点、画布控制和全工作区视图。
- 早期隔离测试遇到进程退出和切换仓库时输入被重置。改用独立用户服务并等待导入完成。宽度检查曾误用调整窗口前的读数，现以展开前的即时宽度作比较。
- 浅色中文和深色英文实测通过，真实 Flash 分别分析账户示例和 Clew 引擎。证据、导读与展开截图见 docs/UI-REVIEW.md。typecheck、lint、35 项测试和构建通过。

## 2026-12-13 · 源码区域提问（develop，基于 29029e4）

- 主阅读器支持拖选任意连续文本，也保留行号与 Shift 连选。选区提问聚焦输入框，解释选区立即发送。问答历史保存范围，批注仍按行定位。宿主从已索引文件重建片段，越界拒绝。
- 已验证 Chromium 单行局部与跨行反向拖选、行选、输入框焦点和高亮，真实 Flash 解释 readProfile(id)。跨行测试初版将点号偏移误写为 25，核对原始字符串后更正为 24。

## 2026-12-17 · 静态源码依赖图（main）

- 对照 Archify Code Analysis：它先提取源码事实，再按配置/包边界/目录层级汇总模块依赖，并把模块图、诊断和行号证据放在同一工作台。Clew 新增独立“源码依赖图”，与 AI 学习流程图区分；仅将 Tree-sitter 已解析的静态导入标为边，模块与边均可选中，侧栏可跳到源文件/导入行。明确显示已解析与未解析导入数，避免把静态依赖误读为运行时顺序。
- 新增 Go module import 路径解析与 Python `src/`、相对 package 初始化文件解析。边最多保留 5 个可点击证据，计数基于全部导入。当前模块边界采用路径分组启发式，未复刻 Archify 的配置文件、耦合诊断与 Atlas 叠加层。
- 样例：OpenVLA（106 文件、16 模块、34 条模块边、135 个已解析导入）；OpenPI π0.5（139 文件、22 模块、21 条模块边、143 个已解析导入）。Kubernetes（25,000 文件、106 模块、253 条模块边、11,208 个已解析导入）。首次真实仓库尝试发现 `go.mod` 被扫描器正确排除在源文件索引之外，需从安全仓库根路径单独读取模块声明；修复后 Go module 内部路径可以定位到源码。Qwen3-VL 的模型主体依赖外部 Transformers，仓库自身目录主要是评测/微调工具，因此本图不声称呈现模型内部实现。DeepSeek-V3 本地快照仅 18 个可索引文件。
- 回归：`pnpm test -- packages/engine/tests/parser-index.test.ts packages/engine/tests/graph-verifier.test.ts`（69 项通过）；共享、engine 构建与插件 typecheck 通过。真实浏览器验收环境不可用（CUA 报 browser access host unavailable），因此 UI 暂未截图验收。

## 2026-12-13 · M11 双语工作台（develop，基于 61f8fd6）

- 已接入 DSH 配置域保存语言，追踪与问答携带语言，缓存分离。双语帮助见 HELP.md。新图标采用 GPT Image 原创像素狐狸。设计依据见 DESIGN.md。
- 隔离 DSH 测试时，启动日志有时只出现代理警告，未能读取访问地址。改用 Node 等待带端口的启动地址出现后再连接。真实 Flash 在中文模式对英文追踪和追问均返回中文。最终版重新验证浅色中文和深色英文的语言持久化、帮助、查找、视图与文件树。截图见 docs/UI-REVIEW.md。
- typecheck、lint、29 项测试、build 通过。本机 127.0.0.1:18765 重启后已在浏览器验证中文帮助。历史回答、源码和宿主界面不参与翻译。

## 2026-12-13 · M10 AI reading (develop, base 95d647b)

- 继承已有检索、验证、分页、Git 刷新等工作区改动，见 docs/AI-READING.md。基线沙箱外 19/20，旧索引文件检测失败，现已修复。
- 隔离 DSH 0.2.1-rc.5 暴露模型未绑定问题，已接入 agentDefaultModel。真实接口的三次诊断分别为默认环境、去掉代理、仅观察请求状态。模型列表成功，消息均报 TRANSPORT，第三次仅观察到 GET 200，未观察到消息 POST。停止对外重试，保留可导航静态结果。
- 核对 dsh-llm UserMessage 和临时 session 日志，发现 Clew followup 缺少 role 和 id，宿主附加消息则有这两个字段。修正生产消息契约并单独做离线回归。后续真实 Flash 端到端验收通过，详见下条。
- models/list 读取宿主模型，选择仅当前工作台有效。隔离 DSH 真实 Flash 已完成示例仓库目标追踪与跨文件追问。修复同源并列调用被模型串为路径时丢弃有效回答的问题。已验证目录筛选、键盘定位、亮暗主题与三个窗口尺寸。

- **Current Version**: `0.1.0`
- **Active Milestone**: M10 — AI reading in progress
- **Active Branch**: `main` / `develop`
- **Last Stable Commit**: `Clew v0.1.0 P0 + P1 release`

## Completed

- Verified workspace `/home/xzw/projects/clew` is clean and empty.
- Verified GitHub SSH access (`xzwsloser`) and empty remote `git@github.com:xzwsloser/clew.git`.
- Probed DeepSeek Harness (`@deepseek-ai/dsh@0.2.1-rc.5`) and Codex CLI (`0.172.0`).
- **M0**: Initialized Git repo (`main` + `develop`), pushed baseline governance docs.
- **M1**: Verified `codex exec` (`gpt-6.2-sol`), installed project skills in `.agents/skills/`, confirmed `web-tree-sitter@0.26.8` + official per-language `.wasm` packages load all 7 P0 languages cleanly with `--ignore-scripts`, and verified DSH `staticModules` & plugin APIs (`docs/AI-TOOLING.md`).
- **M2**: Generated original Clew brand assets (`assets/brand/`), workbench concept (`assets/design/workbench-concept.png`) & landing wireframe (`assets/design/landing-concept.svg`), completed 2 Codex CLI architecture reviews (`docs/discussions/`), authored 5 ADRs (`docs/adr/0001..0005`), `DESIGN.md`, and `docs/ARCHITECTURE.md` (with 4 Mermaid diagrams).
- **M3**: Scaffolded `pnpm` monorepo + CI (`.github/workflows/ci.yml`), `@clew/shared` (browser-safe `./contracts` + Node path/symlink guard), `@clew/engine` skeleton (`language-detector` + `searchWithRipgrep`), and `@clew/dsh-plugin` (`ctx.storageDomain`, `ctx.tools`, `ctx.skills`, `/api/clew/rpc`, `/api/clew/events` SSE, `sidebar.panellist` + `main` slots). Verified end-to-end inside isolated `dsh web` via real browser (`Clew` sidebar & panel rendered, RPC 200, SSE seq 0->1, `persistedPings` 1->2, `ctx.agents` live probe, 0 console/HTTP errors).

- **M4**: Delivered complete host-agnostic `@clew/engine` (scanner with `.gitignore`/`.clewignore`/binary/symlink guards, Git metadata reader, WASM Tree-sitter parsers for Python/C/C++/Go/Rust/TS/TSX/JS + regex fallback, incremental disk cache, 4-tier Go-to-Definition, AST-filtered Find References, overview, bounded subgraph retrieval, token budget trimmer, reverse evidence verifier) and wired `@clew/dsh-plugin` application services, job queue, 7 deterministic tools, 4 runtime skills, and full `/api/clew/rpc` + SSE endpoints.
- **M5 & M6**: Built full 3-column Clew Workbench UI (Web Worker `elkjs` graph canvas with edge confidence filters & zoom/pan, `@tanstack/react-virtual` read-only code reader with XSS-safe multi-language highlighting, outline, Back/Forward history, selection floating toolbar, `Cmd+P` palette, `Cmd+Shift+F` ripgrep search, live Exploration Trail + saved reading paths, line annotations with anchor revalidation, Ask AI with clickable citations, Diagnostics & cache controls, and full EN/ZH dictionaries). Verified live end-to-end inside isolated `dsh web` (`18766`) via real browser (`20` nodes / `30` edges ELK graph, node->code sync, `Ask AI` citations, `Cmd+P`, `Cmd+Shift+F`, Exploration Trail -> Save Reading Path -> page reload persistence, Diagnostics telemetry, `0` console/HTTP 4xx/5xx errors).

- **M7**: Completed multi-language real OSS E2E validation (`docs/validation/E2E-REPORT.md`) across `ripgrep` (`3e85c6c148`, Rust, 221 files, 4,116 symbols), `gin` (`eb4d4b52e5`, Go, 129 files, 1,643 symbols), and `llama.cpp` (`8e23278c7c`, C++/C/Python/TS/JS, 4,737 files, 48,952 symbols) — verifying 5.7x–7.6x warm disk-cache speedup, AST-filtered references, verified trace graphs, restart recovery, and live `dsh web` browser flows with 0 console/HTTP errors. Fixed entry-point / core-module tour noise filtering in `overview.ts` + stale `symbolPick` reset in `CodeReader.tsx`.

- **M8**: Implemented P1 features (`nav/peek` Symbol Peek Card, read-only `git/line-context` commit history integrated into Evidence & Ask AI, Dual-Pane Split Compare & persisted Reading Status tags in `statuses` KV table) with regression tests; completed Round 1 & Round 2 real browser visual reviews across `1280×800`, `1440×900`, `1920×1080`, Dark/Light, EN/ZH; saved verified real screenshots to `docs/screenshots/` and documented fixes + a11y/perf/security audits in `docs/UI-REVIEW.md`.

- **M9**: Passed clean-environment `dsh plugin add` / `list` / `dsh web` / `remove` lifecycle test; authored bilingual `README.md` & `README.zh-CN.md` (with real screenshots), `CHANGELOG.md`, `CONTRIBUTING.md`, `docs/release/DSH-PLUGIN-SUBMISSION.md`; synced `DESIGN.md` & `docs/ARCHITECTURE.md`; built and visually verified GitHub Pages static homepage (`website/` + `.github/workflows/pages.yml`) at desktop (`1440×900`) and mobile (`390×844`) across Dark/Light & EN/ZH (`0` console/HTTP errors, `0` horizontal overflow).

## In Progress

- M10 — see the dated entry above.

## Latest Test Results

- M10 (2026-12-13) · typecheck, lint, 28 tests and build passed. Isolated DSH with intercepted provider SSE serialized three user-role POST requests after the role/id fix. See docs/UI-REVIEW.md.
- `pnpm run build && pnpm run typecheck && pnpm run lint && pnpm run test`: 8 test files, 14 tests passing (`@clew/shared`, `@clew/engine`, `@clew/dsh-plugin`).
- Real OSS E2E Validation (`ripgrep`, `gin`, `llama.cpp`): 100% warm cache hit reuse, 0 console/HTTP errors.
- Round 2 Workbench & Website Browser Verifications: 0 console errors, 0 HTTP 4xx/5xx responses.

## Blockers & Technical Debt

- Live Flash verified on a small TypeScript fixture. Larger repositories and other providers still need evaluation.

## Next Actions

1. Maintain `v0.1.0` on `main` and iterate P2 features (optional local LSP augmentation, multi-repo linking) on `develop`.
