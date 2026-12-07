---
title: "Code Mode 深度解析：Coding Agent 的新执行范式"
summary: "agent 从逐次调用 JSON 工具，进化为写一段代码编排所有工具：Claude Code、Cloudflare MCP、Codex 与 CodeAct 背后的原理、架构与边界。"
publishedAt: "2026-11-28T12:00:00-08:00"
category: "长文"
tags: ["agents","harness","code-mode"]
interactive: "/notes/interactive/code-mode-explained/"
---

Code Mode 把多步串行的 LLM 往返压缩为一次脚本生成与本地并发执行，大型工具集的 schema 与中间态 token 消耗大幅下降。这篇拆解几种主流实现的沙箱运行时、适用场景和工程边界。

<div class="tags"><span>TECHNICAL MONOGRAPH · AGENT ARCHITECTURE</span> <span>CLAUDE CODE · MCP · CODEX · CODEACT</span></div>

当 AI Agent 从“一问一答地调用 JSON 工具”进化&#x4E3A;**“编写并执行一段代码来编排所有工具”**，上下文膨胀、工具调用税与长链路延迟被彻底重构。本页完整拆解 **Claude Code、Cloudflare MCP、OpenAI Responses/Codex 及 CodeAct** 背后的核心原理、底层架构、适用场景与工程边界。

<div class="cards"><div class="card"><div>-90%~99%</div><div>大型工具集 Schema 与中间态 Token 消耗降幅</div></div><div class="card"><div>N → 1</div><div>多步串行 LLM 往返压缩为单次脚本生成与本地并发</div></div><div class="card"><div>V8 / WASM</div><div>主流沙箱运行时：Isolate、QuickJS 或容器 REPL</div></div><div class="card"><div>Data ⊥ Ctrl</div><div>数据平面（沙箱内存）与控制平面（LLM 上下文）解耦</div></div></div>

## 什么是 Code Mode？从“工具乒乓”到“代码编排”

在传统的 Coding Agent（基于 ReAct + JSON Function Calling）中，大模型与外部世界交互的方式非常机械：模型输出一个 JSON 请求调用某个工具（如 `Read`、`Grep` 或某个 MCP 接口）→ 宿主执行 → 把**完整原始输出**塞回 LLM 的上下文窗口 → 模型再思考下一步。这种模式在面对 20 个文件或 100 个 API 时，会产生严重&#x7684;**“工具调用税（Tool-Calling Tax）”**。

**Code Mode（代码模式 / Programmatic Tool Calling）** 彻底改变了这一交互协议：Agent 不再一次只调用一个 JSON 工具，而是把所有可用工具（本地文件、Shell、MCP 服务器、外部 API）暴露为沙箱里的**类型化代码接口（TypeScript / JavaScript / Python SDK）**。大模型一次性写出一小段可执行脚本，在隔离运行时里完成**循环、并发、条件分支、错误重试和数据清洗**，最后只把提炼后的极简结果返回给大模型的上下文。

<div class="callout"><div>💡 一句话直觉类比</div><p><strong>传统 Tool Calling</strong> 像是架构师每查一行日志、每改一个文件，都要亲自发邮件给实习生，等实习生把整本 500 页日志复印寄回来，架构师翻完再发下一封邮件；<br><strong>Code Mode</strong> 则是架构师直接写好一段 20 行的自动化脚本发过去：“把这 50 个服务配置并行拉下来，过滤出超时的，去 Jira 查关联单号，只把最终 5 条异常摘要发给我。”</p></div>

### 为什么这是一种更符合第一性原理的设计？

<div class="cards"><div class="card"><span>原理 01 · 训练分布</span><h4>LLM 天生更擅长写代码，而非填 JSON</h4><p>大模型在预训练阶段见过数万亿行真实 TypeScript/Python 代码，却只见过极少量人工合成的嵌套 JSON Tool Schema。用代码调用 API 与模型的固有能力分布高度对齐，组合复杂逻辑的准确率显著更高。</p></div><div class="card"><span>原理 02 · 平面解耦</span><h4>数据平面与控制平面分离</h4><p>这是计算机系统经典的架构思想。传统模式把庞大的原始数据（日志、JSON 列表）全部塞进 LLM 上下文（控制平面）；Code Mode 将中间态数据留在沙箱内存（数据平面），LLM 只保留高信噪比决策信息。</p></div><div class="card"><span>原理 03 · 图灵完备</span><h4>原生控制流与确定性计算</h4><p>JSON 工具调用没有 <code>for</code>、<code>if/else</code>、<code>try/catch</code> 或 <code>Promise.all</code>。把计数、正则匹配、排序聚合交给真正的 JS/Python 引擎，既消灭了多轮往返延迟，又彻底消除了 LLM 算术与计数幻觉。</p></div></div>

## 动态对比模拟器：传统循环 vs Code Mode

点击下方按钮切换两种执行模式，并运行模拟追踪，直观感受同一个真实工程任务在 **LLM 往返次数、Token 消耗与上下文污染** 上的量级差异。

**测试任务**：扫描仓库内 40 个微服务的 `config.yaml`，找出 `timeout > 30s` 的服务，通过 GitHub MCP 查询最近一次修改人，并生成修复清单。

### 传统 Tool-Call 乒乓模式

| 步骤 | Token | 说明 | 往返次数 | 累计 Token |
| - | - | - | - | - |
| LLM · Turn 1 | +18,200 tok | 加载 65 个本地+MCP 工具 JSON Schema，请求 Glob("services/\*/config.yaml") | 1 次 | 18,200 tokens |
| HOST · Glob | +1,100 tok | 返回 40 个文件路径，全部写入上下文窗口 | 1 次 | 19,300 tokens |
| LLM · Turn 2\~10 | +24,500 tok | 分批调用 Read() 读取前 10 个 config.yaml... | 10 次 | 43,800 tokens |
| CONTEXT BLOAT | +36,800 tok | Turn 11\~35：剩余 30 份完整 YAML 涌入上下文（其中 36 份根本未超时，纯噪音！） | 35 次 | 80,600 tokens |
| LLM · Turn 36\~41 | +14,200 tok | 在臃肿上下文中人工比对出 4 个超时服务，依次调用 mcp_github_commits() | 41 次 | 94,800 tokens |
| MCP RAW PAYLOAD | +21,400 tok | GitHub MCP 返回 4 份完整 Commit JSON（含 diff/tree/headers 等冗余字段） | 41 次 | 116,200 tokens |
| LLM · Turn 42 (Done) | 总计 116.2K tok | 生成最终修复清单。耗时 \~78 秒，上下文已严重膨胀。 | 42 次 | 116,200 tokens |

- **LLM 推理往返次数 (Round-Trips)**：42 次。每一步判断都需要一次完整的 LLM Prefill + Decode 往返
- **上下文累计 Token 占用**：116,200 tokens（上限 128,000）。94% 的 Token 浪费在工具定义、未命中文件与原始 JSON 上
- **有效信噪比 (Signal-to-Noise)**：6%。极低：上下文充斥海量无关配置，极易引发注意力退化

### Code Mode 代码编排模式

| 步骤 | Token | 说明 | 往返次数 | 累计 Token |
| - | - | - | - | - |
| LLM · Turn 1 | +1,400 tok | 仅加载轻量工具声明，一次性生成 18 行 JS 编排脚本（含并发与过滤逻辑） | 1 次 | 1,400 tokens |
| SANDBOX · V8/REPL | 0 LLM tok | 执行 glob() + Promise.all 并发读取 40 份 YAML → 原始文本仅存于沙箱堆内存 | 1 次 | 1,400 tokens |
| SANDBOX · Filter | 0 LLM tok | 本地正则精确筛选 timeout > 30s，立即丢弃 36 份正常配置（不污染上下文） | 1 次 | 1,400 tokens |
| HOST BRIDGE · MCP | 0 LLM tok | 通过宿主权限校验并发查询 4 个超时服务的 GitHub Commit，仅提取 author 字段 | 1 次 | 1,400 tokens |
| LLM · Turn 2 (Done) | +2,400 tok (总计 3.8K) | 沙箱仅回传 4 条精炼 JSON 摘要，模型直接输出高质量修复清单。耗时 \~4.2 秒！ | 2 次 | 3,800 tokens |

- **LLM 推理往返次数 (Round-Trips)**：2 次。仅需 1 次代码生成 + 1 次结果总结，中间 45 次工具调用全部在本地闭环
- **上下文累计 Token 占用**：3,800 tokens（上限 128,000）。相比传统模式节省 \~96.7% Token，且支持更大规模并发
- **有效信噪比 (Signal-to-Noise)**：91%。极高：模型上下文始终保持干净，推理准确率显著更高

### 真实执行载荷对比

Traditional JSON Tool Loop

<span class="pill" data-tone="red">45+ 轮往返 / ~118K Tokens</span>

```
// Turn 1: 先列出文件
{ "tool": "Glob", "args": { "pattern": "services/*/config.yaml" } }
// ← 返回 40 个路径写入上下文...

// Turn 2..41: 逐个或分批读取 40 个文件
{ "tool": "Read", "args": { "path": "services/auth/config.yaml" } }
// ← 整份 200 行 YAML 塞进上下文 (哪怕 timeout 正常!)
{ "tool": "Read", "args": { "path": "services/billing/config.yaml" } }
// ... 重复 38 次，上下文迅速被无关配置撑爆 ...

// Turn 42..45: 对超时的 4 个服务依次调 MCP
{ "tool": "mcp_github_commits", "args": { "path": "..." } }
// ← 每次返回庞大的 GitHub Commit JSON
```

Code Mode (Sandboxed JS/TS Script)

<span class="pill" data-tone="green">1 次生成 / ~3.8K Tokens</span>

```
// 单次生成并在沙箱中并发执行，中间数据不进入 LLM 上下文
const files = await tools.glob("services/*/config.yaml");

const hits = (await Promise.all(files.map(async (path) => {
  const text = await tools.read({ path });
  const m = text.match(/timeout:\s*(\d+)s/);
  if (!m || Number(m[1]) <= 30) return null;

  const commit = await mcp.github.lastCommit({ path });
  return { path, timeout: Number(m[1]), author: commit.author };
}))).filter(Boolean);

// 只有最终 4 条精炼 JSON 返回给大模型！
return { totalScanned: files.length, violations: hits };
```

## 底层架构解剖：四层链路与安全护栏

很多人初听 Code Mode 会担心：“让大模型直接写代码执行，岂不是裸奔？岂不是绕过了权限检查？” 实际上，成熟的工程实现（如 Claude Code、Cloudflare Workers、OpenAI V8 Sandbox）采用**严格的四层隔离与宿主桥接架构**。

<figure class="svg-figure"><svg viewBox="0 0 860 320" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Code Mode 架构图"><rect x="0" y="0" width="860" height="320" rx="10" fill="#FAF8F3"></rect><defs><marker id="cm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#4A4944"></path></marker><marker id="cm-arrowAccent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#C84B28"></path></marker><marker id="cm-arrowGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0F6E5C"></path></marker></defs><rect x="16" y="18" width="215" height="284" rx="10" fill="#FBEAE4" stroke="#C84B28" stroke-width="1.5" stroke-dasharray="5 3"></rect><text x="30" y="42" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="#C84B28">CONTROL PLANE (LLM)</text> <rect x="30" y="60" width="187" height="74" rx="7" fill="#FFFFFF" stroke="#DDD7C9"></rect><text x="44" y="84" font-family="IBM Plex Sans, sans-serif" font-size="13" font-weight="700" fill="#161614">大模型推理层</text> <text x="44" y="103" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#4A4944">仅见精简 .d.ts / search()</text> <text x="44" y="120" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#4A4944">输出 JS/TS 编排脚本</text> <rect x="30" y="196" width="187" height="88" rx="7" fill="#FFFFFF" stroke="#0F6E5C" stroke-width="1.5"></rect><text x="44" y="220" font-family="IBM Plex Sans, sans-serif" font-size="13" font-weight="700" fill="#0F6E5C">极简上下文回流</text> <text x="44" y="240" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#4A4944">只接收过滤/聚合后的</text> <text x="44" y="257" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#4A4944">stdout / return 摘要</text> <text x="44" y="274" font-family="JetBrains Mono, monospace" font-size="10" fill="#0F6E5C">Token 消耗降低 90%+</text> <rect x="275" y="18" width="285" height="284" rx="10" fill="#15171A" stroke="#2D323A" stroke-width="1.5"></rect><text x="292" y="42" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="#6EE7B7">DATA PLANE (SANDBOX RUNTIME)</text> <rect x="292" y="60" width="251" height="102" rx="7" fill="#1E2126" stroke="#374151"></rect><text x="306" y="84" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600" fill="#E6E9EF">V8 Isolate / QuickJS / REPL</text> <text x="306" y="106" font-family="JetBrains Mono, monospace" font-size="11" fill="#93C5FD">• top-level await &#x26; Promise.all</text> <text x="306" y="125" font-family="JetBrains Mono, monospace" font-size="11" fill="#93C5FD">• for / if / regex / JSON.parse</text> <text x="306" y="144" font-family="JetBrains Mono, monospace" font-size="11" fill="#9CA3AF">无直接文件系统/网络权限</text> <rect x="292" y="182" width="251" height="102" rx="7" fill="#1E2126" stroke="#0F6E5C"></rect><text x="306" y="206" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600" fill="#6EE7B7">沙箱堆内存 (Local Heap)</text> <text x="306" y="228" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#D1D5DB">暂存 40 份 YAML、10 万行日志</text> <text x="306" y="246" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#D1D5DB">与原始数据库行，执行完即销毁</text> <text x="306" y="266" font-family="JetBrains Mono, monospace" font-size="10" fill="#FBBF24">⚠ 永不直接暴露给 LLM Context</text> <rect x="604" y="18" width="240" height="284" rx="10" fill="#E6EFFA" stroke="#1E4E8C" stroke-width="1.5"></rect><text x="620" y="42" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="#1E4E8C">HOST BRIDGE &#x26; GUARDRAILS</text> <rect x="620" y="60" width="208" height="96" rx="7" fill="#FFFFFF" stroke="#1E4E8C"></rect><text x="634" y="84" font-family="IBM Plex Sans, sans-serif" font-size="13" font-weight="700" fill="#1E4E8C">权限与安全拦截层</text> <text x="634" y="104" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#4A4944">• PreToolUse Hooks</text> <text x="634" y="121" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#4A4944">• allow / ask / deny 规则</text> <text x="634" y="138" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#4A4944">• 安全分类器 (Classifier)</text> <rect x="620" y="182" width="208" height="102" rx="7" fill="#FFFFFF" stroke="#DDD7C9"></rect><text x="634" y="206" font-family="IBM Plex Sans, sans-serif" font-size="13" font-weight="700" fill="#161614">真实外部能力</text> <text x="634" y="226" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#4A4944">• Local FS (Read/Edit/Grep)</text> <text x="634" y="244" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#4A4944">• Shell / Bash 终端</text> <text x="634" y="262" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#4A4944">• MCP Servers (DB/Git/API)</text> <path d="M 217 97 L 288 97" stroke="#C84B28" stroke-width="2" marker-end="url(#cm-arrowAccent)"></path><text x="234" y="88" font-family="JetBrains Mono, monospace" font-size="10" fill="#C84B28">JS 脚本</text> <path d="M 292 240 L 222 240" stroke="#0F6E5C" stroke-width="2" marker-end="url(#cm-arrowGreen)"></path><text x="232" y="232" font-family="JetBrains Mono, monospace" font-size="10" fill="#0F6E5C">精炼结果</text> <path d="M 543 108 L 616 108" stroke="#4A4944" stroke-width="1.8" marker-end="url(#cm-arrow)"></path><text x="556" y="100" font-family="JetBrains Mono, monospace" font-size="10" fill="#4A4944">RPC 调用</text> <path d="M 616 232 L 547 232" stroke="#4A4944" stroke-width="1.8" marker-end="url(#cm-arrow)"></path><text x="556" y="224" font-family="JetBrains Mono, monospace" font-size="10" fill="#4A4944">原始数据</text><path d="M 724 156 L 724 178" stroke="#1E4E8C" stroke-width="1.8" marker-end="url(#cm-arrow)"></path></svg></figure>

图 1：Code Mode 的数据平面与控制平面解耦架构 —— 沙箱本身无直接权限，所有工具调用均通过宿主桥接并接受安全拦截

<div class="rows"><div class="row"><div>LAYER 01<small>Schema Compression</small></div><div><h4>按需工具发现与类型化压缩</h4><p>面对拥有 2,500+ 端点的企业级 MCP（例如 Cloudflare 全套 API），传统方式光把 JSON Schema 塞进 System Prompt 就要吃掉 <strong>100 万+ Tokens</strong>。Code Mode 将其折叠为极简的 <code>search()</code> + <code>execute()</code> 两个元工具，或按需加载轻量 TypeScript <code>.d.ts</code> 声明，把入口开销压到 <strong>~1,000 Tokens</strong>。</p></div></div><div class="row"><div>LAYER 02<small>Code Generation</small></div><div><h4>高密度编排代码生成</h4><p>大模型根据任务直接编写一段带 <code>top-level await</code> 的脚本，在代码内自然组合内置工具（<code>Read</code>、<code>Edit</code>、<code>Bash</code>）与 MCP SDK。在 Claude Code 中，这段编排代码默认折叠隐藏以保持对话界面清爽，开发者随时可按 <code>Ctrl+O</code> 展开审查。</p></div></div><div class="row"><div>LAYER 03<small>Sandboxed Runtime</small></div><div><h4>隔离沙箱运行时（V8 / WASM / Container）</h4><p>脚本不会直接在宿主机 Node 进程里裸跑，而是运行在轻量隔离沙箱中（如 Cloudflare V8 Isolate、OpenAI 无状态 V8 运行时、QuickJS-WASM 或本地受限 REPL）。沙箱默认<strong>剥夺直接文件系统、子进程与网络访问能力</strong>，只能调用宿主注入的受控 Tool Proxy。</p></div></div><div class="row"><div>LAYER 04<small>Guardrails &#x26; Hooks</small></div><div><h4>逐调用的宿主权限与安全审查</h4><p>脚本里每执行一次 <code>await tools.edit(...)</code> 或 <code>await tools.bash(...)</code>，都会经由 IPC 桥接回宿主框架，<strong>完整触发原有的 <code>PreToolUse</code> Hook、路径白名单、<code>ask/deny</code> 规则</strong>。在自动权限模式下，安全分类器（Classifier）还会先审查整段编排脚本的意图，防止批量破坏或隐蔽外泄。</p></div></div></div>

## 不止 Claude Code：主流 Coding Agent 与框架横向对比

“Code Mode” 并非某一家公司的孤立功能，而是 2024–2026 年整个 AI Agent 工程界殊途同归的架构收敛。不同厂商虽然叫法各异（Code Mode、Programmatic Tool Calling、`js_repl`、CodeAgent、CodeAct），本质上都在解决同一件事。

<table><thead><tr><th>产品 / 框架</th><th>官方命名 / 特性</th><th>运行时与语言</th><th>核心特色与定位</th></tr></thead><tbody><tr><td><strong>Claude Code</strong><br><span>Anthropic</span></td><td><span class="pill" data-tone="gray">Code Mode</span><br><span class="pill" data-tone="gray">Programmatic Tool Calling</span></td><td>本地隔离 JS 运行时<br>(JavaScript)</td><td>将 <code>Bash</code> / <code>Read</code> / <code>Edit</code> / <code>Grep</code> 与 MCP 统一编排为隐藏 JS 脚本；与现有 Hooks、权限规则无缝复用。API 侧通过 <code>allowed_callers</code> 让工具支持在代码执行容器中调用。</td></tr><tr><td><strong>Cloudflare MCP</strong><br><span>Cloudflare</span></td><td><span class="pill" data-tone="gray">Code Mode for MCP</span></td><td>Cloudflare Workers<br>(V8 Isolate + TS)</td><td>最早在工程界打响“Code Mode”名号的标杆方案。把 2,500+ API 端点压缩为 <code>search()</code> + <code>execute()</code>，让 Agent 写 TypeScript 调 Typed SDK，工具定义 Token 从 1M+ 降至 ~1K。</td></tr><tr><td><strong>OpenAI Codex / API</strong><br><span>OpenAI</span></td><td><span class="pill" data-tone="gray">js_repl</span><br><span class="pill" data-tone="gray">Programmatic Tool Calling</span></td><td>无状态隔离 V8<br>(JS + top-level await)</td><td>在 Responses / Agents API 及 Codex 体系中原生内置 V8 运行时，支持多工具并发编排与本地数据规约，强调低延迟与严格无状态隔离。</td></tr><tr><td><strong>smolagents</strong><br><span>Hugging Face</span></td><td><span class="pill" data-tone="gray">CodeAgent</span></td><td>受限 Python 解释器 / E2B / Docker</td><td>将“代码即动作”作为默认一等公民的开源 Agent 框架，直接抛弃传统 JSON ReAct，用 Python 代码块完成工具调用、变量状态保持与循环控制。</td></tr><tr><td><strong>OpenHands / Pi / 开源 Harnesses</strong></td><td><span class="pill" data-tone="gray">CodeAct</span><br><span class="pill" data-tone="gray">Agent Codemode</span></td><td>QuickJS-WASM / Docker REPL</td><td>源自 2024 年 <em>CodeAct</em> 学术范式，将 MCP 工具动态生成 TS/Python 绑定，运行在极轻量的 WASM 沙箱或容器 REPL 中，兼顾安全性与可移植性。</td></tr></tbody></table>

## 它会在哪里使用？四大高频场景与三大反模式

Code Mode 不是银弹，但在**高扇出（Fan-out）、重过滤（Heavy Filtering）、强组合（Complex Composition）**&#x7684;工程任务中，它能带来数量级的体验跃升。点击下方标签查看具体场景：

### 1. 大型代码库批量审计与重构

在 Monorepo 或数百个文件的项目中执行跨文件模式检查、API 废弃迁移、硬编码密钥扫描或批量配置更新。

<div class="cards"><div class="card"><p><strong>✕ 传统 Tool Calling 痛点</strong></p><p>传统模式：逐个 Grep → 逐个 Read 整个文件 → 逐个 Edit，往往还没改完一半就触发上下文压缩（Compaction），丢失前面改过的状态。</p></div><div class="card"><p><strong>✓ Code Mode 破局方式</strong></p><p>Code Mode：一段脚本并发扫描所有候选文件，用精确正则/AST 逻辑筛选真正需要修改的行，批量执行 Edit 并生成结构化变更报告（成功数、跳过原因、异常文件）。</p></div></div>

<div class="tags"><span>📌 典型场景：迁移 React/API 版本、全局权限审计</span><span>⚡ 收益：Token 降幅 85%+，零遗漏</span></div>

### 2. 海量日志、测试输出与数据清洗

运行大型测试套件（数千条用例）、拉取生产容器日志或查询数据库大表时，原始输出动辄几万行。

<div class="cards"><div class="card"><p><strong>✕ 传统 Tool Calling 痛点</strong></p><p>传统模式：要么截断丢失关键报错堆栈，要么整段塞进上下文导致模型“失忆”或费用飙升。</p></div><div class="card"><p><strong>✓ Code Mode 破局方式</strong></p><p>Code Mode：在沙箱内执行命令或查询后，直接用 JS/Python 对日志去重、按错误类型分组计数、只提取前 3 个典型堆栈和对应源码行号回传给模型。</p></div></div>

<div class="tags"><span>📌 典型场景：CI 失败根因定位、慢查询日志聚合</span><span>⚡ 收益：上下文压缩 95%+，定位更精准</span></div>

### 3. 重度 MCP 跨系统联动（DevOps / 企业集成）

同时挂载 GitHub、Jira/Linear、Sentry、Postgres、Cloudflare、Slack 等多个 MCP，工具总数达到数百甚至上千个。

<div class="cards"><div class="card"><p><strong>✕ 传统 Tool Calling 痛点</strong></p><p>传统模式：光是把所有 MCP 工具的 JSON Schema 塞进 Prompt 就可能吃掉 50K~1M Tokens，还没干活就超限；跨系统 Join 数据需要反复来回搬运。</p></div><div class="card"><p><strong>✓ Code Mode 破局方式</strong></p><p>Code Mode：通过 search() 动态发现接口，用脚本在沙箱内完成多系统数据关联（例如：拉取 Sentry 高频报错 → 查 Git Blame → 关联 Jira 工单 → 汇总排期）。</p></div></div>

<div class="tags"><span>📌 典型场景：Cloudflare 2500+ API、企业多源运维</span><span>⚡ 收益：Schema 压缩 99%，天然支持跨源 Join</span></div>

### 4. 复杂依赖图探索与并行验证

重构核心模块前，需要追踪多层引用关系、并行运行多个子包的类型检查（tsc）与单元测试并对比回归结果。

<div class="cards"><div class="card"><p><strong>✕ 传统 Tool Calling 痛点</strong></p><p>传统模式：串行追踪调用链耗时极长，每多追一层依赖就要多等一轮 LLM 推理。</p></div><div class="card"><p><strong>✓ Code Mode 破局方式</strong></p><p>Code Mode：脚本内用 BFS/DFS 递归遍历引用树，并用 Promise.all 并行触发受影响子包的单测，只把真正失败的用例与依赖路径交回给大模型修复。</p></div></div>

<div class="tags"><span>📌 典型场景：核心库破坏性变更影响面评估</span><span>⚡ 收益：探索速度提升 5~10 倍</span></div>

### 反模式：哪些场景**不需要**（甚至不适合）Code Mode？

<div class="cards"><div class="card"><h4>🚫 杀鸡用牛刀的简单交互</h4><ul><li><strong>单步读写 / 局部微调：</strong>只需读 1 个文件、改 5 行代码时，直接调一次 <code>Read</code> / <code>Edit</code> 更快，写编排脚本反而增加首字生成延迟。</li><li><strong>发散式探索阅读：</strong>当你还没想清楚架构全貌，需要 LLM 边读代码边产生新假设时，一步一停的交互式思考反而更灵活。</li></ul></div><div class="card"><h4>🛑 强合规与不可逆高危操作</h4><ul><li><strong>逐条人工审批（Human-in-the-loop）：</strong>涉及生产库变更、资金划转或敏感权限修改，若业务要求人类逐项核对参数，批量脚本执行会降低可见性。</li><li><strong>弱模型 / 低代码能力模型：</strong>小参数模型在 Code Mode 下容易写错异步语法或幻觉不存在的 SDK 方法，导致反复报错重试，反而得不偿失。</li></ul></div></div>

## 核心作用与深层工程权衡

### 四大核心作用（为什么它成为新一代 Agent 标配）

<div class="cards"><div class="card"><h4>1. 极致 Token 经济性</h4><p>同时砍掉两大开销：<strong>前置 Tool Schema 膨胀</strong>（通过 <code>search</code> / 类型按需加载）与<strong>过程数据污染</strong>（中间结果不回传上下文），复杂任务常可节省 70%~98% 的 Token 费用。</p></div><div class="card"><h4>2. 端到端延迟断崖式下降</h4><p>大模型每次 Prefill + Decode 往往需要数秒。将 20 次串行工具轮次折叠为 1 次脚本生成 + 本地 <code>Promise.all</code> 并发 I/O，执行耗时可从分钟级压缩至秒级。</p></div><div class="card"><h4>3. 抵抗 Context Rot（上下文退化）</h4><p>上下文越长、噪音越多，LLM 的注意力越容易迷失（Lost in the Middle），推理质量断崖下跌。Code Mode 保持上下文短小精悍，反而让模型在长程任务中<strong>更聪明、更不易跑偏</strong>。</p></div><div class="card"><h4>4. 确定性计算卸载</h4><p>让 LLM 数“这 500 行里出现了几次 Error”经常数错；让 JS/Python 去 <code>.filter().length</code> 则是 100% 精确。把确定性计算卸载给代码引擎，LLM 专注高层推理。</p></div></div>

### 不可忽视的四大深层工程挑战

<div class="callout"><div>⚠ 深度思考：工程落地时的四个真实痛点</div><p><strong>1. Prompt Injection × 代码执行的叠加风险：</strong>如果脚本读取了不受信任的外部 Issue/网页内容，且试图动态拼装命令，攻击面比纯 JSON 参数校验更大。因此必须在运行时彻底禁用 <code>eval</code>/网络直连，并对每次宿主工具回调做严格参数与权限校验。<br><strong>2. 部分失败与事务回滚（Partial Failure）：</strong>一段循环修改 30 个文件的脚本，如果在第 17 个文件抛异常，前 16 个已经改了。优秀实践是让 Agent 先跑只读分析（Dry-Run）或结合 Git 分支/快照确保原子性。<br><strong>3. 可观测性与调试体验：</strong>隐藏脚本虽然让聊天流清爽，但一旦结果不符预期，开发者必须能快速展开查看执行了什么代码、中间变量为何被过滤（如 Claude Code 的 <code>Ctrl+O</code> 透视）。<br><strong>4. 状态生命周期管理：</strong>无状态沙箱（每次执行完销毁变量）最安全，但跨步复用大对象不方便；有状态持久化 REPL（如长驻 <code>js_repl</code>）体验极佳，但需要处理内存泄漏与脏状态污染。</p></div>

## Claude Code 中如何使用与观察 Code Mode

在 Anthropic 的 **Claude Code（v2.1.323+）** 中，Code Mode 作为实验性特性提供，默认关闭，开启方式非常简单：

启用方式：环境变量 或 全局配置文件

<span class="pill" data-tone="green">Claude Code v2.1.323+</span>

```
# 方式一：单次会话临时开启
export CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1
claude

# 方式二：写入 ~/.claude/settings.json 持久化开启
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_CODE_MODE": "1"
  }
}
```

<div class="callout"><div>🔎 使用与排查小贴士</div><p>• <strong>透视隐藏脚本：</strong>开启后，Claude Code 会在后台自动判断是否使用 JS 编排。聊天界面默认折叠代码细节，按下 <code>Ctrl + O</code> 即可展开看到 Claude 实际编写并执行的编排脚本。<br>• <strong>适用范围限制：</strong>当前主要面向交互式终端会话与直连 Anthropic 账户/模型，在部分无头自动化参数（如 <code>-p</code>）或特定第三方云网关下默认不启用。<br>• <strong>安全策略完全继承：</strong>你在 <code>settings.json</code> 中配置的所有 <code>PreToolUse</code> Hooks、文件读写规则和 <code>deny/ask</code> 策略，对脚本内部触发的每一次工具调用<strong>依然全部生效</strong>。</p></div>
