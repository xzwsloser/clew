# Atlas · 从仓库结构读到实现

## 先找入口，再问流程

打开 **Atlas → 文件**，输入 `ScheduleOne`。在下表指定的 Kubernetes 版本中，第一条应是 [Scheduler.ScheduleOne 第 68 行](https://github.com/kubernetes/kubernetes/blob/8cd3ebf09a7fbdaa72abe0d8c60f16dc01ebd6c0/pkg/scheduler/schedule_one.go#L68-L143)。先区分第 82 行的 PodGroup 分支和第 87 行的单 Pod 分支。沿单 Pod 路径读到第 135 行，观察调度失败时为什么提前返回。成功后第 142 行才用 goroutine 启动绑定周期。

- 想知道节点怎样入选，在对话中问“Pod 如何调度”。对照 [SchedulePod 的过滤与打分](https://github.com/kubernetes/kubernetes/blob/8cd3ebf09a7fbdaa72abe0d8c60f16dc01ebd6c0/pkg/scheduler/algorithm.go#L162-L210) 和 [函数值赋值](https://github.com/kubernetes/kubernetes/blob/8cd3ebf09a7fbdaa72abe0d8c60f16dc01ebd6c0/pkg/scheduler/scheduler.go#L128-L131)。仅凭方法同名无法确定接收者。
- 想知道调度器依赖哪些包，回 Atlas 搜 `pkg/scheduler`。点击连线核对导入语句。Go 一次导入一个包，目标可能是目录。点两端的模块名可继续探索。
- 想追问某行，点记录下方的「继续提问」。Clew 打开那一行并填入草稿。可以改写问题再发送。点顶部 Atlas 返回。逐行注释和 Markdown 笔记保存在 DSH 中。
- 轮图只画最多 44 个模块和 160 条依赖，状态栏分别显示可见数和筛选后总数。列表可以搜索全部已分析内容。模块可用 Tab、Enter 或空格选择，键盘通过「依赖」列表访问连线。滚轮缩放，拖空白区域平移，Esc 清除聚焦或退出展开视图。

## 解析与边界

参考 [Archify 的模块图构建](https://github.com/tt-a1i/archify/blob/694919b8b402137380e97b4f65f0f9ae244cf622/modules/code-analysis/graphs/module.mjs) 和 [Atlas 阅读流程](https://github.com/tt-a1i/archify/blob/694919b8b402137380e97b4f65f0f9ae244cf622/modules/code-analysis/docs/USAGE.md)。它先从语言提取器得到文件、角色、导入和包信息，排除指定角色，按显式分组、语言边界与目录规则分配模块。再把文件依赖按有向模块对聚合，保留权重和导入证据。读图时可以从分区或结构发现回到证据。

Clew 复用现有 Tree-sitter 索引和 DSH 服务。没有运行 Archify，也没有执行被读仓库的构建或安装脚本。

1. 统计扫描截断、跳过、测试、生成文件、文本和降级解析。测试、生成文件及文本不进入图。排除规则是路径启发式。默认扫描上限为 25,000 个文件。
2. 优先读取已有的根目录 `.clew-atlas.json`。例如 `{"groups":{"policy":["src/agent","src/model.py"]}}` 按文件或目录前缀匹配，最具体的路径优先。配置上限 64 KiB，不执行 glob。其余按 Go 包、包标记、目录处理。单一 Python 组在没有覆盖配置时细分为文件。
3. Go 参考 `go.mod` 和仓内本地替换，Python 尝试包、相对路径、src 目录和相邻脚本。解析是静态近似，无法覆盖所有构建标签、动态导入和路径别名。标准库分类依赖已知名称。未确定、外部、缺失与目标被排除分别统计。
4. 模块内导入计入仓内导入总数，图中只画跨模块边。曲线末端圆点标记目标。边宽按导入总数变化。语言和类型控制可见性，权重和入出度保留全局值。刻度表示文件密度，大模块会合并刻度。
5. 循环项来自多模块强连通分量，未必是单条简单环。入度、出度均至少 4 的模块列为高耦合。可解析的 Go 和 Python 函数按 1 加决策节点数估算分支复杂度，模块峰值达到 12 时列为阅读提示。所有发现都需要结合源码判断。

## 固定版本验收

| 案例与版本 | 索引 / 分析源码 | 模块 / 跨模块边 | 仓内导入 | 搜索与首条定义行 |
|---|---:|---:|---:|---|
| [kubernetes](https://github.com/kubernetes/kubernetes/tree/8cd3ebf09a7fbdaa72abe0d8c60f16dc01ebd6c0) · **已截断** | 25000 / 7973 | 2646 / 19314 | 29360 | ScheduleOne · 68 |
| [vllm](https://github.com/vllm-project/vllm/tree/4e2e45ff4fb6e99394d2206c4c4a41995263830a) | 10498 / 4852 | 569 / 5350 | 28421 | PagedAttention · 15 |
| [openpi](https://github.com/Physical-Intelligence/openpi/tree/215abfb217dbac7d5f1273282331b9b1866c0479) | 139 / 78 | 11 / 15 | 174 | Pi0.sample_actions · 217 |
| [openvla](https://github.com/openvla/openvla/tree/c8f03f48af692657d3060c19588038c7220e9af9) | 106 / 97 | 28 / 72 | 175 | OpenVLA.predict_action · 36 |
| [deepseek](https://github.com/deepseek-ai/DeepSeek-V3/tree/9b4e9788e4a3a731f7567338ed15d3ec549ce03b) | 18 / 5 | 5 / 3 | 3 | MLA.forward · 446 |
| [qwen](https://github.com/huggingface/transformers/tree/2ee140de2a64a4fcfc9a31a1f8d81422c9343ba7/src/transformers/models/qwen2_5_vl) · 仅此模型目录 | 5 / 5 | 5 / 4 | 4 | Qwen2_5_VLModel.get_image_features · 1066 |

在 Clew 根目录运行 `pnpm run build` 后，用 `node docs/validation/check-atlas.mjs kubernetes /path/to/checkout` 验证。替换案例名和路径即可检查其余版本。Qwen 样本保留从 `src/transformers/models/qwen2_5_vl` 开始的相对路径。脚本检查符号排名、源码行、导入数量，另对 Kubernetes 断言中文查询能找回两条推断分支。未运行模型推理或集群调度。
