const COPY = {
  en: {
    'nav.badge': 'A READ-ONLY STUDY DESK',
    'nav.method': 'How it works',
    'nav.cases': 'Field notes',
    'nav.workbench': 'Workbench',
    'nav.start': 'Get started',
    'hero.eyebrow': 'A field guide for unfamiliar code',
    'hero.title': 'Read the code\nbehind the idea.',
    'hero.lead':
      'Follow a feature from the question it raises to the lines that implement it. Clew gives you a map, a grounded explanation and a notebook that remembers where you looked.',
    'hero.primary': 'Start reading',
    'hero.secondary': 'Explore real codebases',
    'hero.languages': 'languages',
    'hero.noLsp': 'No LSP',
    'hero.setup': 'zero-config index',
    'hero.readOnly': 'Read-only',
    'hero.safe': 'by design',
    'hero.schematic': 'OPENPI · 215abfb',
    'hero.legendStatic': 'Select an arc to open a module',
    'hero.legendInferred': 'Select a curve to read the import',
    'hero.mapNote': '11 modules · 15 links',
    'hero.scroll': 'SCROLL TO FOLLOW THE THREAD',
    'hero.product': 'A native plugin for DeepSeek Harness',
    'intro.label': 'THE PRACTICE',
    'intro.title': 'Big repositories don’t explain themselves.\nGood questions make them legible.',
    'intro.body':
      'Ask about a feature. See the pieces it touches. Read the implementation with its evidence in view. Then write down what changed in your understanding, linked to the exact source.',
    'method.label': 'A READING LOOP',
    'method.title': 'From “what is this?”\nto “I can explain it.”',
    'method.subtitle': 'One workspace for the steps you already take with an agent.',
    'method.k1': 'ORIENT',
    'method.t1': 'Find the right shape',
    'method.b1':
      'Start with a feature, not a directory tour. Clew gathers entry points, modules and likely reading paths to give the first question some context.',
    'method.f1': 'Guided repository overview',
    'method.k2': 'TRACE',
    'method.t2': 'Keep kinds of evidence apart',
    'method.b2':
      'Browse parser-resolved imports as a code map. Ask for a feature walkthrough as a separate, source-cited learning map. Static structure never pretends to be runtime order.',
    'method.f2': 'Static edges · cited steps',
    'method.k3': 'SYNTHESIZE',
    'method.t3': 'Keep the insight, not just the chat',
    'method.b3':
      'Write a long-form Markdown note. Link a claim to a file and line, preview as you write, then return to that exact place when the idea needs checking.',
    'method.f3': 'Live Markdown · source links',
    'method.languagesLabel': 'Parser-backed reading for',
    'cases.label': 'FIELD NOTES',
    'cases.title': 'Different codebases.\nDifferent things to notice.',
    'cases.subtitle':
      'Real local checkouts used to inspect the shape and limits of Clew’s source map.',
    'cases.model': 'VLA · PYTHON',
    'cases.files': 'indexed files',
    'cases.edges': 'module links',
    'cases.imports': 'local imports',
    'analysis.extractTitle': 'Read source facts',
    'analysis.extractBody':
      'Parse imports from supported source files. No project build or script execution.',
    'analysis.groupTitle': 'Compose module links',
    'analysis.groupBody':
      'Group by package and source boundaries. Count excluded files and unresolved imports separately.',
    'analysis.inspectTitle': 'Open the evidence',
    'analysis.inspectBody':
      'Focus an arc in Atlas, follow a dependency to its import line and ask a question with that line selected.',
    'cases.openpiTitle': 'Where does an action chunk come from?',
    'cases.openpiBody':
      'For π0.5, start with the pi05 flag in Pi0Config. In Pi0.sample_actions, follow the noisy action chunk through each denoising step. Look for the time update that ends the loop.',
    'cases.openvlaTitle': 'How is a vision-language model turned into actions?',
    'cases.openvlaBody':
      'Open predict_action. The model generates token IDs. Follow their conversion to normalized actions, then check which dimensions the dataset statistics rescale.',
    'cases.infra': 'INFRA · GO',
    'cases.k8sTitle': 'When does a Pod enter binding?',
    'cases.k8sBody':
      'Follow ScheduleOne to the single-Pod branch. Compare scheduling at line 135 with binding at line 142. This index reached the 25,000-file limit. Counts cover a partial snapshot.',
    'cases.inference': 'INFERENCE · PYTHON / CUDA',
    'cases.vllmVisual': 'PAGED KV CACHE · VLLM',
    'cases.vllmTitle': 'How does PagedAttention find a token’s slot?',
    'cases.vllmBody':
      'Inspect BlockTables.compute_slot_mappings on the GPU path. Follow the logical block index into the table, then see how the kernel combines a physical block number and an offset.',
    'cases.seeWorkbench': 'Read the GPU kernel',
    'cases.limitTitle': 'Two smaller reading paths',
    'cases.limitBody':
      'In DeepSeek-V3, compare the two attention paths in MLA.forward. For Qwen2.5-VL, trace image features inside Transformers. The Qwen sample covers just the five files in that model directory.',
    'cases.methodNote':
      'Pinned sources · Static imports · Check coverage and reproduce the results ↗',
    'workbench.label': 'AT THE DESK',
    'workbench.title': 'The reading surface,\nnot another chat window.',
    'workbench.subtitle': 'Source, structure and notes stay in reach while the question changes.',
    'workbench.select': 'SELECT A VIEW',
    'showcase.t1': 'Learning map',
    'showcase.t2': 'Study report',
    'showcase.t3': 'Line comments',
    'showcase.t4': 'Markdown notebook',
    'showcase.c1':
      'Choose an element to inspect its responsibilities, then open the source evidence.',
    'showcase.c2': 'A feature walkthrough, its cited steps and a clear next question.',
    'showcase.c3': 'A focused code comment attached to the exact line.',
    'showcase.c4': 'A long-form note with links back to the implementation.',
    'promise.label': 'THE CONTRACT',
    'promise.title': 'Stay curious.\nKeep your bearings.',
    'promise.p1t': 'Your repositories stay read-only.',
    'promise.p1b': 'Clew reads source and never runs repository scripts.',
    'promise.p2t': 'Claims point back to code.',
    'promise.p2b':
      'Check the cited line yourself. AI interpretation is labeled separately from parser evidence.',
    'promise.p3t': 'Notes belong to your study.',
    'promise.p3b': 'Build a Markdown notebook with links to files and exact lines.',
    'start.agent': 'INSTALL WITH YOUR AGENT',
    'start.manual': '01 / MANUAL INSTALL',
    'start.prompt':
      'Install Clew in my DeepSeek Harness web profile using https://raw.githubusercontent.com/xzwsloser/clew/main/INSTALL.md and verify that it loads. Tell me how to open it. Preserve existing settings and local changes. Never print secrets or login URLs.',
    'start.copyPrompt': 'Copy prompt',
    'start.guide': 'Review the guide ↗',
    'start.label': 'BEGIN A READING SESSION',
    'start.title': 'Bring a question.\nFind your way in.',
    'start.body':
      'Clew runs as a native DeepSeek Harness plugin. Build it once, import a repository, and start wherever your curiosity points.',
    'start.copy': 'COPY',
    'start.copied': 'COPIED',
    'start.failed': 'SELECTED · COPY MANUALLY',
    'start.github': 'Read the repository and full setup guide',
    'footer.tagline': 'Find your way through complex codebases.',
  },
  zh: {
    'nav.badge': '只读源码学习工作台',
    'nav.method': '怎么工作',
    'nav.cases': '项目实读',
    'nav.workbench': '工作台',
    'nav.start': '开始使用',
    'hero.eyebrow': '给陌生代码库的一份阅读地图',
    'hero.title': '读懂一个想法，\n先读懂它的代码。',
    'hero.lead':
      '从一个功能问题出发，沿着实现它的代码往下读。Clew 帮你建立地图、核对解释依据，并把阅读笔记连回你看过的源码。',
    'hero.primary': '开始阅读',
    'hero.secondary': '看看真实项目',
    'hero.languages': '种语言',
    'hero.noLsp': '无需 LSP',
    'hero.setup': '开箱即用索引',
    'hero.readOnly': '只读',
    'hero.safe': '从设计上保证',
    'hero.schematic': 'OPENPI · 215abfb',
    'hero.legendStatic': '点击弧段打开模块',
    'hero.legendInferred': '点击曲线查看导入行',
    'hero.mapNote': '11 个模块 · 15 条依赖',
    'hero.scroll': '沿着线索继续往下',
    'hero.product': 'DeepSeek Harness 原生插件',
    'intro.label': '阅读这件事',
    'intro.title': '大仓库不会主动讲清自己。\n好问题能让线索浮现。',
    'intro.body':
      '问一个功能，看看它牵涉哪些模块，带着源码证据读实现。等理解发生变化，再把结论写下来，链接到具体文件和行。',
    'method.label': '一轮源码学习',
    'method.title': '从“这是什么？”\n到“我能讲清楚了。”',
    'method.subtitle': '把你平时借助 Agent 学源码的几步，放进一个工作区。',
    'method.k1': '建立方向',
    'method.t1': '先看懂整体形状',
    'method.b1':
      '从具体功能开始，而不是漫无目的地逛目录。Clew 汇集入口、模块和建议阅读路径，为第一个问题补上上下文。',
    'method.f1': '仓库导读与阅读路径',
    'method.k2': '跟进线索',
    'method.t2': '分清不同证据',
    'method.b2':
      '源码依赖图展示解析到的静态导入；功能流程则作为独立的、带源码引用的学习图。静态结构不会冒充运行时顺序。',
    'method.f2': '静态依赖 · 源码步骤',
    'method.k3': '写下理解',
    'method.t3': '留下笔记，而不只是聊天',
    'method.b3':
      '用 Markdown 写专题笔记，把观点链接到文件和行号，边写边预览。之后想验证某个想法，可以一键回到那段代码。',
    'method.f3': '实时渲染 · 源码链接',
    'method.languagesLabel': '解析器支持',
    'cases.label': '项目实读札记',
    'cases.title': '代码库各不相同，\n值得留意的线索也不同。',
    'cases.subtitle': '这些真实本地项目用于观察 Clew 源码地图呈现出的结构与边界。',
    'cases.model': '具身智能 · PYTHON',
    'cases.files': '索引文件',
    'cases.edges': '模块连线',
    'cases.imports': '仓内导入',
    'analysis.extractTitle': '读取源码事实',
    'analysis.extractBody': '从支持的源文件解析导入，不构建项目，也不执行仓库脚本。',
    'analysis.groupTitle': '汇总模块依赖',
    'analysis.groupBody': '按包和源码边界划分模块，分别统计已排除文件和未解析的导入。',
    'analysis.inspectTitle': '打开证据位置',
    'analysis.inspectBody': '在 Atlas 聚焦一个模块，沿连线读到导入行，带着选中的源码继续提问。',
    'cases.openpiTitle': '一个动作块是如何产生的？',
    'cases.openpiBody':
      '读 π0.5 时，先看 Pi0Config 的 pi05 开关。再进入 Pi0.sample_actions，观察带噪动作块怎样逐步去噪，找出循环结束的时间条件。',
    'cases.openvlaTitle': '视觉语言模型怎样变成动作？',
    'cases.openvlaBody':
      '打开 predict_action，跟踪生成的 token ID 如何解码成归一化动作，再看哪些维度需要按数据集统计量恢复尺度。',
    'cases.infra': '基础设施 · GO',
    'cases.k8sTitle': 'Pod 在什么时候进入绑定阶段？',
    'cases.k8sBody':
      '从 ScheduleOne 进入单 Pod 分支，对照第 135 行的调度周期和第 142 行的异步绑定。本次达到 25,000 个文件的索引上限，统计仅覆盖部分仓库。',
    'cases.inference': '大模型推理 · PYTHON / CUDA',
    'cases.vllmVisual': '分页 KV 缓存 · VLLM',
    'cases.vllmTitle': 'PagedAttention 怎么找到 token 的槽位？',
    'cases.vllmBody':
      '从 GPU 路径的 BlockTables.compute_slot_mappings 出发，看逻辑块号如何查表，再读内核怎样用物理块号和块内偏移算出槽位。',
    'cases.seeWorkbench': '阅读 GPU 内核',
    'cases.limitTitle': '两个适合精读的模型入口',
    'cases.limitBody':
      '在 DeepSeek-V3 的 MLA.forward 中对照两种注意力实现。再到 Transformers 的 Qwen2.5-VL 目录跟踪图像特征。Qwen 样本只覆盖该模型目录中的五个文件。',
    'cases.methodNote': '固定版本 · 静态导入 · 查看覆盖范围和复测步骤 ↗',
    'workbench.label': '工作台一瞥',
    'workbench.title': '这里是阅读源码的地方，\n不只是另一个聊天窗口。',
    'workbench.subtitle': '问题变化时，源码、结构和笔记始终触手可及。',
    'workbench.select': '切换阅读视图',
    'showcase.t1': '专题学习图',
    'showcase.t2': '学习报告',
    'showcase.t3': '行内批注',
    'showcase.t4': 'Markdown 笔记',
    'showcase.c1': '选中一个模块查看职责，再打开对应的源码依据。',
    'showcase.c2': '把功能讲解、源码步骤和接下来要观察的问题放在一起。',
    'showcase.c3': '把代码注释锚定在具体行上。',
    'showcase.c4': '写下完整专题笔记，并链接回实现代码。',
    'promise.label': '使用约定',
    'promise.title': '保持好奇，\n也不迷失方向。',
    'promise.p1t': '仓库始终只读。',
    'promise.p1b': 'Clew 读取源码，不会运行仓库脚本。',
    'promise.p2t': '解释可以追溯到代码。',
    'promise.p2b': '自己核对引用行。AI 解读会与解析器确认的证据分开标识。',
    'promise.p3t': '笔记属于你的学习过程。',
    'promise.p3b': '用 Markdown 记录想法，并链接到文件和具体行。',
    'start.agent': '交给编程助手安装',
    'start.manual': '01 / 手动安装',
    'start.prompt':
      '请按照 https://raw.githubusercontent.com/xzwsloser/clew/main/INSTALL.md 为我安装 Clew 到 DeepSeek Harness 的 web 配置，验证插件已加载并告诉我如何打开。保留已有配置和本地改动，不要输出密钥或登录链接。',
    'start.copyPrompt': '复制提示词',
    'start.guide': '查看安装文档 ↗',
    'start.label': '开始一轮源码学习',
    'start.title': '带着一个问题来，\n循着线索读进去。',
    'start.body':
      'Clew 以 DeepSeek Harness 原生插件运行。构建并注册后，导入仓库，从你最感兴趣的地方开始。',
    'start.copy': '复制',
    'start.copied': '已复制',
    'start.failed': '已选中，请手动复制',
    'start.github': '查看源码仓库与完整安装指南',
    'footer.tagline': '循着线索，读懂复杂源码。',
  },
};

const SHOTS = {
  'allocation-zh': 'showcase.c1',
  'allocation-report-zh': 'showcase.c2',
  'inline-zh': 'showcase.c3',
  'notebook-zh': 'showcase.c4',
};
let language = navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';

function applyLanguage(next) {
  language = next;
  const dict = COPY[language];
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const value = dict[el.dataset.i18n];
    if (!value) continue;
    if (value.includes('\n') && ['H1', 'H2'].includes(el.tagName)) {
      const [first, second] = value.split('\n', 2);
      const emphasis = document.createElement('em');
      emphasis.textContent = second;
      el.replaceChildren(document.createTextNode(first), document.createElement('br'), emphasis);
    } else {
      el.textContent = value;
    }
  }
  const title =
    language === 'zh' ? 'Clew — 读懂想法背后的代码' : 'Clew — Read the code behind the idea';
  document.title = title;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute(
      'content',
      language === 'zh'
        ? '只读源码学习工作台：探索架构、核对代码证据，并写下链接到源码的 Markdown 笔记。'
        : 'A read-only source code learning workbench for tracing architecture, checking evidence, and keeping linked Markdown notes.',
    );
  const langButton = document.getElementById('lang-toggle');
  if (langButton) langButton.textContent = language === 'zh' ? 'EN' : '中文';
  if (langButton)
    langButton.setAttribute('aria-label', language === 'zh' ? '切换语言' : 'Switch language');
  document
    .getElementById('theme-toggle')
    ?.setAttribute('aria-label', language === 'zh' ? '切换颜色主题' : 'Toggle color theme');
  const themeLabel = document.querySelector('[data-theme-label]');
  if (themeLabel)
    themeLabel.textContent =
      language === 'zh'
        ? document.documentElement.dataset.theme === 'dark'
          ? '浅色'
          : '深色'
        : document.documentElement.dataset.theme === 'dark'
          ? 'Light'
          : 'Dark';
  const activeShot = document.querySelector('.shot-btn.active')?.dataset.shot;
  if (activeShot) updateCaption(activeShot);
}

function updateCaption(shot) {
  const caption = document.getElementById('showcase-caption');
  if (caption) caption.textContent = COPY[language][SHOTS[shot]];
  const image = document.getElementById('showcase-img');
  if (image)
    image.alt =
      language === 'zh'
        ? 'Clew 中阅读 vLLM PagedAttention 的工作台截图'
        : 'Clew workbench exploring vLLM PagedAttention';
}

document
  .getElementById('lang-toggle')
  ?.addEventListener('click', () => applyLanguage(language === 'en' ? 'zh' : 'en'));
document.getElementById('theme-toggle')?.addEventListener('click', () => {
  document.documentElement.dataset.theme =
    document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyLanguage(language);
});

for (const button of document.querySelectorAll('.shot-btn')) {
  button.addEventListener('click', () => {
    const shot = button.dataset.shot;
    if (!shot || !SHOTS[shot]) return;
    document.querySelectorAll('.shot-btn').forEach((item) => {
      item.classList.toggle('active', item === button);
      item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
    });
    const image = document.getElementById('showcase-img');
    if (image) image.src = `./assets/screenshots/${shot}.png`;
    updateCaption(shot);
  });
}

function bindCopy(buttonId, sourceId) {
  const button = document.getElementById(buttonId);
  const source = document.getElementById(sourceId);
  let timer;
  button.addEventListener('click', async () => {
    const text = source.innerText.trim();
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = COPY[language]['start.copied'];
    } catch {
      const selection = window.getSelection();
      selection?.selectAllChildren(source);
      button.textContent = COPY[language]['start.failed'];
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      button.textContent = COPY[language][button.dataset.i18n];
    }, 2000);
  });
}
bindCopy('copy-install', 'install-commands');
bindCopy('copy-prompt', 'install-prompt');

applyLanguage(language);
