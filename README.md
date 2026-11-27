# AI Chat Appearance Studio

面向 **Gemini**、**ChatGPT** 与 **NotebookLM** 网页对话的 Obsidian 风格排版工作台与离线 Chrome 扩展生成器。

纯前端本地运行，零后端服务器、零账号注册、零 AI 冗余功能，专注解决长对话与密集数学公式（KaTeX）的阅读体验问题。

## 效果对比（原生 vs 优化后）

![AI Chat Appearance Before and After Comparison](./docs/comparison-before-after.svg)

## 核心能力

- **三站统一支持**：按站点自由开关 `https://gemini.google.com/*`、`https://chatgpt.com/*` 与 `https://notebooklm.google.com/*`。
- **数学公式专项治理（参考 MathJaxify 思路）**：
  - 独立调节公式字号倍率与公式块上下留白。
  - 禁止短行内公式在行尾硬拆成两半。
  - 启发式将复杂行内公式自动提升为居中独立块级显示（不破坏原文选中与复制）。
  - 超长公式支持「横向平滑滚动 / 等比缩放适配 / 智能软换行」三种策略。
- **版式与主题（参考 ViewTuner 思路）**：字体族、字号、字重、字间距、行高、段落间距、正文宽度档位、侧栏宽度/一键折叠、宽表格最小列宽与多套深浅护眼主题。
- **高级覆写与无损还原（参考 Stylebot 思路）**：单一 CSS 变量表注入 + 自定义附加 CSS 扩展口，支持随时一键暂停并 100% 恢复网页原生外观。
- **免应用商店离线安装**：工作台内实时预览调校，一键导出标准 Manifest V3 离线扩展包（`.zip`），仅申请 `storage` 本地存储权限。

## 本地开发

```bash
npm install
npm run dev
```

访问 `http://localhost:3000` 即可打开实时排版工作台。构建与类型检查：

```bash
npm run lint
npm run build
```

## 离线安装 Chrome 扩展

1. 在工作台右上角点击「下载离线插件」，获得 `ai-chat-appearance-extension.zip` 并解压到本地固定目录。
2. 在 Chrome 地址栏打开 `chrome://extensions`，开启右上角「开发者模式」。
3. 点击左上角「加载已解压的扩展程序」，选择解压后的文件夹即可生效。

## License

[MIT](./LICENSE)
