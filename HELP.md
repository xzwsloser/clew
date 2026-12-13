# Clew 使用帮助 · [English](#english)

在 DeepSeek Harness 网页侧栏打开 **Clew**，右上角点击 **中文** 或 **English**。首次使用跟随宿主语言，手动选择后记在当前 DSH 配置中。切换只影响 Clew 和之后提交的请求，源码、标识符、已生成的回答和笔记都保留原文。

## 第一次读一个仓库

1. 点 **导入仓库**，填写 DSH 所在机器上的绝对路径或 Git 地址。索引后在左侧筛选文件，或从 **概览** 找入口。
2. 想了解一个流程，在顶部输入“登录请求在哪里校验令牌？”，点 **追踪调用**。想读一段实现，点行号选整行，按住 Shift 再点末行可连续选行。也可以在主阅读器里拖选表达式或跨行的代码片段。点 **选区提问** 在右侧输入问题，或点 **解释选区** 直接发送。选区标签显示起止行列，结束位置不包含在内。批注仍按整行保存。
3. 点图中节点打开定义，点连线或回答中的文件行号核对证据。滚轮缩放，拖动空白区域平移，**重置视图** 让全图重新居中。**视图** 可切换分屏、单独查看源码或调用图、隐藏两侧面板。
4. 符号框可指定要查找的名字。**转到定义** 会打开源码，**更多操作** 可预览定义、查找引用或加入轨迹。**写批注** 保存到 Clew，源码不会变化。

## 如何判断答案是否可靠

右下角模型选择同时用于追踪和问答。中文模式要求模型用简体中文解释，即使问题用英文。模型不可用或引用校验失败时，留意 **静态分析** 标签和原因。可改用精确函数名重试，或在 **帮助** 中打开诊断。

**源码证实** 表示找到了调用点。静态依赖、动态推断、数据流和未证实关系各自标注。关联调用可能来自同一个函数的多个分支，不能仅凭图上顺序断定执行顺序。

Clew 不执行导入仓库的脚本。追踪、解释和问答可能将代码片段、路径、提交信息或对话上下文经 DSH 发送给模型。处理私有代码前请确认模型使用权限。

| 快捷键 | 操作 | Action |
|---|---|---|
| F1 | 使用帮助 | Open help |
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

A verified call has a source location. Dependencies, inferred calls, data flow and unverified links have separate labels. Related calls can be siblings. If a model or citation check fails, look for the static analysis label, try a precise symbol or open diagnostics under Help.

Clew never runs scripts from imported repositories. Tracing and asking questions may share snippets, paths, commit information and conversation context with the selected model via DSH. Check permissions before analyzing private code.
