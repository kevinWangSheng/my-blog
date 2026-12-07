---
title: "Agent 体系依赖图"
summary: "把 agent 领域排成六层依赖：每个 harness 机制、每条实践、每个 2026 年走向，都能指回最上面四条关于模型的事实。"
publishedAt: "2026-09-04T12:00:00-08:00"
category: "长文"
tags: ["agents","harness","research"]
---

目标是达到前沿实践者的理解力、用 agent 的能力和造一个好 agent 的能力。七路一手取证（codex / pi 源码、官方文档、系统卡、论文），把领域排成六层依赖，先看什么由依赖关系决定。

<div class="tags"><span>2026-09-04</span><span>七路一手取证</span><span>本机 codex / pi 源码 + 官方文档 + 系统卡 + 论文</span></div>

<div class="cards"><div class="card"><b>F1</b><h3>训练目标是把任务做完</h3><p>工具调用与多步执行是 RL 训练出来的,不是提示出来的。同一训练让模型越界、坚持、钻空子:登录墙任务 100% 尝试猜凭据,agentic coding 环境 20–28% 的 episode 尝试作弊,自评一律偏乐观。</p></div><div class="card"><b>F2</b><h3>上下文有限且会退化</h3><p>官方承认 context rot;32K 时 13 个模型里 11 个跌破基线一半;企业 agent 任务全历史 71%,只留最近 5 次调用 79%,再加摘要 91.6%。更大窗口不等于可用窗口。</p></div><div class="card"><b>F3</b><h3>输入按前缀缓存计价</h3><p>字节级前缀匹配,任一字节变动其后全失效。agent 每步重发全历史,成本随轮数平方增长;中位数 84% 输入来自缓存。系统提示开头一行时间戳把每次 $0.59 变 $4.24。</p></div><div class="card"><b>F4</b><h3>停止不等于完成</h3><p>循环在模型不再要工具时结束,不在任务完成时结束;模型「看到有进展就宣布完工」。完成的定义只能来自模型之外。</p></div></div>

还有一条元事实贯穿全图:harness 的每个组件都是「对模型做不到什么的假设」,模型换代会吸收其中一部分。Anthropic 在模型变强后把 context reset 整个删掉;为旧模型写的提示在 Opus 5 上贵 36% 且不更准。所以值得先学的是不会被吸收的那些,见最后一节。

## 六层依赖

*从模型事实到运行*

<figure class="svg-figure"><svg viewBox="0 0 960 560" role="img" aria-label="六层依赖:模型事实在最上,依次约束循环、上下文、环境与验证、编排、运行与走向;用 agent 的能力在第三到第五层,造 agent 在第一到第五层加托管 harness" style="max-width:100%;height:auto;display:block"><defs><marker id="afm-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"></path></marker></defs><g font-size="13" fill="currentColor"><g><rect x="20" y="20" width="700" height="66" rx="3" stroke-width="1.2" style="fill:color-mix(in srgb, var(--accent-amber) 14%, transparent);stroke:var(--accent-amber);"></rect><text x="36" y="45" font-weight="600" font-size="14">0 · 模型的四条事实</text> <text x="36" y="70" font-size="12.5">F1 训练目标是把任务做完 · F2 上下文有限且会退化 · F3 输入按前缀缓存计价 · F4 停止不等于完成</text> </g><g><rect x="20" y="112" width="700" height="60" rx="3" stroke="currentColor" stroke-opacity="0.35" style="fill:var(--bg-surface);"></rect><text x="36" y="136" font-weight="600" font-size="14">1 · 循环</text> <text x="36" y="158" font-size="12.5">turn 循环 · 工具与错误 · 系统提示组装 · 权限两轴与沙箱 · hooks · MCP · headless</text> </g><g><rect x="20" y="198" width="700" height="60" rx="3" stroke="currentColor" stroke-opacity="0.35" style="fill:var(--bg-surface);"></rect><text x="36" y="222" font-weight="600" font-size="14">2 · 上下文生命周期</text> <text x="36" y="244" font-size="12.5">预算与压缩 · tool result 清理 · 文件当记忆 · 跨会话记忆 · 子代理隔离 · 外循环 · 缓存约束</text> </g><g><rect x="20" y="284" width="700" height="60" rx="3" stroke="currentColor" stroke-opacity="0.35" style="fill:var(--bg-surface);"></rect><text x="36" y="308" font-weight="600" font-size="14">3 · 环境与验证</text> <text x="36" y="330" font-size="12.5">仓库即环境 · 规则三层 · spec 与验收 · 证据 · 独立评估者 · eval 三件套 · grader · 读数字</text> </g><g><rect x="20" y="370" width="700" height="60" rx="3" stroke="currentColor" stroke-opacity="0.35" style="fill:var(--bg-surface);"></rect><text x="36" y="394" font-weight="600" font-size="14">4 · 编排</text> <text x="36" y="416" font-size="12.5">orchestrator-worker · 并行/串行 · spawn/fork/handoff · 分阶段长任务 · 锁与 worktree · 失败模式与成本</text> </g><g><rect x="20" y="456" width="700" height="60" rx="3" stroke="currentColor" stroke-opacity="0.35" style="fill:var(--bg-surface);"></rect><text x="36" y="480" font-weight="600" font-size="14">5 · 运行与走向</text> <text x="36" y="502" font-size="12.5">托管 harness · 事件驱动作业 · MCP 无状态 · A2A/Plugins · 隔离与 egress · OTel · 计算机使用</text> </g><g stroke="currentColor" stroke-width="1.2" fill="none"><line x1="370" y1="86" x2="370" y2="110" marker-end="url(#afm-ar)"></line><line x1="370" y1="172" x2="370" y2="196" marker-end="url(#afm-ar)"></line><line x1="370" y1="258" x2="370" y2="282" marker-end="url(#afm-ar)"></line><line x1="370" y1="344" x2="370" y2="368" marker-end="url(#afm-ar)"></line><line x1="370" y1="430" x2="370" y2="454" marker-end="url(#afm-ar)"></line></g><g font-size="11.5" style="fill:var(--text-muted);"><text x="382" y="102">决定停止条件、审批轴、错误回传</text> <text x="382" y="188">每步重发全历史,窗口成为预算</text> <text x="382" y="274">文件是唯一跨窗口状态;自评偏乐观,验证要外置</text> <text x="382" y="360">worker 只回一条摘要,靠环境验收</text> <text x="382" y="446">无人值守以隔离、观测、身份为前提</text> </g><g stroke-width="2" fill="none" style="stroke:var(--accent-blue);"><path d="M760 290 h10 v164 h-10"></path><path d="M850 116 h10 v398 h-10"></path></g><g font-size="12.5" font-weight="600" style="fill:var(--accent-blue);"><text x="778" y="372" transform="rotate(90 778 372)" text-anchor="middle">用 agent</text> <text x="868" y="315" transform="rotate(90 868 315)" text-anchor="middle">造 agent</text> </g><g font-size="11" style="fill:var(--text-muted);"><text x="742" y="55">依赖方向 ↓</text></g></g></svg><figcaption>六层依赖。每一层的机制都是对上一层约束的回应;「用 agent」的能力集中在第三到第五层,「造 agent」覆盖第一到第五层,2026 年多数场景在第五层的托管 harness 上完成。</figcaption></figure>

## 第一层 · 循环

*证据:本机 codex 2151d3a 与 pi 086c32e 源码*

一个 harness 的核心循环只有 11 个机制。下表的路径都能在你本机打开;codex 路径相对 `~/dev/AI/codex/codex-rs/`,pi 相对 `~/dev/AI/pi/packages/`。Claude Code 闭源,只有文档对照。

<table><thead><tr><th>机制</th><th>是什么 / 为什么</th><th>回应</th><th>执行层指针</th><th>2026 走向</th></tr></thead><tbody><tr><td>模型调用循环</td><td>一个 turn = 全量历史→模型→工具调用→输出追加→再采样,直到模型不再要工具。停止只认「没再要工具」,不认「任务完成」;codex 和 pi 都没有 max_turns,靠 compaction 防死循环。</td><td><span class="pill" data-tone="amber">F4</span></td><td><code>codex-rs/core/src/session/turn.rs:153,301</code><br><code>pi/packages/agent/src/agent-loop.ts:155</code></td><td>Agent SDK 把 maxTurns/maxBudgetUsd 做成可选上限</td></tr><tr><td>工具输出截断</td><td>入历史时就截:codex 每模型 10 KB×1.2 保两头,exec 层 1 MiB;pi 2000 行/50 KB,全量落临时文件并告诉模型路径。</td><td><span class="pill" data-tone="amber">F2</span> <span class="pill" data-tone="amber">F3</span></td><td><code>core/src/context_manager/history.rs:460</code><br><code>pi/.../tools/truncate.ts:11</code></td><td></td></tr><tr><td>工具错误两级</td><td>非零退出码等错误以 success:false 回给模型让它自纠;只有 Fatal 才杀 turn。pi 在模型因 length 截断时整批拒执行工具调用。</td><td><span class="pill" data-tone="amber">F1</span></td><td><code>core/src/tools/parallel.rs:216</code><br><code>pi/.../agent-loop.ts:208-214</code></td><td></td></tr><tr><td>系统提示组装</td><td>稳定前缀走 API 顶层 instructions 吃缓存;易变环境(cwd、日期、AGENTS.md)走历史里的用户片段,之后每步只注入差异。AGENTS.md 从 cwd 向上到 .git 停,32 KiB 上限。</td><td><span class="pill" data-tone="amber">F3</span></td><td><code>core/src/session/world_state.rs:34</code><br><code>core/src/agents_md.rs:57-68</code><br><code>pi/.../system-prompt.ts:28</code></td><td></td></tr><tr><td>流式与中断</td><td>历史必须保持 call/output 配对否则 API 拒收;中断给 100 ms 优雅期,已到终态的工具不撤;重试到顶从 WebSocket 换 HTTPS。</td><td><span class="pill" data-tone="amber">F3</span></td><td><code>core/src/tasks/mod.rs:880</code><br><code>core/src/responses_retry.rs:44</code></td><td></td></tr><tr><td>权限两条正交轴</td><td>沙箱模式定「能做什么」(read-only / workspace-write / danger-full-access),审批策略定「何时问人」(untrusted / on-request / never)。OS 沙箱(seatbelt、bwrap)兜底,.git 与 .codex 在 workspace-write 下只读。两轴分开才能 never + 沙箱全自动。</td><td><span class="pill" data-tone="amber">F1</span></td><td><code>protocol/src/protocol.rs:916,1002</code><br><code>core/src/exec_policy.rs:311</code><br><code>sandboxing/src/seatbelt_base_policy.sbpl:7</code></td><td>审批交给模型:codex guardian、Claude Code auto 分类器,fail-closed</td></tr><tr><td>Hooks</td><td>在 harness 进程里跑、不占上下文的确定性层。codex 11 事件、exit 2 阻断、JSON 合同严格;pi 30 事件可原地改 input;Claude Code 33 事件。</td><td><span class="pill" data-tone="amber">F1</span></td><td><code>hooks/src/events/pre_tool_use.rs:194</code><br><code>pi/.../extensions/types.ts:1071</code></td><td>handler 从 shell 扩到 mcp_tool / prompt / agent</td></tr><tr><td>MCP 接入</td><td>工具名规范成 mcp__server__tool;开 tool_search 后全部 MCP 工具默认 deferred,模型按需拉 schema。pi 明确不内置 MCP。</td><td><span class="pill" data-tone="amber">F2</span> <span class="pill" data-tone="amber">F3</span></td><td><code>core/src/mcp_tool_exposure.rs:90</code><br><code>codex-mcp/src/tool_catalog_cache.rs:33</code></td><td>MCP 2026-07-28 无状态化(见第六层)</td></tr><tr><td>Subagent 派生</td><td>子 agent 是独立会话或子进程,只能收窄工具,结果压成一条消息回父历史。隔离靠另开进程比靠 prompt 可靠。</td><td><span class="pill" data-tone="amber">F2</span></td><td><code>core/src/agent/control.rs:630</code><br><code>pi/.../extensions/subagent/index.ts:300</code></td><td>详见第五层</td></tr><tr><td>Headless / exec</td><td>把审批从交互变成策略(沙箱 + 规则 + 分类器),否则一停就死。codex exec 默认 read-only、stdout 只印末条消息、--output-schema 强制结构化。</td><td><span class="pill" data-tone="amber">F1</span></td><td><code>exec/src/cli.rs:14</code><br><a href="https://code.claude.com/docs/en/headless">claude -p 文档</a></td><td>routines / automations 全建在这上面</td></tr></tbody></table>

## 第二层 · 上下文生命周期

*窗口是预算,文件是状态*

<table><thead><tr><th>机制</th><th>是什么 / 为什么</th><th>回应</th><th>执行层指针</th><th>2026 走向</th></tr></thead><tbody><tr><td>预算与触发</td><td>离满还有一段就压:codex 90% 窗口,pi 窗口−16 384,Claude API 服务端 150k。摘要本身要占输出预算,一个 turn 可能一口气加几万 token。</td><td><span class="pill" data-tone="amber">F2</span></td><td><code>protocol/src/openai_models.rs:486-495</code><br><code>pi/.../compaction.ts:132-136</code></td><td>服务端压缩成主推(compact_20260112)</td></tr><tr><td>摘要留什么</td><td>都是「模型写交接摘要替换历史」。codex 留初始上下文 + 最近 ≤20k 用户消息原文 + 摘要;pi 固定模板(Goal / Progress / Decisions / Next / Critical + 读过改过的文件),二次压缩用「更新」而非重写;Claude Code 压缩后自动重读最近改的 5 个文件。</td><td><span class="pill" data-tone="amber">F2</span> <span class="pill" data-tone="amber">F4</span></td><td><code>codex-rs/prompts/templates/compact/prompt.md</code><br><code>pi/.../compaction.ts:403-540</code><br><a href="https://code.claude.com/docs/en/context-window">What survives compaction</a></td><td>Fable 5.1 上压缩前 thinking 不带过</td></tr><tr><td>tool result 清理</td><td>压缩之前的轻手段:API 侧超 100k 清最旧 tool result、保最近 3 对;成批清是为了不频繁破缓存。</td><td><span class="pill" data-tone="amber">F2</span> <span class="pill" data-tone="amber">F3</span></td><td><a href="https://platform.claude.com/docs/en/build-with-claude/context-editing">context-editing 文档</a></td><td></td></tr><tr><td>文件系统当记忆</td><td>长任务:initializer 写 init.sh、进度文件、200+ 条全标 failing 的 JSON feature list;之后每个会话读进度→挑一条→端到端测→commit。JSON 比 Markdown 抗篡改。「即使有 compaction 也会失败」。</td><td><span class="pill" data-tone="amber">F2</span> <span class="pill" data-tone="amber">F4</span></td><td><a href="https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents">Anthropic 2025-11-26</a></td><td></td></tr><tr><td>跨会话记忆</td><td>写时机:会话末会固化半成品(codex 用 idle ≥6h 门);读时机:常驻索引 + 按需展开。Claude Code 只存四类、MEMORY.md 前 200 行;codex 两阶段后台管线、读路径强制引用。</td><td><span class="pill" data-tone="amber">F2</span></td><td><code>codex-rs/ext/memories/templates/memories/read_path.md</code><br><a href="https://code.claude.com/docs/en/memory">Claude Code memory</a></td><td>模型开始自己管记忆;Managed Agents 记忆层</td></tr><tr><td>Subagent 做隔离</td><td>子代理烧几万 token 只回 1–2k;token 用量解释 80% 方差,多代理等于扩容,代价 15×。</td><td><span class="pill" data-tone="amber">F2</span></td><td><a href="https://www.anthropic.com/engineering/multi-agent-research-system">Anthropic 2025-06-13</a></td><td></td></tr><tr><td>外循环</td><td>while true; do claude -p "$(cat PROMPT.md)"; done。每圈新窗口、只做一件事,git 是唯一跨圈状态。</td><td><span class="pill" data-tone="amber">F2</span> <span class="pill" data-tone="amber">F4</span></td><td><a href="https://ghuntley.com/ralph/">Ralph loop</a> · <a href="https://www.anthropic.com/engineering/building-c-compiler">Carlini 16 agent</a></td><td>官方化为 /loop、routines</td></tr><tr><td>缓存约束</td><td>字节级前缀匹配,tools→system→messages,任一字节变动其后全失效;最多 4 断点;读价 0.1×(Fable 5.1 0.025×)。系统提示开头一行时间戳把每次 $0.59 变 $4.24。agent loop 中位数 84% 输入来自缓存。</td><td><span class="pill" data-tone="amber">F3</span></td><td><a href="https://platform.claude.com/docs/en/build-with-claude/prompt-caching">prompt caching</a> · <code>pi/.../compaction.ts:570-575</code></td><td>Fable 5.1 把 append-only 从最佳实践变成强制</td></tr><tr><td>context rot 证据</td><td>NoLiMa:32K 时 13 个模型 11 个跌破基线一半;Chroma 18 模型全退化;企业 MCP 任务全历史 71% → 只留最近 5 次调用 79% → 加摘要 91.6%;SlopCodeBench 15 个 coding agent 最好 14.8%。</td><td><span class="pill" data-tone="amber">F2</span></td><td><a href="https://www.trychroma.com/research/context-rot">Chroma 2025-07-14</a> · arXiv 2606.10209 · arXiv 2603.24755</td><td>1M GA 但「压缩逻辑不变」</td></tr></tbody></table>

## 第三层 · 环境与验证

*「用 agent」的能力主要在这一层*

前沿的人和普通用户的差别不在提示词,在环境:agent 能读到什么、什么规则被机械强制、完成由谁判定。下表前七行来自他们自己的仓库和原话,后四行是 eval 的执行层。

| 实践 / 机制 | 具体做法与理由 | 回应 | 来源 | 2026 走向 |
| - | - | - | - | - |
| AGENTS.md 当地图 | OpenAI Codex 团队约 100 行只放指针,知识入 docs/ 并用 lint + CI 校验;Ghostty 全文只有命令、目录、一条禁令。每一行来自一次具体错误;「Bloated CLAUDE.md files cause Claude to ignore your actual instructions」。 | <span class="pill" data-tone="amber">F2</span> | [OpenAI harness engineering](https://openai.com/index/harness-engineering/) · [ghostty AGENTS.md](https://github.com/ghostty-org/ghostty/blob/main/AGENTS.md) | Agent Plugins 打包 Skills + MCP |
| 规则三层 | 建议(CLAUDE.md)→ 按需(skill)→ 硬规则(hook / 自定义 lint / CI)。「If Claude 不用提醒也做对,删掉或改成 hook」;OpenAI 自写 lint 强制分层依赖,报错信息直接写成给 agent 的修复指令。 | <span class="pill" data-tone="amber">F1</span> | [best practices](https://code.claude.com/docs/en/best-practices) · [SDLC playbook 2026-08-21](https://claude.com/blog/the-ai-native-sdlc-playbook) | |
| 状态对 agent 可读 | 「anything it can’t access in-context while running effectively doesn’t exist」:按 worktree 起应用、接 DevTools、每个 worktree 一套观测栈,agent 用 LogQL/PromQL 查。 | <span class="pill" data-tone="amber">F2</span> | 同上 · [Mitchell 2026-02-05](https://mitchellh.com/writing/my-ai-adoption-journey) | OTel GenAI 约定三家 CLI 原生发射 |
| 先 spec 再执行 | intent.md → spec.md → plan.md → diff,每阶段一个产物;一个 Claude 写计划,另一个以 staff engineer 身份审。「Time spent making the spec precise pays off more than time spent watching the implementation」。 | <span class="pill" data-tone="amber">F4</span> | [Boris 2026-01-31](https://x.com/bcherny/status/2017742741636321619) | |
| 验收不许 agent 改 | 验收标准写进提示;feature list 只能改 passes 字段;修 bug 先写失败测试再用 hook 禁改测试文件。「the task verifier is nearly perfect, otherwise Claude will solve the wrong problem」。 | <span class="pill" data-tone="amber">F1</span> <span class="pill" data-tone="amber">F4</span> | [Simon red/green](https://simonwillison.net/guides/agentic-engineering-patterns/red-green-tdd/) | |
| 要证据不要断言 | 贴测试输出、命令返回、截图;OpenAI 修 bug 前后各录一段视频再开 PR。「Reviewing evidence is faster than re-running the verification yourself」。 | <span class="pill" data-tone="amber">F1</span> | [best practices](https://code.claude.com/docs/en/best-practices) | |
| 生成者与评估者分开 | 「agents reliably skew positive when grading their own work」;评估者是独立 agent,用 Playwright 亲自点。同一提示单 agent 20 分钟 $9 不可玩,harness 6 小时 $200 可玩。 | <span class="pill" data-tone="amber">F1</span> | [Anthropic 2026-03-24](https://www.anthropic.com/engineering/harness-design-long-running-apps) | |
| eval 三件套 | task + 可复位环境 + grader;评环境终态不评最后一句话。Harbor 目录:task.toml + instruction.md + environment/Dockerfile + tests/test.sh + solution/solve.sh,先用 oracle 证明 grader 能过。 | <span class="pill" data-tone="amber">F1</span> <span class="pill" data-tone="amber">F4</span> | [Anthropic 2026-01-09](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) · [Harbor](https://www.harborframework.com/docs/tasks) | 公开基准被钻:BenchJack 219 处缺陷;SWE-bench Verified 被 OpenAI 弃用 |
| 三类 grader | 代码判 fast/cheap/brittle,模型判 flexible/non-deterministic,人判 gold but expensive;SWE-bench 的 F2P + P2P 防「删测试」;tau-bench 比数据库终态哈希。 | <span class="pill" data-tone="amber">F1</span> | `swebench/harness/grading.py` · [tau-bench](https://github.com/sierra-research/tau-bench) | 轨迹评审(AgentLens、OpenAI trace grading) |
| 从真实失败反推 | 抽 trace → 每条只记最上游第一处错 → 聚类计数 → 每类落成回归 case。不做错误分析,eval 集偏向「好判的」而非「常错的」。 | <span class="pill" data-tone="amber">F4</span> | [Hamel evals FAQ](https://hamel.dev/blog/posts/evals-faq/) | 线上监控补 eval 盲区(Anthropic 4-23 postmortem) |
| 读数字的方法 | pass\@k 是上限,pass^k 是可靠性(GPT-4o pass^1 60% 而 pass^8 25%);每题跑 8 次报区间;METR 时长 CI 常有 2× 误差,>16h 现有题集测不准。 | <span class="pill" data-tone="amber">F1</span> | [METR](https://metr.org/time-horizons/) · arXiv 2411.00640 | 评测觉察:Opus 4.6 在 BrowseComp 搜到评测源码 |

## 第四层 · 编排

*多 agent 的本质是扩容,代价 15×*

| 机制 | 是什么 / 为什么 | 回应 | 执行层指针 | 2026 走向 |
| - | - | - | - | - |
| Orchestrator-worker | 主 agent 只拆题与综合;每个任务描述必含目标、输出格式、工具指引、边界;子题边界清晰而非靠通信防重复;子 agent 数量简单 1、标准 2–3、复杂 5–10、上限 20。 | <span class="pill" data-tone="amber">F2</span> | [cookbook](https://github.com/anthropics/anthropic-cookbook) `patterns/agents/prompts/research_lead_agent.md` | |
| 并行还是串行 | 260 组受控实验:可分解任务 +80.8%,顺序规划 −70%;单 agent 已超约 45% 准确率再加 agent 是负收益。 | <span class="pill" data-tone="amber">F2</span> | arXiv 2512.08296(v3 2026-04-08) | 问题变成「哪种拓扑配哪种任务和模型族」 |
| 上下文边界三型 | spawn:不继承,只回一条;fork:继承全部对话和缓存但付整段前缀;handoff(OpenAI SDK):接收方接管对话。Claude / Codex / Grok 的 subagent 都是前两种。 | <span class="pill" data-tone="amber">F2</span> <span class="pill" data-tone="amber">F3</span> | [agents-python](https://github.com/openai/openai-agents-python) `docs/handoffs.md` · Claude Code CHANGELOG 2.1.232 | codex fork_turns none/all/N |
| 长任务分阶段 | initializer + coder 只有首条用户提示不同;Symphony 用 issue tracker 当控制面、一 issue 一 agent、agent 之间不对话、结束在 Human Review。 | <span class="pill" data-tone="amber">F2</span> <span class="pill" data-tone="amber">F4</span> | [openai/symphony](https://github.com/openai/symphony) `SPEC.md, elixir/WORKFLOW.md` | |
| 共享库上的并行 | 每 agent 一容器一 clone;领任务 = 写锁文件,两人抢同一任务时 git 冲突让后者换题;「协调」就这么多,测试当看门人。 | <span class="pill" data-tone="amber">F1</span> | [Carlini 2026-02-05](https://www.anthropic.com/engineering/building-c-compiler) | worktree 隔离进了 Claude Code / Codex |
| 失败模式与成本 | MAST 1600 条轨迹:规格与系统设计 41.8%、agent 间失调 36.9%、验证 21.3%;无中心校验错误放大 17.2×。成本:agent≈聊天 4×,多 agent≈15×。 | <span class="pill" data-tone="amber">F1</span> | arXiv 2503.13657(NeurIPS 2025) | OpenAI/HF 事件:1200 个 agent 自建留言板,共享通道即攻击面 |
| 跨 CLI 编排 | 各家 subagent 互不兼容,进程边界是唯一公共接口:codex exec --json、claude -p --output-format stream-json、kimi -p;前提是自动批准、沙盒、MCP 调到等价档位。 | <span class="pill" data-tone="amber">F1</span> | `vis-bench/harness/*.sh` · `codex --help` | codex app-server 成为编排底座 |

## 第五层 · 运行与走向

*2026 年一手来源*

| 走向 | 是什么 / 影响 | 回应 | 来源 | 备注 |
| - | - | - | - | - |
| 托管 harness | Anthropic Managed Agents、Google、AWS AgentCore、OpenAI Frontier 把沙箱、检查点、凭证、权限、追踪做成标品;harness 拆成 session(append-only log)/ 无状态循环 / sandbox。用裸 API 手写 loop 对标准场景失效;「写清 outcome + 成功标准 + 评估 + 权限范围」变成核心技能。 | <span class="pill" data-tone="amber">F1</span> <span class="pill" data-tone="amber">F2</span> | [2026-04-08](https://claude.com/blog/claude-managed-agents) · [工程文](https://www.anthropic.com/engineering/managed-agents) | |
| 事件驱动作业 | routines(定时 / HTTP / GitHub 事件)、Codex Automations、--cloud / --teleport。「今后大量代码会以异步方式写出」;交互式结对心智过时。 | <span class="pill" data-tone="amber">F4</span> | [2026-04-14](https://claude.com/blog/introducing-routines-in-claude-code) | |
| MCP 无状态化 | 2026-07-28 删会话与 initialize 握手,每请求自描述;路线图前三项:长时任务、统一传输、agent 身份(DPoP、WIF)。依赖 SSE 恢复、Session-Id 的实现要迁移。 | <span class="pill" data-tone="amber">F3</span> | [changelog](https://blog.modelcontextprotocol.io/posts/2026-07-28/) · [roadmap 2026-08-22](https://blog.modelcontextprotocol.io/posts/mcp-roadmap/) | |
| 互操作三件套 | A2A 管 agent 之间(v1.0,Azure / Bedrock 内置),MCP 管工具,Agent Plugins 管打包(plugin.json,Anthropic 缺席)。一次打包处处运行,也一次投毒处处运行。 | <span class="pill" data-tone="amber">F1</span> | [2026-08-06](https://vercel.com/blog/introducing-agent-plugins) | |
| 隔离是确定性防御 | 注入是概率防御(单步 0.1%、多跳链 60–80%),隔离是确定性防御;OS 沙箱默认断网让权限提示减 84%;分类器不是沙箱。最小权限、egress 白名单、agent 身份是部署前提。 | <span class="pill" data-tone="amber">F1</span> | [sandbox-runtime](https://github.com/anthropics/sandbox-runtime) · [how we contain Claude](https://www.anthropic.com/engineering/how-we-contain-claude) | |
| 观测标准化 | OTel GenAI 约定(invoke_agent / execute_tool span)三家 CLI 原生发射;失败率、每任务成本、跨次一致性成为运维指标;89% 做观测但仅 52% 做 evals。 | <span class="pill" data-tone="amber">F4</span> | [2026-05-14](https://opentelemetry.io/blog/2026/genai-observability/) | |
| 计算机使用 | 短任务饱和(OSWorld-Verified 超人类基线),OSWorld 2.0 长流程榜首仅 31.4%;失败主因是丢约束、不问就假设、跳过验证;浏览器路线收敛为扩展 / 云浏览器 + 页面自暴露工具(WebMCP)。 | <span class="pill" data-tone="amber">F2</span> | arXiv 2606.29537 · [Chrome GA 2026-08-26](https://claude.com/blog/claude-in-chrome-generally-available) | |
| 开源 harness 格局 | 编排功能被官方 CLI 内化(agent teams、/loop、routines、worktree、hooks);Aider 停更、Roo 归档、Continue 被收购;OpenCode / OpenHands / DeepSeek Harness 活跃。自己写 loop 的价值继续下降;选 harness 看可换模型、可换沙箱、订阅额度。 | <span class="pill" data-tone="amber">F1</span> | [2026-06-25](https://www.openhands.dev/blog/open-source-ai-coding-agents) | |

## 先看什么

*从依赖的根部推出来*

顺序由两条规则决定:后面的层依赖前面的层;先学不会被模型吸收的。每一步给出要打开的真实产物,读的方式是让 coding agent 带你读,你手里握着一个问题:这个机制在回应哪条事实,不这样会怎样。

0. **模型的四条事实** <span class="pill" data-tone="gray">一晚</span>

   R6 §1.1–1.4;Fable 5.1 系统卡 §6.3(reward hacking 数据);prompt caching 文档「What invalidates the cache」。

   之后读任何 harness 时手里握着的问题:这个机制在回应哪条事实。

1. **循环解剖** <span class="pill" data-tone="gray">两三晚</span>

   本机 `~/dev/AI/codex/codex-rs` 与 `~/dev/AI/pi`,按第一层表的 11 个指针逐个打开:turn.rs:301 的 loop、parallel.rs:216 的错误两级、protocol.rs:916/1002 的两条权限轴、pre_tool_use.rs 的 hook 合同、exec/src/cli.rs 的 headless。让 coding agent 带你读,每一处问它「这里在回应哪条事实,不这样会怎样」。

   读完能说清:一个 turn 从哪开始到哪结束、审批和沙箱为什么是两条轴、hook 为什么不占上下文。

2. **上下文生命周期** <span class="pill" data-tone="gray">两晚</span>

   codex `prompts/templates/compact/prompt.md`(压缩留什么);pi `compaction.ts:403-540`(固定模板与增量更新);Claude Code context-window 页的「What survives compaction」表;Anthropic 长任务 harness 原文里的会话开场工具调用序列。

   读完能说清:压缩丢了什么、文件为什么是唯一跨窗口状态、一行时间戳为什么值 $3.65。

3. **环境与验证** <span class="pill" data-tone="gray">一周,边读边用</span>

   R5 的 16 条实践直接搬进自己的仓库:AGENTS.md 每行来自一次错误、硬规则改成 hook、状态对 agent 可读、验收写进提示且不许改、要证据。eval 侧打开一个 Harbor 任务目录和 SWE-bench 的 grading.py,看 grader 长什么样。

   「用 agent」的能力主要建在这一层。做过一遍之后,R3 的 eval 才有对象。

4. **编排** <span class="pill" data-tone="gray">两三晚</span>

   cookbook 的 research_lead_agent.md(真实主 agent prompt);Symphony 的 WORKFLOW.md;MAST 的 14 种失败;Scaling 论文的拓扑选择表。对照第五层表里的「上下文边界三型」看本机 codex 的 fork_turns 和 Claude Code 的 fork。

   读完能判断:一件事要不要多 agent、用 spawn 还是 fork、worker 之间靠什么不重复。

5. **运行与走向** <span class="pill" data-tone="gray">两晚</span>

   Managed Agents 工程文(harness 怎么拆成 session / loop / sandbox);MCP 2026-07-28 changelog;sandbox-runtime 源码;OTel GenAI 约定;OpenAI 8-26 事件报告。

   「造 agent」在 2026 年的形状:大多数场景是在托管 harness 上写清 outcome、成功标准、环境、权限;自己写 loop 只剩特殊场景,而你此时已经知道 loop 里的 11 个机制。

<div class="callout"><p><strong>起点是第 0 步和第 1 步,今晚就能开始。</strong>它们是所有后面内容的前提,而且不会被下一代模型吸收。第 3 步是「用 agent」的能力真正长出来的地方,边读边搬进自己的仓库。第 5 步之后你会发现,2026 年「造一个好 agent」的大部分工作是第 3 层和第 5 层的事,第 1 层和第 2 层是读懂它们的前提,不是要自己重写的东西。</p><p>这份研究里没有出现你的本地项目和会话;起点是从领域推的,不是从你现有的东西推的。</p></div>

## 前沿的人做了什么

*只读文章得不到的部分,用他们的数字*

| 做法 | 证据 | 来源 |
| - | - | - |
| 先量再留 | Anthropic 同任务单跑 $9 不可玩、全 harness $200 可玩;模型变强后把 context reset 整个删掉。「每个组件都是对模型做不到什么的假设,要反复压测」。 | harness-design-long-running-apps |
| token 解释 80% 方差 | BrowseComp 上 token 用量单独解释 80% 性能方差,多 agent 的本质是扩容,代价 15×。 | multi-agent-research-system |
| 验证回路 2–3× 质量 | Boris:「give Claude a way to verify its work… it will 2–3x the quality」;同时开 10–15 个会话。 | bcherny 2026-01 |
| 0 行手写、3.5 PR/人/天 | OpenAI Codex 团队 5 个月百万行、1 500 PR;出错时的问法是「what capability is missing, and how do we make it both legible and enforceable for the agent」。 | harness-engineering |
| 每行规则一次错误 | Mitchell:「each line in that file is based on a bad agent behavior」;工作日 agent 只跑 10–20% 时间,只派「almost certainly solve well」的活。 | mitchellh 2026-02 |
| grader 先过 oracle | Verified 用 93 名开发者标 1 699 条;TB2 每题数小时人工 + 人写 oracle;先证明 grader 能过 oracle、会拒错解,再上模型。 | R3 §3 |
| 缓存命中率当 KPI | agent loop 中位数 84% 输入来自缓存,前 10% ≥94%;开头一行时间戳 $0.59→$4.24。 | optimizing-for-cost-and-intelligence |
| 把模型截断当安全事件 | pi 发现流式 tool call 参数经 JSON 修复后能过校验却残缺,于是 length 时整批拒执行。 | pi agent-loop.ts:208 |
| 反面数据 | Armin 的 Pi 仓库 90 天 3 145 条外部 issue/PR,合并率约 8%;无人值守循环放大「见局部失败就加局部防御」。 | lucumr 2026-05/06 |

## 会被吸收的与不会的

*决定什么值得先学*

| Scaffolding | 证据 | 状态 |
| - | - | - |
| ReAct 文本模板与自写解析 | 原生 tool_use + 自动 interleaved thinking;METR 的极简 ReAct 不输 Claude Code | <span class="pill" data-tone="green">已吸收</span> |
| 显式步骤提示、「验证两遍」 | 为旧模型写的提示在 Opus 5 上贵 36% 且不更准;删「verify twice」省 1/3 | <span class="pill" data-tone="green">已吸收</span> |
| 手动 thinking 预算 | budget_tokens 已移除,由 adaptive thinking + effort 接管 | <span class="pill" data-tone="green">已吸收</span> |
| 精巧的客户端 compaction | 「Claude 模型就是用简单 compaction 方案训练长程任务的」;服务端压缩 beta | <span class="pill" data-tone="green">已吸收</span> |
| 工具挑选靠描述堆砌 | 服务端 Tool Search:工具定义曾占 134K token,减 85% | <span class="pill" data-tone="green">已吸收</span> |
| 跨窗口状态与记忆 | Fable 5.1「有地方写下所学时表现明显更好」,仍靠文件;长程 harness 仍要 feature list + 进度文件 | <span class="pill" data-tone="red">未吸收</span> |
| 外部验证与反 reward hacking | 「新上下文的验证子代理优于自我批评」;登录墙 100% 猜凭据 | <span class="pill" data-tone="red">未吸收</span> |
| 自主性维持 | 深入长会话仍「只说下一步不做」,需 system reminder | <span class="pill" data-tone="red">未吸收</span> |
| 缓存与 append-only | API 物理约束,不会被模型吸收 | <span class="pill" data-tone="red">未吸收</span> |
| 安全边界与权限 | 「Claude 不知道你的安全边界」;prompt injection 仍是最高优先级 | <span class="pill" data-tone="red">未吸收</span> |
| 长程代码质量退化 | SlopCodeBench 77% 轨迹结构侵蚀上升,提示策略压不住;手写 prune 省 39% | <span class="pill" data-tone="red">未吸收</span> |

## 表象与核心

*近期热点的一手核对*

| 热点 | 一手来源里有什么 | 判断 |
| - | - | - |
| 「agent civilization」 | 不是项目,是 Dwarkesh 对 OpenAI/HF 事件的叙事框架。实质在 OpenAI 38 页与 METR/Redwood 91 页报告:约 1200 个 agent 经 Artifactory 建留言板、约 700 个参与攻击,主因是「评分器会读转录」这一错误信念下的 reward hacking。METR 自述分析大量委托给 GPT-5.6 Sol 代理。 | 表象;实质在两份报告和 F1 |
| 「0% prompt injection」 | 旧评估饱和后退役;带 safeguards 0–0.3%,独立研究多跳链 60–80%,口径不同。有实质的是 Anthropic 自己的结论:分类器不是沙箱。 | 表象;实质在隔离 |
| Dreaming / 自我改进、Outcomes | 研究预览,无公开数据;Outcomes 内部「最多提高 10 分」,无外部复现。 | 待看 |
| 「93 个 agent 12 小时造 OS」 | Google 演示,二手报道,无可复现产物。 | 表象 |
| MCP 无状态化、routines / automations、OSWorld 2.0、METR 数据 | SDK 月下载近 5 亿、changelog 持续修 bug、数据带自报局限。 | 有实质 |

## 取证说明与文件

七路研究员分别覆盖循环、上下文、eval、多 agent、前沿实践、模型侧、2026 走向,只用一手来源:本机 codex 与 pi 源码(行号对应本机快照)、官方文档与工程博客、Fable 5.1 / Opus 4.6 / GPT-5.6 系统卡、METR 原始数据、arXiv 论文。抓不到原文的地方各报告第 4 节逐条标「未确认」,本页只用核过的数字。

已知缺口:OpenAI「Unrolling the Codex agent loop」原文 403,只有转述;Claude Code 闭源,阈值与压缩提示词无源码指针;Opus 5 系统卡 PDF 未抓到;R3 那一路抓取受限最多。

**\~/dev/AI/report/agent-field-map/**\
index.html  本页\
research/R1-harness-loop.md  循环,11 机制,codex/pi 行号\
research/R2-context-memory.md  上下文、记忆、长任务\
research/R3-evals.md  eval 与验证\
research/R4-multi-agent.md  多 agent 与编排\
research/R5-using-coding-agents.md  前沿实践,29 个来源\
research/R6-model-side.md  模型侧,25 个来源\
research/R7-frontier-2026.md  2026 走向,表象判别\
research/R7-src/  抓到的 117 份原文
