# Clew 使用帮助 · [English](#english)

在 DeepSeek Harness 网页侧栏打开 **Clew**，右上角点击 **中文** 或 **English**。首次使用跟随宿主语言，手动选择后记在当前 DSH 配置中。切换只影响 Clew 和之后提交的请求，源码、标识符、已生成的回答和笔记都保留原文。

## 第一次读一个仓库

1. 点 **导入仓库**，填写 DSH 所在机器上的绝对路径或 Git 地址。扫描后在左侧筛选文件，或从 **概览** 找入口。
2. 在右侧 **AI 对话** 输入“画出登录校验流程”。点行号、按 Shift 连选或拖选表达式后，可针对选区继续提问。点输入框上方的 × 切回整个仓库。选区结束列不包含在内。
3. 问题立即出现。模型生成回答时，核对过引用行的完整要点会逐条预览。最终结果可能依据整份回答的校验而变化。
4. 符号框可指定要查找的名字。**转到定义** 会打开源码，**更多操作** 可预览定义、查找引用或加入轨迹。**写批注** 保存到 Clew，源码不会变化。

## 行注释和学习笔记

点行号旁的 ＋ 输入注释。Enter 保存并移到下一行，空行按 Enter 跳过，Esc 退出。在顶部「学习笔记」插入选区链接或学习报告，可用 Markdown 记录思考。点实时预览里的链接回到源码。Ctrl / ⌘ + S 保存整个笔记本。单仓库最多 200 页，每页正文最多 100,000 字符。链接跟随当前检出的行号。

## 学习一个主题

打开 Atlas 可在文件页搜符号，点连线查静态导入。展开统计查看索引范围。按 Esc 取消聚焦。详见 [Atlas 实读](docs/ATLAS.md)。

专题架构图实线表示模型推断的数据传递，虚线表示结构依赖。点击模块内的代码条目可定位源码。「追问模块」把问题草稿送到对话框。

打开 vLLM 后，在 **AI 对话** 里问“我想学习 PagedAttention”。先从 **学习报告** 看每一步该观察什么，点函数范围打开分屏。**流程图** 看依赖与分支，**时序图** 点消息查看接收端。两者都是模型解读。**调用图** 点节点看定义，点箭头看调用语句。虚线表示推断。选中代码后可以继续追问或写笔记。

## 按阶段跟读源码

刚导入项目时，点击 **开始导读**。Clew 会优先显示根目录的 README，再推荐可能的入口和代表文件。每一步都有一个观察目标。点击右侧 **导读** 可以随时回来，展开底部的术语表可查看「调用方」等概念。

流程图把任务拆成阶段。点击阶段查看说明、关键函数和源码行。点击文件行号跳转。箭头表示 AI 推断的依赖，分支编号仅用于定位。滚轮缩放，拖动空白处平移，点百分比适应窗口。放大后按 Esc 恢复。

要求 AI “给关键步骤添加注释”，逐条检查建议和引用，点 **添加到批注**。行旁可预览笔记。笔记支持搜索、编辑、回复、解决与重新校验，保存在 DSH 中。

## 主题与布局

右上角半圆按钮可选跟随宿主、暖纸、樱花、峡湾、墨绿或石墨。主题属于当前 DSH 配置，只改变 Clew。点击相邻的两个面板图标可以分别收起或恢复文件栏和问答栏。也可拖动分隔线调整宽度、双击分隔线收起。

Clew 根据工作区宽度自动切换布局。空间不足时两个侧栏轮流停靠，更窄时改为浮层。按 Esc 或点遮罩关闭浮层。收起面板不会丢掉当前工作区的提问草稿。以下侧栏快捷键在文本输入框外使用。

## 继续阅读与复习笔记

打开半圆菜单，选择 **阅读字号**（13–20 px，默认 15 px）。代码、对照、问答和笔记跟随调整。滚动停顿约 0.6 秒后记住当前位置。重新打开 Clew 时会优先选中最近阅读的仓库，点击 **继续阅读** 返回。记录按文件和行号定位，源码更新后请重新核对。

在 **批注** 中选择 **当前文件** 或按状态筛选，搜索路径、标题、源码摘录、正文或回复。**导出 Markdown** 仅下载当前结果，包含路径、源码片段与回复，请留意私有信息。保存失败会保留输入。不同选区的草稿分别保留，切换仓库、关闭或刷新页面前请保存。

## 写长问题、记笔记与回看回答

打开 **AI 对话**，按 Enter 发送，Shift + Enter 换行。写长问题时点 **展开输入框**，此时 Enter 换行，Ctrl / ⌘ + Enter 发送，Esc 收起并保留文字。用选区旁的 × 移除源码范围。

**批注** 正文和回复支持 Markdown。试试用 `##` 分节、用 `- [ ]` 列待查问题、用三个反引号包围代码。展开可对照预览，Ctrl / ⌘ + B 加粗，Ctrl / ⌘ + Enter 保存。未发送的问题和未保存的笔记不会跨刷新保留。

每个仓库在 DSH 保留最近 20 轮问答和 50 条站内通知，包括已读状态。点铃铛定位回答或笔记，点 **回看分析** 重开图表，无需重新请求模型。历史可能包含私有路径和源码片段，代码更新后请重新核对引用。**通知 → 清空记录** 经确认后清除当前仓库的对话和通知，保留笔记。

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

Click + beside a line and press Enter to save a comment and advance. Use Notebook for longer reflections. Insert a selection link or report, then click the live preview link to open the current source. Ctrl / ⌘ + S saves all pages. Each repository holds up to 200 pages of 100,000 characters each.

Architecture uses solid arrows for AI-inferred transfers and dashed arrows for structural dependencies. Ask about module opens a draft in chat.

Open **Clew** in the DeepSeek Harness web sidebar. Choose **English** or **中文** at the top right. Clew initially follows the host locale and remembers your choice in the current DSH profile. New questions and traces request the chosen language, regardless of the question language. Source, names, notes and previous answers stay unchanged.

In vLLM, ask “I want to learn PagedAttention”. Start in **Report** and select a source range to open the split reader. **Flow** shows dependencies. **Sequence** links messages to receiving steps. Both are AI interpretations. In **Calls**, select a node for its definition or an arrow for its call site. Dashed links are inferred. Select source to ask a follow-up or save a note.

1. **Import Repo** accepts an absolute directory on the DSH machine or a Git URL. After scanning, use the explorer, Overview or Find.
2. Ask chat to map the login workflow. Select lines with Shift or drag across an expression. The end column is exclusive. Click × to return to repository scope.
3. Source-linked points appear as previews while the answer is being validated. Select a stage to see its purpose, functions and source links. Scroll to zoom, drag to pan and click the percentage to fit.
4. Use the symbol field with **Go to definition**. **More actions** offers previews, references and trail entries. **Annotate** saves to Clew without modifying source. See the shortcut table above or press F1.

Choose **Start tour** after import to read the root README, likely entries and representative files. Switch to the workflow guide for stage-by-stage reading.

Use the half-circle menu to set the reading font size from 13 to 20 px. The default is 15 px. After scrolling pauses for 600 ms, Clew remembers the current file and line. Reopen Clew and choose **Continue reading** in the last repository. Check the location again if the source changed.

In **Annotations**, combine **This file**, status and text filters. **Export Markdown** downloads only the matches, including paths, source excerpts and replies. Review private content before sharing. Save drafts before changing repositories or closing or refreshing the page.

The half-circle menu switches between the host theme and Paper, Sakura, Fjord or Graphite. Two toolbar icons toggle the explorer and assistant. Drag or double-click a divider to resize or collapse. Narrow windows switch to a single docked panel or temporary drawers. Press Esc to dismiss a drawer. Panel shortcuts work outside text inputs.

Arrows show inferred dependencies. Numbering identifies stages and does not impose an order on separate branches. Check the actual code before drawing conclusions.

Ask chat to annotate a section. Review and save each suggestion in Clew. Search, edit, reply to or resolve notes from the Annotations tab. Original source remains unchanged.

Use Atlas to browse static dependencies, find symbols in Files and inspect import lines. Expand the counts to check coverage. Esc clears focus.

A verified call has a source location. Dependencies, inferred calls, data flow and unverified links have separate labels. Related calls can be siblings. If a model or citation check fails, look for the static analysis label, try a precise symbol or open diagnostics under Help.

Clew never runs scripts from imported repositories. Tracing and asking questions may share snippets, paths, commit information and conversation context with the selected model via DSH. Check permissions before analyzing private code.


### Chat, Markdown and notifications

In chat, Enter sends and Shift + Enter inserts a line break. Expand the composer for long questions. In the expanded window, Enter adds a line, Ctrl / ⌘ + Enter sends and Esc collapses the window without losing text.

Write notes and replies in Markdown. Expand to preview headings, tables, tasks and fenced code alongside your text. Ctrl / ⌘ + B applies bold and Ctrl / ⌘ + Enter saves. Save before refreshing. Unsent drafts are temporary.

DSH keeps the latest 20 exchanges and 50 in-app notifications per repository, including read status. Use the bell to revisit a note or answer. **Review analysis** reopens saved diagrams without another model request. History can include private paths and source snippets. Recheck references after source changes. Confirm **Clear history** in the inbox to remove that repository’s conversations and notifications while keeping saved notes.

## 大仓库导入 / Large repositories

扫描结束即可打开文件，后台优先解析打开的文件。问答、定义跳转和流程分析等待完整索引。下载中可在导入窗口取消，开始阅读后可在顶部取消。 小屏文件树收起时按 Ctrl/⌘ B 展开。取消后重新导入可继续建立索引。

出现 curl 56 或 early EOF 表示 Git 传输中断。Clew 会对临时网络错误自动重试，最多共三次。若终端能下载，检查 DSH 服务是否使用同一代理，或直接导入已下载的本地目录。

Open files as soon as scanning finishes. Open files get parsing priority. Q&A, definitions and workflows wait for the complete index. Cancel in the import dialog during download or in the toolbar while reading. Use Ctrl/⌘ B to show a collapsed explorer. Reimport after cancellation to rebuild the index.

Git errors such as curl 56 or early EOF indicate an interrupted download. Clew makes up to three attempts for transient failures. Check the DSH service’s proxy settings or import a local checkout.
