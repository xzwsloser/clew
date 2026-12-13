<div align="center">
  <img src="assets/brand/clew-icon-128.png" alt="读书的小狐狸" width="84" height="84" />
  <h1>Clew</h1>
  <p><strong>循着一个问题，读懂一段源码。</strong></p>
  <p><a href="README.md">English</a> · <a href="HELP.md">使用帮助</a> · <a href="https://xzwsloser.github.io/clew/">项目主页</a> · <a href="docs/ARCHITECTURE.md">架构</a></p>
</div>

Clew 是 DeepSeek Harness 的只读源码阅读插件。导入一个仓库，问“账户数据在哪里被格式化？”，就能按处理步骤阅读解释，点击步骤跳到源码，再切到调用图核对函数关系。

![暖纸主题下的逻辑流程、源码与问答](docs/screenshots/flow-paper-zh.png)

## 先读逻辑，再查调用

在图中的 TypeScript 示例里，`getAccount` 先读取资料，再调用 `formatAccount`。读取过程中，`readProfile` 会把 ID 交给 `normalize`。**逻辑流程** 可以把“开始读取”和“拿到结果后格式化”分成两步，即使它们都发生在 `getAccount` 里。

| 想弄清的问题 | 在 Clew 里怎么做 |
|---|---|
| 陌生仓库从哪里开始读？ | 点 **开始导读**，查看根目录 README、候选入口和代表文件。右侧有术语表和可编辑的提问建议。 |
| 数据怎样进入、变化和返回？ | 在顶部输入问题，点 **追踪调用**。在 **逻辑流程** 里点击某一步，对照函数名、解释和具体行号。 |
| 谁直接调用了谁？ | 切到 **全图** 或 **上下游**。点击节点看定义，点击连线看调用处。**主链** 只在模型返回可用路径时出现。 |
| 只想问一个表达式？ | 拖选文本或按住 Shift 连选多行。**选区提问** 先写问题，**解释选区** 直接发送。 |
| 怎么接着上次的进度读？ | 给源码行写批注、标记文件阅读状态，或在 **轨迹** 里保存阅读路径。 |

[查看带描述的调用图](docs/screenshots/flow-map-zh.png) · [查看逐步导读](docs/screenshots/guide-calls-zh.png)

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

已安装本地插件的用户更新后请重新构建，重启 DSH 网页服务并刷新页面。重新发起追踪即可生成新的逻辑步骤。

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
