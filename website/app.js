const DICT = {
  en: {
    'nav.badge': 'READ-ONLY · DSH NATIVE',
    'nav.features': 'Capabilities',
    'nav.showcase': 'Workbench',
    'nav.benchmarks': 'Benchmarks',
    'nav.install': 'Quick Start',
    'nav.github': 'GitHub',
    'hero.eyebrow': '@clew/dsh-plugin · DeepSeek Harness Web',
    'hero.title': 'Learn a codebase one question at a time.',
    'hero.lead':
      'How does vLLM find a token in the KV cache? Explore the architecture, inspect the lines that calculate its slot and keep a Markdown notebook linked to the code.',
    'hero.ctaInstall': 'Install from source',
    'hero.ctaDocs': 'Explore the workbench',
    'hero.stat1v': '7 Languages',
    'hero.stat1k': 'WASM Tree-sitter',
    'hero.stat2v': 'No LSP',
    'hero.stat2k': 'Local index',
    'hero.stat3v': 'Read-only',
    'hero.stat3k': 'Imported source',
    'features.title': 'Follow a token through PagedAttention',
    'features.subtitle': 'Start with a question, then check the answer against the implementation.',
    'features.c1tag': '01 / ARCHITECTURE',
    'features.c1title': 'Who owns the block table?',
    'features.c1body':
      'Select a component to see its responsibilities. Inspect data transfers and shared layout assumptions separately. Both are AI interpretations.',
    'features.c2tag': '02 / REPORT',
    'features.c2title': 'Why does position 5 map to slot 29?',
    'features.c2body':
      'With block size 4, position 5 is in logical block 1 at offset 1. If that block maps to physical block 7, the slot is 7 × 4 + 1. Open the cited expression to check.',
    'features.c3tag': '03 / READER',
    'features.c3title': 'What changes at the next boundary?',
    'features.c3body':
      'Select the division and remainder expressions and ask about position 8. Write a comment and press Enter to continue on the next line.',
    'features.c4tag': '04 / NOTEBOOK',
    'features.c4title': 'Keep the explanation close to the code',
    'features.c4body':
      'Insert a source link or the report into a Markdown page. Preview as you type and return to the exact lines with a click. Imported files stay unchanged.',
    'showcase.title': 'Inside Clew',
    'showcase.subtitle':
      'Real DSH Web sessions with vLLM. Model explanations can vary by query and checkout.',
    'showcase.t1': 'Architecture',
    'showcase.t2': 'Study report',
    'showcase.t3': 'Line comments',
    'showcase.t4': 'Notebook',
    'showcase.t5': 'Paper theme',
    'showcase.c1':
      'Select a component or go straight to a source line. Arrows are inferred dependencies.',
    'showcase.c2': 'Read the explanation, the source expression and a prompt for what to check.',
    'showcase.c3': 'Press Enter to save a comment and advance one line.',
    'showcase.c4': 'Click a link in the live preview to return to the reader.',
    'showcase.c5':
      'English controls with a saved Chinese analysis. Existing answers keep their original language.',
    'bench.title': 'Validated on Real Multi-Language OSS Codebases',
    'bench.subtitle':
      'Measured end-to-end on Node v26.13.1 with SHA-256 incremental disk caching and zero native compilation.',
    'bench.hRepo': 'Repository',
    'bench.hStack': 'Languages',
    'bench.hScale': 'Files / Symbols',
    'bench.hCold': 'Cold Index',
    'bench.hWarm': 'Warm Cache Hit',
    'install.title': 'Install Clew from source',
    'install.subtitle':
      'Use Node.js 24+, pnpm 12.15.0, Git, ripgrep and DeepSeek Harness. Tested on DSH Web 0.2.1-rc.5.',
    'install.s1t': 'Build & Register Plugin',
    'install.s2t': 'Launch DSH & Import Repo',
    'install.s2d':
      'Open Clew from the left navigation rail, click + Import Repo, and point to any local directory or HTTPS/SSH Git URL.',
    'install.s3t': 'Try a topic',
    'install.s3a': 'Ask how vLLM maps a token position to a physical KV block.',
    'install.s3b': 'Select a report entry and check the code.',
    'install.s3c': 'Insert a source link in Notebook and save with Ctrl / ⌘ + S.',
    'companion.title': 'Check the evidence',
    'companion.lead':
      'A source location is a place to check an explanation. It cannot prove which backend ran. DSH may send snippets and conversation context to the selected model. Check permissions before importing private code.',
    'companion.mark': 'Clew never runs scripts in imported repositories.',
  },
  zh: {
    'nav.badge': '只读工作台 · DSH 原生插件',
    'nav.features': '核心能力',
    'nav.showcase': '真实界面',
    'nav.benchmarks': '多语言实测',
    'nav.install': '快速安装',
    'nav.github': 'GitHub',
    'hero.eyebrow': '@clew/dsh-plugin · DeepSeek Harness Web',
    'hero.title': '从问题出发，读懂源码。',
    'hero.lead':
      'vLLM 怎么在 KV 缓存里找到一个 token？看架构、读槽位计算的关键行，再把推导和源码链接写进学习笔记。',
    'hero.ctaInstall': '从源码安装',
    'hero.ctaDocs': '查看工作台',
    'hero.stat1v': '7 大主流语言',
    'hero.stat1k': 'WASM Tree-sitter',
    'hero.stat2v': '无需 LSP',
    'hero.stat2k': '本地索引',
    'hero.stat3v': '只读',
    'hero.stat3k': '导入源码',
    'features.title': '跟着一个 token 读 PagedAttention',
    'features.subtitle': '先问清楚它要解决什么问题，再用源码验证解释。',
    'features.c1tag': '01 / 架构',
    'features.c1title': '谁维护块表？',
    'features.c1body': '选择一个模块看职责，区分传递的数据和依赖的布局约定。两类关系都是 AI 解读。',
    'features.c2tag': '02 / 学习报告',
    'features.c2title': '位置 5 为什么对应槽位 29？',
    'features.c2body':
      '块大小为 4，位置 5 在逻辑块 1 内，偏移为 1。若查表得到物理块 7，槽位便是 7 × 4 + 1。点报告里的代码核对。',
    'features.c3tag': '03 / 源码',
    'features.c3title': '跨到下一块会怎样？',
    'features.c3body':
      '选中整除和取余的表达式，在同一个对话框追问位置 8 的情况。点行号旁的 ＋ 写注释，按 Enter 继续下一行。',
    'features.c4tag': '04 / 学习笔记',
    'features.c4title': '把推导和代码放在一起',
    'features.c4body':
      '把源码链接或学习报告插入 Markdown 笔记，边写边预览，点击链接回到相应代码。注释和笔记保存在 DSH 中。',
    'showcase.title': '工作台实拍',
    'showcase.subtitle': '截图来自 DSH Web 中的 vLLM 实测。问题和源码版本会影响模型解读。',
    'showcase.t1': '架构',
    'showcase.t2': '学习报告',
    'showcase.t3': '行注释',
    'showcase.t4': '学习笔记',
    'showcase.t5': '暖纸主题',
    'showcase.c1': '选择模块看职责，点击子项直达源码。箭头表示推断的依赖。',
    'showcase.c2': '把设计解释、关键表达式和观察提示放在一起。',
    'showcase.c3': 'Enter 保存行注释并继续下一行。',
    'showcase.c4': '点击实时预览中的源码链接回到阅读器。',
    'showcase.c5': '切换英文界面后，历史分析保留原有语言。',
    'bench.title': '真实多语言开源仓库端到端实测',
    'bench.subtitle': '在 Node v26.13.1 下通过 SHA-256 增量磁盘缓存与零原生编译架构实测验证。',
    'bench.hRepo': '开源仓库',
    'bench.hStack': '技术栈',
    'bench.hScale': '文件 / 符号规模',
    'bench.hCold': '冷构建索引',
    'bench.hWarm': '热缓存复用',
    'install.title': '从源码安装 Clew',
    'install.subtitle':
      '准备 Node.js 24+、pnpm 12.15.0、Git、ripgrep 和 DeepSeek Harness。已在 DSH Web 0.2.1-rc.5 验证。',
    'install.s1t': '构建并注册插件',
    'install.s2t': '启动 DSH 并导入仓库',
    'install.s2d':
      '在左侧栏打开 Clew，点击「导入仓库」，选择任意本地源码路径或 HTTPS/SSH Git 地址。',
    'install.s3t': '试读一个功能',
    'install.s3a': '问问 vLLM 如何把 token 位置映射到物理 KV 块。',
    'install.s3b': '选择报告中的条目，核对源码。',
    'install.s3c': '在学习笔记中插入源码链接，按 Ctrl / ⌘ + S 保存。',
    'companion.title': '核对证据',
    'companion.lead':
      '定位到某行代码，还需要判断对应后端是否实际运行。提问时 DSH 可能将源码片段和对话上下文发送给所选模型，分析私有代码前请确认权限。',
    'companion.mark': 'Clew 不会执行导入仓库的脚本。',
  },
};

const SHOT_CAPTION_KEYS = {
  'allocation-zh': 'showcase.c1',
  'allocation-report-zh': 'showcase.c2',
  'inline-zh': 'showcase.c3',
  'notebook-zh': 'showcase.c4',
  'architecture-en': 'showcase.c5',
};

let currentLang = 'en';
let activeShot = 'allocation-zh';

function applyLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  const dict = DICT[lang];
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const key = el.getAttribute('data-i18n');
    if (key && dict[key]) {
      el.textContent = dict[key];
    }
  }
  const captionEl = document.getElementById('showcase-caption');
  const capKey = SHOT_CAPTION_KEYS[activeShot];
  if (captionEl && capKey && dict[capKey]) {
    captionEl.textContent = dict[capKey];
  }
  const shot = document.getElementById('showcase-img');
  if (shot && capKey) shot.alt = dict[capKey];
  updateThemeLabel();
  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) langBtn.textContent = lang === 'en' ? '中文' : 'EN';
}

function updateThemeLabel() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  const button = document.getElementById('theme-toggle');
  if (button)
    button.textContent = currentLang === 'zh' ? (dark ? '浅色' : '深色') : dark ? 'Light' : 'Dark';
}

function toggleTheme() {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  updateThemeLabel();
}

document.getElementById('lang-toggle')?.addEventListener('click', () => {
  applyLanguage(currentLang === 'en' ? 'zh' : 'en');
});

document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);

for (const btn of document.querySelectorAll('.tab-btn')) {
  btn.addEventListener('click', () => {
    const shot = btn.getAttribute('data-shot');
    if (!shot) return;
    activeShot = shot;
    for (const other of document.querySelectorAll('.tab-btn')) {
      other.classList.toggle('active', other === btn);
    }
    const img = document.getElementById('showcase-img');
    if (img) img.setAttribute('src', `./assets/screenshots/${shot}.png`);
    applyLanguage(currentLang);
  });
}

applyLanguage(navigator.language.startsWith('zh') ? 'zh' : 'en');
