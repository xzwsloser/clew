<img src="https://raw.githubusercontent.com/xzwsloser/clew/main/assets/brand/clew-icon-128.png" width="64" height="64" alt="Clew" />

# Clew for DeepSeek Harness

[简体中文](https://github.com/xzwsloser/clew/blob/main/README.zh-CN.md) · [Installation and screenshots](https://github.com/xzwsloser/clew#install) · [Help](https://github.com/xzwsloser/clew/blob/main/HELP.md)

## Install with an agent

[Review the guide](https://github.com/xzwsloser/clew/blob/main/INSTALL.md) or paste this prompt into a coding agent on your DSH host.

```text
Install Clew in my DeepSeek Harness web profile using https://raw.githubusercontent.com/xzwsloser/clew/main/INSTALL.md and verify that it loads. Tell me how to open it. Preserve existing settings and local changes. Never print secrets or login URLs.
```

## Start reading

Open **Clew** in DSH Web, import a repository and ask how a feature works. Open Atlas to inspect static imports and jump to source without a model. Explore component dependencies and select a report entry to read the underlying code. Add line comments or keep Markdown pages with source links in Notebook.

Clew uses DSH model settings and storage. Questions may share source excerpts and conversation context with the selected provider. Architecture diagrams are AI interpretations. Clew does not edit or run imported code.

Tested with Node.js 24+ and DSH Web 0.2.1-rc.5. Git and ripgrep are recommended.

[MIT license](https://github.com/xzwsloser/clew/blob/main/LICENSE)
