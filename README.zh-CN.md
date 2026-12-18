<div align="center">
  <img src="assets/brand/clew-icon-128.png" alt="Clew" width="84" height="84" />
  <h1>Clew</h1>
  <p><strong>循着一个问题，读懂一段源码。</strong></p>
  <p><a href="README.md">English</a> · <a href="HELP.md">使用帮助</a> · <a href="https://xzwsloser.github.io/clew/">项目主页</a> · <a href="docs/ARCHITECTURE.md">架构</a></p>
</div>

Clew 是 DeepSeek Harness Web 的只读源码学习插件。把一个功能讲清楚，往往需要来回翻几份文件。Clew 把架构、讲解、关键行和你的笔记放在同一个工作台里。

## 界面预览

![vLLM PagedAttention 架构与模块依赖](docs/screenshots/allocation-zh.png)

[学习报告](docs/screenshots/allocation-report-zh.png) · [逐行注释](docs/screenshots/inline-zh.png) · [Markdown 学习笔记](docs/screenshots/paged-notebook-zh.png)

## 安装

### 让 Agent 安装

把下面这段话复制给能操作 DSH 所在机器的 Codex 等编程助手。[查看安装文档](INSTALL.md)

```text
请按照 https://raw.githubusercontent.com/xzwsloser/clew/main/INSTALL.md 为我安装 Clew 到 DeepSeek Harness 的 web 配置，验证插件已加载并告诉我如何打开。保留已有配置和本地改动，不要输出密钥或登录链接。
```

### 手动安装

当前提供源码安装，已在 DSH Web `0.2.1-rc.5` 验证。请先安装 Node.js 24+、pnpm 12.15.0、Git、ripgrep 和 DeepSeek Harness。无需配置 LSP。

```bash
git clone https://github.com/xzwsloser/clew.git
cd clew
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
dsh plugin --profile web add "$(pwd)/packages/plugin"
node docs/validation/verify-install.mjs
dsh web --host 127.0.0.1 --port 18765
```

打开终端打印的完整本地地址，保管好登录令牌。进入 **Clew → 导入仓库**，选择 DSH 主机上的目录或输入 Git URL。扫描完成即可看文件，完整索引就绪后再做专题分析。

## 用 Atlas 找到第一行

导入 Kubernetes 后，打开 **Atlas → 文件**，搜索 `ScheduleOne`。点开定义，找出 PodGroup 和单个 Pod 从哪里分流。再点顶部 Atlas 回到原来的位置，选弧段看模块，选连线查导入行。展开统计可查看哪些文件被排除、索引是否截断。

Atlas 无需调用模型。想理解数据怎样在模块间传递，可以从具体行继续提问。[查看六个固定版本的源码入口和复测方法](docs/ATLAS.md)。

## 分步精读

专题生成后点 **精读**，对照当前代码和报告原文，沿输入、输出或结构依赖继续读。点「为什么」或「举个例子」会选中对应行并填写问题草稿。点「已读」或「待复习」标记步骤，再点一次取消。回看已保存的专题会恢复进度。在顶部「专题回顾」按专题、步骤、文件或符号搜索，勾选「只看待复习」可跨专题复习。清空历史也会清除这些标记。

## 试读 vLLM

在右侧 **AI 对话** 里问一个具体问题。

> 我想学习 PagedAttention。一个 token 如何从逻辑位置映射到物理 KV 块，写入缓存后又怎么被注意力读出？请区分不同后端。

1. **看架构**。点模块标题看职责。实线表示模型解读的数据传递，虚线表示布局、状态等结构依赖。点模块内的条目打开源码分屏。
2. **读报告**。在学习报告里对照关键表达式。以 vLLM `4e2e45f` 的 [CPU 槽位映射](https://github.com/vllm-project/vllm/blob/4e2e45ff4fb6e99394d2206c4c4a41995263830a/csrc/cpu/block_table.cpp#L63-L68) 为例，块大小为 4，位置 5 对应逻辑块 1、偏移 1。若块表把它映射到物理块 7，槽位就是 `7 × 4 + 1 = 29`。
3. **继续追问**。选中除法和取余两行，点「选区提问 → 举例」，把位置改成 8，观察块号和偏移如何变化。点 × 解除选区，或点「学专题」开始全仓库提问。
4. **边读边记**。点行号左侧的 ＋，Enter 保存并移到下一行，Esc 退出。点击已有行注释可直接修改。需要长讨论时用「写批注」，可回复、搜索和导出。
5. **整理学习笔记**。在顶部打开独立笔记页，插入选区链接或学习报告。右侧实时预览 Markdown，点链接回源码。Ctrl / ⌘ + S 保存全部页面。刷新前请保存。

![带有代码链接的 Markdown 笔记](docs/screenshots/paged-notebook-zh.png)

## 配置与限制

- 模型和凭据由 DSH 管理。提问可能将相关源码、路径、提交信息和对话上下文发送给选定模型。请先确认私有仓库的使用权限。
- 支持 Python、C、C++、Go、Rust 和 TypeScript / JavaScript。可以在没有模型时浏览和搜索源码。半圆菜单可调整字号和主题。
- 调用图中的虚线表示推断调用。架构、流程和时序是模型解读，源码定位不能证明运行时行为。不同设备的实现可能互斥，检索也可能遗漏模块。
- 批注和笔记写入 DSH，Clew 不修改或运行导入项目的代码。笔记链接按当前版本的相对路径和行号打开，更新源码后请复核。每个仓库保留最近 20 轮对话和 50 条通知。

## 更新与卸载

在本地 Clew 目录运行下列命令，随后重启 DSH Web 并刷新页面。

```bash
git pull --ff-only
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
```

如需从 Web 配置中移除插件，运行 `dsh plugin --profile web remove @clew/dsh-plugin`。

## 开发与许可

```bash
pnpm run typecheck
pnpm run lint
pnpm test
pnpm run build
```

[贡献指南](CONTRIBUTING.md) · [浏览器验收](docs/UI-REVIEW.md) · [性能记录](docs/validation/E2E-REPORT.md) · [MIT](LICENSE)
