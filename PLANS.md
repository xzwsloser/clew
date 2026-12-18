# PLANS.md — Clew Execution Plan & Milestones
- M30 · 专题回顾和跨专题待复习筛选已实现。
- M29 · Agent 安装入口和隔离环境加载验证通过。
- M28 · 专题精读与进度恢复已实现。
- M27 · 官网展示 OpenPI 可点击依赖图和六个固定版本的代码入口。
- M26 · Atlas 解析、交互环图、DSH 工具和六组固定版本检查已完成。浏览器视觉与交互走查待补。
- M25 · 官网项目实读案例和视觉重设计已实现，待浏览器预览走查。
- M24 · 书页 C 标志和小尺寸导出已完成。
- M23 · 文档、介绍页和插件包信息已更新，未发布到市场。
- M22 · 架构依赖与报告追问已实现。
- M21 · 连续行注释与统一问答已实现。
- M20 · 学习笔记与源码互链已实现。
- M19 · 专题架构与学习报告已实现。

| Milestone | Scope | Key Deliverables | Status |
|---|---|---|---|
| **M0** | Repository Init & Engineering Baseline | Git repo (`main`/`develop`), `AGENTS.md`, `GOALS.md`, `PLANS.md`, `PROGRESS.md`, `docs/TESTING.md` | `done` |
| **M1** | AI Tooling Probe & Zero-Native Deps | `docs/AI-TOOLING.md`, `.agents/skills/`, Codex CLI & image-gen probe, `web-tree-sitter` & DSH SDK verification | `done` |
| **M2** | Brand Assets, Design & Architecture | `assets/brand/`, `assets/design/`, `docs/discussions/*`, `docs/adr/*`, `DESIGN.md`, `docs/ARCHITECTURE.md` (with Mermaid) | `done` |
| **M3** | Monorepo & Minimal Native DSH Plugin | `pnpm` workspace, CI, `@clew/shared`, `@clew/engine` skeleton, `@clew/dsh-plugin` verified in `dsh web` | `done` |
| **M4** | Multi-Language Engine & Runtime Skills | Scanner, WASM Tree-sitter parsers, symbol index, Go-to-Def/Find-Refs, overview, jobs, graph retrieval, evidence verifier, runtime skills | `done` |
| **M5** | Core Interactive Workbench UI | 3-column layout, Worker ELK graph, virtualized read-only reader, command palette, global search, exploration trail, Ask AI | `done` |
| **M6** | Annotations, Caching & Diagnostics | Line-level annotations, path persistence, token budget & cache reuse, incremental indexing base, diagnostics view | `done` |
| **M7** | Real Multi-Language E2E Validation | E2E validation across >=2 real OSS repos (Python/C++ + Go/Rust/C), pinned SHAs, bug fixes, `docs/validation/` | `done` |
| **M8** | Polish, Visual Review & High-Value P1 | Two-round Impeccable + browser review (`docs/UI-REVIEW.md`), accessibility/perf/security audits, selected P1 features | `done` |
| **M9** | Release & GitHub Pages Homepage | Full test suite, clean install/uninstall test, bilingual `README`, `CHANGELOG.md`, `docs/release/`, `website/` + Pages workflow | `done` |

## M10 · AI 源码阅读（进行中）

[评审、模块设计与验收](docs/AI-READING.md)。先合并目标追踪和问答证据，再验证图、源码与批注联动。

已完成模型目录、当前工作台选模、资源管理器和对话框改造。真实 Flash 小仓库回归通过。下一步评估大型仓库入口召回。

## M11 · 双语工作台与帮助（已完成）

- 中英文切换、模型回答语言、按语言隔离追踪缓存、双语帮助与 F1 快捷键。
- 简化欢迎页、工具栏和源码选区操作。上线像素风阅读狐狸图标。验收截图见 docs/UI-REVIEW.md。

## M12 · 新手导读和调用图（已完成）

- 仓库导读、候选入口、调用逐步阅读、术语表、可编辑问答草稿。
- 全图、上下游和主链三种视角，搜索保留相邻节点，图可占满工作区并跳回源码。
- 中英文帮助、真实浏览器截图和回归测试见 HELP.md、docs/UI-REVIEW.md。

## M13 · 逻辑流程、主题与小屏（已完成）

- 逻辑步骤支持函数名、处理说明与证据行跳转，保留独立的静态调用图。
- 四套独立主题和跟随宿主模式，按实际工作区宽度切换双栏、单栏与浮层。
- 中英文 README、帮助与浏览器截图同步更新。

## M14 · 对话、流程 DAG 与源码笔记（已实现）

- 统一仓库与选区提问。使用 DSH 请求内的回答流，逐条显示可定位的回答。
- 解释、流程与标注意图分流。阶段支持多处源码、分支与汇合，沿用 ELK 布局和源码阅读器。
- 标注建议可逐条保存、行旁预览、搜索和编辑。保持被读仓库只读。

## M15 · 阅读与笔记（已完成）

- 可调字体和虚拟行高、阅读位置恢复、按选区保留草稿、筛选并导出笔记。
- 走查、优先级和未覆盖场景见 [阅读体验评审](docs/READER-UX.md)。

## M16 · 大仓库渐进导入（已完成）

Git 下载与扫描分阶段展示，可取消并重试。扫描完成开放源码阅读，后台并行解析并复用缓存。验收记录见 [实测](docs/LARGE-REPOSITORIES.md)。

## M17 · 专题导读（已完成）

用同一问题探索模块、流程 DAG、函数调用与组件时序。共享源码定位和分屏阅读。验收与局限见 [专题设计](docs/TOPIC-STUDY.md) 和 [UI 走查](docs/UI-REVIEW.md)。

## M18 · 完成（2026-12-14）

Markdown 笔记与回复、宽屏实时预览、双模式对话输入、按仓库保存回答和通知、重开分析与清空记录。验收记录见 [UI 评审](docs/UI-REVIEW.md)。历史引用随源码更新可能失效，回看时应核对位置。
