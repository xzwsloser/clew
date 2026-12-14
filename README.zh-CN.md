<div align="center">
  <img src="assets/brand/clew-icon-128.png" alt="读书的小狐狸" width="84" height="84" />
  <h1>Clew</h1>
  <p><strong>循着一个问题，读懂一段源码。</strong></p>
  <p><a href="README.md">English</a> · <a href="HELP.md">使用帮助</a> · <a href="https://xzwsloser.github.io/clew/">项目主页</a> · <a href="docs/ARCHITECTURE.md">架构</a></p>
</div>

Clew 是 DeepSeek Harness 的只读源码阅读插件。在右侧对话里提问，让模型解释代码、绘制流程图或起草行级笔记。

## 专题导读

打开 vLLM 后，在 **AI 对话** 里问“我想学习 PagedAttention”。先从 **模块导读** 看每一步该观察什么，点函数范围打开分屏。**流程图** 看依赖与分支，**时序图** 点消息查看接收端。两者都是模型解读。**调用图** 点节点看定义，点箭头看调用语句。虚线表示推断。选中代码后可以继续追问或写笔记。

![PagedAttention 专题导读](docs/screenshots/study-zh.png)

## 从一个问题开始

试试问“画出账户读取与格式化流程”。模型按职责归纳阶段。选择一个阶段，就能查看关键函数、代码行和解释。箭头表示推断出的依赖，同一函数可以参与多个阶段。

| 想弄清的问题 | 在 Clew 里怎么做 |
|---|---|
| 陌生仓库从哪里开始读？ | 点 **开始导读**，查看根目录 README、候选入口和代表文件。右侧有术语表和可编辑的提问建议。 |
| 数据怎样进入、变化和返回？ | 在右侧 **AI 对话** 要求生成流程图。点阶段看关键位置，点文件行号打开源码。 |
| 如何记下关键步骤？ | 请 AI 添加注释，核对后逐条保存。笔记可以搜索、编辑、回复和解决。 |
| 只想问一个表达式？ | 拖选文本或按住 Shift 连选多行。点 **选区提问**，在对话中发送。用 × 恢复全仓库范围。 |
| 怎么接着上次的进度读？ | 给源码行写笔记、标记文件阅读状态，或在 **轨迹** 里保存阅读路径。 |

[查看分段回答](docs/screenshots/preview-zh.png) · [查看 AI 笔记](docs/screenshots/notes-zh.png)

## 本地启动

需要 Node.js 24 或更高版本、pnpm（仓库固定为 12.15.0）、DeepSeek Harness 和 ripgrep。导入远程仓库或查看 Git 历史需要 Git。本地验证使用了 DSH 0.2.1-rc.5。

```bash
git clone https://github.com/xzwsloser/clew.git
cd clew
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
dsh plugin --profile web add "$(pwd)/packages/plugin"
dsh web --host 127.0.0.1 --port 18765
```

打开 DSH 输出的完整本地链接，保留登录令牌并避免分享。点击左侧 **Clew → 导入仓库**，选择 DSH 所在机器的本地目录或 Git 地址。通过 DSH 配置模型和密钥，右下角可以选择追踪与问答使用的模型。

扫描结束即可打开文件，后台优先解析打开的文件。问答、定义跳转和流程分析等待完整索引。下载中可在导入窗口取消，开始阅读后可在顶部取消。[性能实测与架构](docs/LARGE-REPOSITORIES.md)

已安装本地插件的用户更新后请重新构建，重启 DSH 网页服务并刷新页面。重新发起追踪即可生成新的逻辑步骤。

## 从问题到笔记

打开 **AI 对话**，按 Enter 发送，Shift + Enter 换行。写长问题时点 **展开输入框**，此时 Enter 换行，Ctrl / ⌘ + Enter 发送，Esc 收起并保留文字。用选区旁的 × 移除源码范围。

**笔记** 正文和回复支持 Markdown。试试用 `##` 分节、用 `- [ ]` 列待查问题、用三个反引号包围代码。展开可对照预览，Ctrl / ⌘ + B 加粗，Ctrl / ⌘ + Enter 保存。未发送的问题和未保存的笔记不会跨刷新保留。

每个仓库在 DSH 保留最近 20 轮问答和 50 条站内通知，包括已读状态。点铃铛定位回答或笔记，点 **回看分析** 重开图表，无需重新请求模型。历史可能包含私有路径和源码片段，代码更新后请重新核对引用。**通知 → 清空记录** 经确认后清除当前仓库的对话和通知，保留笔记。

[Markdown 分屏预览](docs/screenshots/markdown-zh.png) · [回看分析](docs/screenshots/chat-history-zh.png) · [通知](docs/screenshots/inbox-en.png)

## 继续阅读与整理笔记

半圆菜单支持 13–20 px 阅读字号。重新打开后点 **继续阅读** 回到上次的文件和行。右栏 **笔记** 可按当前文件、状态和关键词组合筛选，导出包含源码摘录与回复的 Markdown。[阅读体验评审与设计](docs/READER-UX.md)

## 主题与小屏布局

点击[顶部半圆图标](docs/screenshots/themes-zh.png)，可跟随宿主，或选择 **暖纸、[樱花](docs/screenshots/theme-sakura-zh.png)、峡湾、石墨**。主题和中英文偏好保存在当前 DSH 配置里。切换语言后，新的解释跟随界面语言，历史内容保持原文。

![峡湾主题和紧凑布局](docs/screenshots/flow-fjord-zh.png)

- 顶栏的两个面板图标分别收起文件栏和问答栏。拖动分隔线调整宽度，双击收起。收起面板会保留当前仓库的输入草稿。
- 可用空间变小时，只停靠一个侧栏。更窄时使用浮层，按 Esc 返回源码。最左侧的 DSH 导航由宿主管理。
- 在输入框外按 Ctrl/⌘ + B 切换文件栏，Ctrl/⌘ + Alt + B 切换问答栏。按 F1 打开帮助。

## 证据和隐私

Clew 不修改导入的源码，也不运行其中的脚本。追踪、解释和问答可能通过 DSH 将相关源码、路径、提交信息和对话上下文发送给所选模型。分析私有仓库前请确认有权发送这些内容。

模型步骤会核对引用位置，解释仍可能出错。静态调用点不能证明运行时一定经过该分支。模型不可用或缺少有效步骤时，可继续查看静态调用点、检索和导航。

## 参与开发

支持 Python、C、C++、Go、Rust、TypeScript 和 JavaScript。共享契约在 [shared](packages/shared)，索引、检索和证据校验在 [engine](packages/engine)，DSH 适配与界面在 [plugin](packages/plugin)。运行 `pnpm run typecheck`、`pnpm run lint`、`pnpm test` 和 `pnpm run build` 检查改动。

[贡献指南](CONTRIBUTING.md) · [界面验收](docs/UI-REVIEW.md) · [开源仓库基准](docs/validation/E2E-REPORT.md) · [MIT 许可证](LICENSE)
