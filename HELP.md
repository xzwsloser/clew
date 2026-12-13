# Clew 使用帮助 · [English](#english)

在 DeepSeek Harness 网页侧栏打开 **Clew**，右上角点击 **中文** 或 **English**。首次使用跟随宿主语言，手动选择后记在当前 DSH 配置中。切换只影响 Clew 和之后提交的请求，源码、标识符、已生成的回答和笔记都保留原文。

## 第一次读一个仓库

1. 点 **导入仓库**，填写 DSH 所在机器上的绝对路径或 Git 地址。索引后在左侧筛选文件，或从 **概览** 找入口。
2. 想了解一个流程，在顶部输入“登录请求在哪里校验令牌？”，点 **追踪调用**。想读一段实现，点行号选整行，按住 Shift 再点末行可连续选行。也可以在主阅读器里拖选表达式或跨行的代码片段。点 **选区提问** 在右侧输入问题，或点 **解释选区** 直接发送。选区标签显示起止行列，结束位置不包含在内。批注仍按整行保存。
3. 点图中节点打开定义，点连线或回答中的文件行号核对证据。滚轮缩放，拖动空白区域平移，**适应窗口** 让全图重新居中。**视图** 可切换分屏、单独查看源码或调用图、隐藏两侧面板。
4. 符号框可指定要查找的名字。**转到定义** 会打开源码，**更多操作** 可预览定义、查找引用或加入轨迹。**写批注** 保存到 Clew，源码不会变化。

## 跟着导读读懂一次调用

刚导入项目时，点击 **开始导读**。Clew 会优先显示根目录的 README，再推荐可能的入口和代表文件。每一步都有一个观察目标。点击右侧 **导读** 可以随时回来，展开底部的术语表可查看「调用方」等概念。

追踪后再打开 **导读**。如果找到已核实的调用，点击 **下一步** 会依次打开函数定义、调用位置和下一处定义。比如读到 `const profile = readProfile(id)` 时，先猜一下传入了什么，再点下一步核对 `readProfile` 的实现。点击 **把这个问题填入问答框** 可以先编辑问题，按发送才会请求模型。

- **逻辑流程** 按处理步骤展示说明、函数和源码位置。函数可能重复出现，例如一处发起请求、另一处处理响应。AI 解读是供核对的阅读顺序。缺少有效解释时只列出可定位的静态调用点。
- **全图** 显示本次检索得到的符号和关系。筛选函数名或路径时会保留直接相邻的符号。
- **上下游** 显示当前节点的直接调用方与被调用方。
- **主链** 仅在模型给出可用路径时出现。编号表示这条路径上的顺序。虚线表示推断或未证实的关系。
- 右上角放大按钮可让图占满工作区。按 Esc 恢复，点击缩放百分比回到 100%。

## 主题与布局

右上角半圆按钮可选跟随宿主、暖纸、樱花、峡湾或石墨。主题属于当前 DSH 配置，只改变 Clew。点击相邻的两个面板图标可以分别收起或恢复文件栏和问答栏。也可拖动分隔线调整宽度、双击分隔线收起。

Clew 根据工作区宽度自动切换布局。空间不足时两个侧栏轮流停靠，更窄时改为浮层。按 Esc 或点遮罩关闭浮层。收起面板不会丢掉当前工作区的提问草稿。以下侧栏快捷键在文本输入框外使用。

## 如何判断答案是否可靠

右下角模型选择同时用于追踪和问答。中文模式要求模型用简体中文解释，即使问题用英文。模型不可用或引用校验失败时，留意 **静态分析** 标签和原因。可改用精确函数名重试，或在 **帮助** 中打开诊断。

**源码证实** 表示找到了调用点。静态依赖、动态推断、数据流和未证实关系各自标注。关联调用可能来自同一个函数的多个分支，不能仅凭图上顺序断定执行顺序。

Clew 不执行导入仓库的脚本。追踪、解释和问答可能将代码片段、路径、提交信息或对话上下文经 DSH 发送给模型。处理私有代码前请确认模型使用权限。

| 快捷键 | 操作 | Action |
|---|---|---|
| F1 | 使用帮助 | Open help |
| Ctrl / ⌘ + B | 切换文件栏 | Toggle explorer |
| Ctrl / ⌘ + Alt + B | 切换问答栏 | Toggle assistant |
| Ctrl / ⌘ + P | 文件与符号 | Open file or symbol |
| Ctrl / ⌘ + Shift + F | 全文搜索 | Search repository |
| Alt + ← / → | 后退与前进 | Back and forward |
| Ctrl / ⌘ + Enter | 在问答框发送 | Send question |
| Esc | 关闭弹窗 | Dismiss dialog |

## English

Open **Clew** in the DeepSeek Harness web sidebar. Choose **English** or **中文** at the top right. Clew initially follows the host locale and remembers your choice in the current DSH profile. New questions and traces request the chosen language, regardless of the question language. Source, names, notes and previous answers stay unchanged.

1. **Import Repo** accepts an absolute directory on the DSH machine or a Git URL. Once indexed, use the explorer, Overview or Find.
2. Ask “Where is the login token checked?” at the top and choose **Trace calls**. Click a line number and Shift-click the last line for whole lines, or drag over an expression or across lines in the main reader. The end column is exclusive. **Ask about selection** focuses the composer. **Explain** sends immediately. Notes still attach to lines. Ask follow-ups on the right. The model picker applies to both actions.
3. Click a node for its definition or a link for evidence. Follow file and line citations to verify claims. Scroll to zoom, drag empty space to pan and reset to fit. **View** controls the layout.
4. Use the symbol field with **Go to definition**. **More actions** offers previews, references and trail entries. **Add note** saves to Clew without modifying source. See the shortcut table above or press F1.

Choose **Start tour** after import to read the root README, likely entries and representative files. Open **Guide** after a trace to step from definitions to verified call sites and back to definitions. Use **Draft a question** to prepare an editable question without sending it. A glossary below the steps explains symbols, callers and evidence.

The half-circle menu switches between the host theme and Paper, Sakura, Fjord or Graphite. Two toolbar icons toggle the explorer and assistant. Drag or double-click a divider to resize or collapse. Narrow windows switch to a single docked panel or temporary drawers. Press Esc to dismiss a drawer. Panel shortcuts work outside text inputs.

**Flow** presents an AI walkthrough with action titles, function names and clickable source locations. One function may appear at several points in the explanation. If no valid steps are available, inspect static call sites instead.

The graph offers **All**, **Neighbors** and, when available, a numbered model-selected **Path**. Search retains adjacent symbols. Dashed links are inferred or unverified. Expand the graph to fill the workspace, press Esc to restore the layout or click the zoom percentage for 100%.

A verified call has a source location. Dependencies, inferred calls, data flow and unverified links have separate labels. Related calls can be siblings. If a model or citation check fails, look for the static analysis label, try a precise symbol or open diagnostics under Help.

Clew never runs scripts from imported repositories. Tracing and asking questions may share snippets, paths, commit information and conversation context with the selected model via DSH. Check permissions before analyzing private code.
