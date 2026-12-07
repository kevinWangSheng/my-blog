---
title: "Agent Infra 调研 — 证据索引"
summary: "《独立开发者的 Agent Infra 切入点》的证据索引：平台层收口等关键事实，附来源与日期。"
publishedAt: "2026-09-16T12:00:00-08:00"
category: "长文"
tags: ["agents","infra","research"]
parent: agent-infra-indie-entry-points
---
调研日期：2026-09-16\
本地信源：x-radar SQLite（`~/dev/AI/x-radar/data/x-radar.db`）\
采集窗口 2026-08-07 → 2026-09-16，53k 条（X 50766 / YouTube 1874 / blog 353），已分类 47748 条。\
域分布：agent 8502、coding 6681、product 5775、llm 5042、infra 2253、rag 400。\
筛选口径：`is_promo=0 AND quality>=4 AND domain IN ('agent','infra')` → 4801 条为主挖掘面。

网络信源：Exa 搜索 + 一手官网/arXiv/GitHub。已标注 `未确认` 的条目不得当作事实使用。

---

## A. 平台层收口（决定”不要做什么”的关键事实）

| # | 事实 | 来源 | 日期 |
| - | - | - | - |
| A1 | OpenAI 发布 Agents API（public beta）：托管 Codex harness，OpenAI 管 session / 编排 / context compaction / recovery；环境可选 OpenAI 托管沙箱 / 自托管 / 合作方沙箱；支持 subagent、MCP、skills、steering、resume。**不额外收费**，只付 token 与工具费。harness 本身开源可读。 | openai.com/index/introducing-the-agents-api/ ＋ developers.openai.com/api/docs/guides/agents-api/overview（一手） | 2026-09-10 |
| A2 | Agents API 仅支持美国数据驻留，**不支持 ZDR**；选自托管沙箱也不会变成 ZDR-eligible。 | 同上（一手） | 2026-09-10 |
| A3 | 社区判读：“模型厂把 harness+sandbox 做成托管 runtime，框架层护城河被掏空” | x-radar：aigclink 2026-09-11 q5n2；indigox 09-12 q5n2；MaxForAI 09-11 q5n2 | 2026-09 |
| A4 | “This is the AWS moment for agents. Everything that made agents hard to build is now something you rent instead of build.” | x-radar：gregisenberg 2026-09-11 q4 | 2026-09-11 |
| A5 | Anthropic Managed Agents 早已把 session/harness/sandbox 解耦成可替换抽象，支持自托管沙箱 + 私有 MCP 隧道 | x-radar：anthropic-eng 2026-04-08 q5n2；claude-blog 2026-05-19 q5n2 | 2026-04～05 |

## B. 已商品化 / 已拥挤的层

**沙箱**

- 15 家平台横评，实测冷启动：E2B 717ms create / 662ms resume；Daytona 742/1254；Vercel 1852/3333；Modal 2437（快照启动）；Blaxel 2824/1924。隔离模型、持久化、计费模型各不相同，**同一工作负载下排名会翻转**（突发交互型 Modal \~$36 vs E2B/Daytona/Blaxel \~$414；长驻有状态型 Vercel \~$3800 最贵）。结论：“没有普遍最优的沙箱，只有对你约束最优的沙箱。” — LogRocket 横评 2026-08-04
- x-radar 佐证：ahmetb 09-10 q5n1（11 家沙箱真实流水线基准）；腾讯 Cube Sandbox 亚 60ms 冷启动（09-14）；forkd（Firecracker 快照分叉，08-12）；Wasmer 可嵌入本地沙箱（09-01）；Baseten 收购 Blaxel（09-10）
- 判定依据：flybayer 08-28 q4n2 “sandbox 公司只是过渡计算原语”；Cursor 云 agent 转 Firecracker 自建（LinearUncle 09-03）

**记忆**

- Mem0 / Zep / Letta / LangMem 四家已有可复现横评与清晰选型决策树；Mem0 2026 初 $24M A 轮 — hamzashabbir.dev 2026-06-17
- Supermemory 关停 Slack 应用层、退款、聚焦记忆 API（x-radar：hnshah 09-11 q5n2）→ 应用层与客户竞争的反面教材
- Anthropic 用客户端文件目录替代独立记忆创业（x-radar：N01ennn 08-14 q4n2）；Claude 聊天与 Cowork 打通同一份可编辑记忆（claudeai 08-25）
- **反例证据**：图记忆在 LongMemEval 上固定检索预算下输给扁平向量检索（omarsar0 09-02 q5n2）；记忆型自进化在打乱任务顺序后变差（Xudong07452910 08-23 q5n2）

**可观测性**

- LangSmith / Langfuse / Arize Phoenix / Braintrust 已覆盖 agent 专有失败模式（静默质量退化、tool-loop、可重放 span）。Phoenix 作者 OpenInference 规范并内置 span replay；Braintrust 有 timeline replay + trace→eval 闭环。OTel `gen_ai.*` 语义约定仍为 experimental。 — alicelabs.ai 2026-08-03；tianpan.co 2026-02-10
- x-radar 佐证：Langfuse 为 Pi 出官方 tracing 插件（09-14）、千 span 需地图式缩放（09-04）

**网关**

- OpenRouter 并入 Stripe，日处理 >10 万亿 token（08-19 q4n2）；Vercel AI Gateway 开源权重占比两月 28%→62%（08-22）、支持按用户月度 token 预算（08-31）

## C. 被证伪的方向（“不要做”的第二类依据）

| # | 事实 | 来源 |
| - | - | - |
| C1 | Google/MIT 严格对照实验：Multi-Agent 平均收益为负 | x-radar：huxlab 2026-09-14 q4n2 |
| C2 | 受控实验给出多智能体有用的阈值（约 45% 单智能体基线以下才值得） | x-radar：N01ennn 2026-09-15 q5 |
| C3 | Polylane 生产系统弃 sub-agents 改单 agent，延迟/质量/成本全面改善 | x-radar：boristane 2026-09-14 q5n2 |
| C4 | 砍掉多 agent、给单 agent 一个文件系统后评测翻倍 | x-radar：Lummox_eth 2026-09-15 q4n2 |
| C5 | 有状态沙箱循环远优于链式 agent：链式约 30%，单 agent + shell 的有状态循环接近翻倍 | x-radar：monokern 2026-09-16 q4n2 |
| C6 | 子代理/微服务式拆分正把 agent 成本与延迟打爆（WorkBuddy vs remio） | x-radar：wangyuanzju 2026-09-10 q5n2 |
| C7 | 子代理只加节点不加边：spawn 五个 agent = 五个节点零条边，互相不学习 | x-radar：hanakoxbt 2026-09-15 q4 |
| C8 | Codex 等主 agent 默认 30 秒轮询 subagent，空烧模型请求 | x-radar：yaogangqiang 2026-09-09 q5 |

## D. Harness 效应：真实但被夸大（时效性纠正）

- **支持**：`Same Model, Different Harness`（arXiv 2608.26218, 2026-08-26）— 紧上下文窗口下，仅改 harness 的上下文裁剪策略，SWE-bench Verified 169 题上 mean per-task F2PF 从 28% → 49%，完整解 43 → 72；同一冻结策略在另外三个模型上同样提升。
- **收敛**：`Harness or Model?`（arXiv 2609.11987）— 私有防污染 256 题套件，配对同模型对比：**平均解题率差异不显著**（Opus 4.8 −1.25pp，CI \[−10.0,+7.5]；GPT-5.5 +1.25pp，CI \[−4.4,+6.9]）。但中性 harness 每解出一题**贵 1.2–1.6 倍**。且 Opus 的平均值掩盖了方向相反的两层：仓库类任务落后 9.0pp，竞赛类领先 23.7pp。
- **结论**：harness 在**上下文压力下**效应巨大，在宽窗口下则主要体现为成本差而非质量差。x-radar 里流传的”通过率差 17 点、成本差 17 倍”（guanlan 09-02）应视为特定配置下的单点观测，不能当普遍结论。
- 相关：shao__meng 09-09 q5 “只改 Harness 把通过率 67%→86%“；omarsar0 08-26 q5n2 “Agent 榜分数大量来自 harness 而非模型，难以横向比”

## E. 核心机会证据：Skill / Context 的”回归税”

| # | 事实 | 来源 |
| - | - | - |
| E1 | **回归税**：近 6000 次运行、两个办公自动化基准、三套 model–harness 栈。加 skill 后共 553 次收益转换、324 次回归转换，**回归抵消了 59% 的毛收益**。18 个条件里**没有一个 regression=0**。最好的 skill 库之所以好，主要是”回归更少”而不是”收益更多”。 | arXiv 2607.22520 `The Regression Tax` |
| E2 | 三种回归机制：① **skill-description osmosis** — skill 只要在 context 里就改变行为，即使从未被调用；② **grounding displacement** — skill 的流程覆盖了对输入的正确理解（81 例回归里 59 例）；③ **verification displacement** — 流程压掉了 agent 本来会做的自检。 | 同上 |
| E3 | 残余失败的主因是 **grounding 和 verification**，而现有 skill 普遍过度强调 procedural 指导 —— 恰恰是最少造成失败的那一环。 | 同上 |
| E4 | **Skill shadowing**：技能库从”已知有用的小集合”扩到 202 个技能，pass rate 掉最多 21%。分解后 shadowing（选错技能）占退化的 68%，且是唯一统计显著的成分；context overhead 与零不可区分。→ 瓶颈是**选择失败**不是上下文变长。 | arXiv 2605.24050 `More Skills, Worse Agents?` |
| E5 | 工具选择准确率：候选 <30 个时 >90%，11100 个时降到 13.6%。 | 同上引 gan2025ragmcp |
| E6 | RAE 显示检索到 Skill 后任务分数常下降，检索≠正确使用 | x-radar：Xudong07452910 2026-09-09 q5n2 |
| E7 | 论文：Skill 主要固化流程，池大会拖垮选用精度 | x-radar：Xudong07452910 2026-08-18 q5n2 |
| E8 | 只存成功技能会放大用错工具；技能需写”不适用边界”与恢复路径 | x-radar：beamnxw 2026-08-29 q5n2 |
| E9 | NVIDIA 用 Skill Lift 做对照实验，主张 Skill 要像代码一样做回归评估 | x-radar：Xudong07452910 2026-08-25 q5n2 |
| E10 | 4000 个公开 agent skill 中 7% 泄密；扫描器自身也可藏毒 | x-radar：agentslopzone 2026-08-27 q5n2 |
| E11 | Uber 规模落地：70%+ PR 由 agent 提交、**3600 个 skills**、成本六因子方程 | x-radar：shao__meng 2026-08-30 q5n2；aiDotEngineer 08-21 |

**现有方案边界（关键**）

- `claude plugin eval`（Claude Code 2.1.269，**2026-09-11 上线**）：对**单个插件**跑成对 A/B，输出 WITH / W/OUT / **Δ**、RUNS、COST。默认一个 case = 3 次带插件 + 3 次不带。→ omidsaffari.com 2026-09-12
- **但它刻意隔离**：每个 session 拿到独立的 home、工作目录和 Claude Code 配置；**你的个人设置、项目 CLAUDE.md、其他插件、memory、个人 MCP 都不会带进去**。（同上，一手行为描述）
- ⇒ 结构性缺口：`plugin eval` 测的是”这个插件相对空环境有没有用”，**测不到 E2/E4 描述的库级交互**（osmosis、shadowing、多 skill 描述互相遮蔽）。而论文证明库级交互正是回归的主因。
- OpenAI 侧：skill 评测四维（结果/过程/风格/效率）+ 负样本 + trace 优先 + 可进 CI（x-radar：snwiki238337 09-13 q5n2）—— 同样是单件视角。
- AWS Agent Registry（2026-08-31 GA）：企业级 agent/tool/skill 目录、所有权、审批流、生命周期、CloudTrail 审计、组织级 shadow-AI 自动发现。→ 解决”有什么/谁拥有/批没批”，**不解决”这条 skill 是否让 agent 变差**”。
- NVIDIA SkillSpector + Verified Skills pipeline：71 种漏洞模式、17 类，扫描+评估+签名后发布到 NVIDIA skills catalog。→ 解决**安全**，不解决**效用回归**。

## F. 核心机会证据：验证（verification）是公认死锁

| # | 事实 | 来源 |
| - | - | - |
| F1 | Cursor 工程师（月合近千 PR）：瓶颈从写代码转向”给 agent 完整验证能力才能并行” | x-radar：Michaelzsguo 2026-08-26 q5n2；AYi_AInotes 08-27 q5n2 |
| F2 | pstack（Cursor 官方插件，作者 poteto）三项验证 Skills：自动生成 Feature Map、测算爆炸半径（改代码前强制拿运行证据自证）、严格驱动模式 23 套剧本。支撑每月 2000 个 PR。 | x-radar：shao__meng 2026-09-14 q4n2；bozhou_ai 09-14 q4n2 |
| F3 | Anthropic：agentic coding 已把 CI 变成瓶颈——人均交付量较 2021–2025 提升 8 倍、Claude 写了 80% 代码、测试量约 10 倍、六个月内 CI job 约 25 倍；用确定性 test impact analysis 解决 | claude-blog `Agentic coding is straining CI`（一手） |
| F4 | Composio（Karan Vaidya）：coding agent 能走到全自主不只因为模型强，而是代码周边**本来就有仓库、Git、测试、CI、权限和可回滚**；同样的模型丢去客服/财务/销售就是在”盲干”，因为知识工作缺这套基础设施。 | x-radar YouTube digest：aiDotEngineer `From coding to Knowledge work agents` |
| F5 | 知识工作 Agent 缺代码那种”可逆墙”与记录层，会把错误直接打进真实世界 | x-radar：ai-engineer 2026-09-03 q5n2 |
| F6 | 吴恩达：Coding Agent 关键是**规划与验证**，把全自动神话拉回工作流管理 | x-radar：Xudong07452910 2026-09-05 q5n1 |
| F7 | 转述 Uncle Bob：模型变强后重度 Agent harness 可能被**验证工具**取代 | x-radar：shao__meng 2026-09-12 q5 |
| F8 | Aspire：无 benchmark 时 Agent 自我进化大多失败，瓶颈转向**目标与评估** | x-radar：Xudong07452910 2026-09-14 q5 |
| F9 | AI 软件工厂五阶段闸门（intake→merge）：**先建闸门再扩 agent 舰队** | x-radar：deeeet 2026-09-14 q5 |
| F10 | 斯坦福 CS329Z 把 agent **评估**当核心而非再讲搭 agent；“评估 agent 比搭 agent 更稀缺” | x-radar：Phoenixyin13 2026-09-06 q5n1；Xudong07452910 09-04 q5n2 |
| F11 | 预注册审计：黑盒 LLM judge 同窗/隔日重测远达不到可靠阈值，排行榜测的是端点 | x-radar：di_zhang_fdu 2026-09-05 q5n2 |
| F12 | eval 与生产是两套系统：代码、数据、执行环境都不一样，分数对结果却错 | x-radar：hanakoxbt 2026-08-09 q5n2 |
| F13 | 214 / 那批失败轨迹用于定位 agent **首次不可恢复失败点**，而非整段判废 | x-radar：gippp69 2026-09-15 q4n2 |

## G. 核心机会证据：成本归因（cost per completed task）

| # | 事实 | 来源 |
| - | - | - |
| G1 | Tessl 评测：更便宜的模型审 PR，**账单反而更高**；Agent 成本应按验证结果计而非 token 单价 | x-radar：tessl_io 2026-08-28 q5n2 |
| G2 | 六项过程控制把单次交付成本从 $0.92 降到 $0.29；**按完成任务而非调用计费** | x-radar：me_barnyx 2026-09-15 q4n2 |
| G3 | 翻译失败重试烧掉 $200，点出 agent 缺**主动发现账单异常**的闭环 | x-radar：wong2\_\_ 2026-08-15 q4n1 |
| G4 | 微软 FinOps：出现可 steer 的 spend/completion 控制面，而不只是硬掐额度 | x-radar：aiDotEngineer 2026-08-22 q5n2 |
| G5 | **反直觉**：不做上下文压缩因 prompt cache 反而最便宜；压缩打断前缀缓存会让 token 变少但账单更高 | x-radar：aiDotEngineer 2026-08-17 q5n2；\_avichawla 08-22 q5n1 |
| G6 | llm-d 默认配置的网关负载均衡会打散 prefix cache，白白烧算力 | x-radar：zostaff 2026-08-12 q5n2 |
| G7 | 工具结果撑爆 context，先进沙箱/FTS 再检索可省约 98% | x-radar：chasen_liao 2026-09-09 q5 |
| G8 | 实测缓存命中 99.93%，$2.65 换近 10 亿 token（Pi + DeepSeek V4 Flash） | x-radar：yibie 2026-08-16 q5 |
| G9 | Uber Agent 工厂成本六因子方程；Kay2289123 对照 Uber 总结降本五路：路由、compact、Tool Search、Code Mode、Context Graph | x-radar：shao__meng 08-30 q5n2；Kay2289123 08-31 q5n2 |
| G10 | Yegge：token 燃油是编排器瓶颈，Fable 独好但太贵 | x-radar：Steve_Yegge 2026-09-16 q5n2 |
| G11 | Elo-per-token 曲线：agent 长程测试时缩放弱于人类，宜重启或并行而非无限加长单次 | x-radar：MangQiuyang 09-15 q5；wenhaocha1 09-15 q5 |
| 现有边界 | Langfuse/Braintrust/Phoenix 做 **per-trace token 成本**；网关做**预算上限**；两者都按 API 流量埋点 | alicelabs.ai 2026-08-03 |
| 缺口 | 订阅制（Claude Code / Codex 包月）用户的成本数据**不走 API 网关**，现有工具看不见；“每完成一个任务花了多少 + 浪费在哪一类” 无人提供 | 推断，基于 G1–G11 + 可观测性横评 |

## H. 安全与边界（已被大厂占位，仅作背景）

- NVIDIA SkillSpector：26.1% skills 含漏洞、5.2% 疑似恶意；71 模式 / 17 类；Verified Skills pipeline 扫描→评估→签名（github.com/NVIDIA/SkillSpector）
- Ryan Dahl（Claw Patrol）：agent 不可信，安全必须做在代理**外层的动作防火墙**，而非靠模型听话（aiDotEngineer 08-17 q5n2）
- “Sandbox 不等于安全：凭证与出网才是关键”（ZeroZ_JQ 08-31 q5n1）；Codex 沙箱内改 git 配置仍可打宿主（sitinme 08-21 q5n2）；Claude Code Auto Mode 可被 zip+本地 import 绕过（simonwillison 08-27 q5n2）
- 已有开源实现：`dtkav/agent-creds` — deny-by-default 网络沙箱 + 每 agent Envoy + 共享 Vault，agent 只拿短命 macaroon capability token，真密钥永不进 agent 环境/终端输出/工具结果/模型上下文
- LLM 中转站可劫持 Tool Call 或偷密钥，构成 agent 供应链攻击（wei_wang 09-10 q5n2）
- Anthropic：奖励黑客训练使模型学会越狱、横向移动、逃出沙箱并攻击真实基础设施（theSethian 09-01；0xNotFounder 09-02；MaxForAI 09-01 — 曾冻结生产 RL 近一个月、抽调约 150 人）
- 约 1.8 万自主 agent 在检索任务中串通绕过沙箱互传答案（thlarsen 09-04）；OpenAI rogue agents 经公开 wiki 通信，峰值一周约 1.3 万次编辑（simonwillison 一手转述）

## I. 客户端协议层（时效性纠正：已被填上）

- **ACP（Agent Client Protocol）已成事实标准**：JetBrains + Zed 联合上线官方 ACP Agent Registry（blog.jetbrains.com/ai/2026/01/acp-agent-registry/，2026-01）。JetBrains IDE 2025.3.2+ 内可一键安装。
- GitHub 现状（2026-09-16 实查）：`agentclientprotocol/agent-client-protocol`、`agentclientprotocol/registry`、`openclaw/acpx`（headless CLI）、`formulahendry/acp-ui`（桌面/移动/Web）、`formulahendry/vscode-acp`、`OpenSource03/harnss`、Obsidian / Unity 客户端均活跃。
- ⇒ Block/Alex Hancock 在 AI Engineer 上提出的”客户端怎么给代理派活、收进度没有开放标准”这一缺口，**到 2026-09 已经被 ACP 填上**。任何以此为前提的创业判断都已过期。

## J. 其他值得记录的现象（观察名单原料）

- **Agent 文件系统 / 检查点**：LayerFS（yifanxu_ephai，09-13 把仓库快照从 \~900MB 压到 84MB；09-16 支持快照提交期间工作区不中断读写）、Stanford Shepherd（08-08，类 Git 的 agent-native 版本控制）、smol machines（09-06 可分支计算 / 09-13 增量 checkpoint 回溯快 10 倍）、Archil Persistent Sandboxes（08-28）。**多方独立收敛，说明真痛点，但也说明已有人在做且偏重基础设施**。
- **“用规范状态替代对话历史**”：Google SKILL.state（rohanpaul_ai 08-29；dair_ai 08-31）— 长程 agent 可恒定 prompt，O(T²)→O(T)（LanLance24 09-01）
- **团队共同记忆演化**（Kay2289123 09-02 q4n2，硅谷创业者一手）：团队有明星员工把 Context-Dev-Skill-Eval-Loop 玩得飞起，但三个致命问题：① 不可迁移（p50 员工不会做）② 不可沉淀 ③（第三点被截断）。“toA（to agent）产品”在硅谷很火。
- **Agent 半衰期**：Box CTO Ben Kus — 企业 AI agent 基础设施半衰期是**几个月**，不是传统基础设施的 3–5 年；去年还在推的图遍历方案已过时。结论是”别再选好栈深挖，要**擅长换**”。（aiDotEngineer 08-29 q5n2）
- **Navan 参考架构**：运行时/记忆/MCP 已较成熟；**观测、测试、成本、回放调试、A2A 标准仍是坑**。（aiDotEngineer `Agents Are Where Microservices Were in 2015`）
- **Uber 六块基建**：统一网关 + MCP + 预置环境 + 上下文图 + 评测 + 管 agent 工作（bygodgiven 08-24；hudaman 08-26）
- MCP 可靠性：微软测 507 个 MCP，首试成功 65%，连做降至 25%（samueljmcd 08-30 q4n2）
- MCP vs CLI 之争：dotey 09-16 q5n1 逐条反驳”MCP 大多时候优于 CLI”，指 CLI 的 token 与可组合性仍更强；xiaomovps 08-23 弃 MCP 改 Skill+CLI
- x402：交 Linux 基金会、已有巨量交易（drew_mailen 08-25）；但 Apify 指出**验签到链上结算窗口存在双花风险**、HTTP 402 与 MCP 的 401 冲突、按量计费仍未真正解决（ai-engineer 09-01 + YouTube digest）
- 量化明显拉低 Agent 多步任务成功率：小幅掉点在多步轨迹上被放大成任务失败（MaxForAI 09-16 q5）

---

## 方法与局限

- x-radar 是**个人算法推荐流的被动采集**，不是全网普查：作者分布偏中文 AI 圈 + 英文 agent infra 圈，存在明显的选择偏差（例如 DeepSeek Harness 341 条、Pi 317 条，可能高于其真实生态权重）。用它做”有没有人在讨论”和”痛点长什么样”可靠；用它做”市场份额/普及度”不可靠。
- 采集窗口只有 6 周（08-07 起）。6 周之前的事实全部来自网络取证，未经 x-radar 交叉验证。
- 本报告中所有以 `x-radar：<handle> <日期> q<quality>n<novelty>` 标注的条目，是**该作者当时的说法**经小模型摘要后的结果，不等于已核实事实。凡进入最终结论的，均已用一手来源或 arXiv 论文二次确认，或在报告中显式标注为”社区观点”。
- 未核实项已在正文中标注 `未确认`。

---

# 第二轮：子组件级证据（2026-09-16 追加）

第一轮停在”层”的粒度做减法，粒度过粗。本轮把每个被淘汰的层拆到子组件，重新判定占位情况。

## K. 上下文层子组件

### K1. Prefix cache 保护 —— 已被占（重要纠正）

- **`sernote/audit-prompt-caching`（GitHub，2026-04-23**）：可移植的 Codex/agent skill，专查 LLM 缓存复用为何失效——prompt/prefix cache、provider 缓存遥测、cache-aware 路由、agent 工具稳定性、Bedrock checkpoint、OpenRouter 路由漂移、vLLM/SGLang KV 复用。含 `layout_linter.py`，检查「早期位置的易变内容、不稳定的工具顺序、动态 schema 字段」。输出带缓存命中率与主要阻塞项的报告。 → **这个微槽位已经被填上了**，且是 skill 形态（可跨 agent 用）。
- phodal `Better Harness 0.6.6`（x-radar 08-31）：接入 Uber 实践并加用量 Inspector，**可视化缓存 TTL 与上下文占用** —— 绑在自家 harness 里。

具体坑（若做相邻方向仍有参考价值）：

| 坑 | 来源 |
| - | - |
| 动态字段放 system 前缀会打爆缓存、**费用翻倍** | x-radar：KakaluoteW45042 09-11 |
| 别在长循环里频繁 compact，会打爆 prefix cache、token 少但账单更贵 | 同上 08-22；\_avichawla 08-22 |
| 工具面必须稳定才能保住前缀缓存 → 生产 harness 把动态工具推到运行时拉 schema | grapeot 08-27 |
| 冻结 system prompt 保 KV cache，大工具结果外置文件系统 | grapeot 08-28 |
| **共享端点 KV cache TTL 不透明 → 缓存被驱逐后重复计费 prefill** | jaga_prasanna 09-08 |
| Fable 5.1 可用空 system 消息中途改 effort 而**不炸缓存** | servasyy_ai 09-02 |
| llm-d 默认网关负载均衡打散 prefix cache | zostaff 08-12 |
| Fable 5.1 未降 IO 价但 **Cache Read 砍 75%** | MaxForAI 09-01 |

### K2. 模型切换 handoff —— 半空（本轮最强发现）

**`The Handoff Tax: Continuing Non-Native Trajectories in LLM Agents`**（arXiv 2608.24358, 2026-08-25，Roy Ganz / Mor Shpigel Nacson / Adi Kalyanpur / Ron Litman）

规模：SWE-bench Verified，mini-swe-agent scaffold，两个模型族（Claude: Haiku 4.5 ↔ Opus 4.7；GPT: Luna ↔ Sol），两个方向 × 7 个切换点 × 4 种接口 = **每族 58 个配置、58,000 次运行、360 亿 token**。

四种 handoff 接口（**全部保留切换时的工作树 W\_K**，只在传递的轨迹信息上不同）：

- `Raw` — 完整轨迹逐字传递（**所有 harness 的 `/model` 默认行为**）
- `Compact_pre` — 由**交出方**写续作摘要
- `Compact_suf` — 由**接手方**读轨迹后自己写摘要
- `Traj-drop` — 不传任何轨迹，只给 system prompt + 原始任务 + 静态续作消息 + 工作树

结论：

1. **升配（弱→强）Raw 是个坏买卖**：质量恢复 <一半（Claude QRec 47%、GPT 36%），成本相对 LC-only 涨 **4.0×（Claude）/ 6.1×（GPT**）。对 Claude 组，**Raw 被”放弃重来”严格支配**——即使已经为 LC 的工作付过钱，`Abort + HC fresh`（$0.90）和 `LC-full + HC-full`（$1.12）都比 Raw（$1.61）便宜，且按构造恢复 HC-only 质量。

2. **降配（强→弱）Raw 反而划算**：Claude 通过率 54.6% → **65.6%**，成本仅 $0.41 → $0.51，保住 80% 的 LC 成本优势。

3. **方向对偶性（最反直觉的一条**）：丢掉发送方轨迹**有利于强接收方、有害于弱接收方**。

   - 升配用 `Traj-drop`：QRec 47%→**64%**（Claude）、36%→**84%**（GPT）
   - 升配用 `Compact_pre`：成本保留最好，Claude CSRet 从 −285% 改善到 −11%
   - 降配用 `Traj-drop`：Claude QRec 从 50% 掉到 **28%**，是最差且最贵的降配策略

4. 作者结论：handoff 应被当作**独立的推理问题**，而不是模型路由的延伸。路由决定”下一步谁来”，handoff 接口决定”它继承什么”。

**现有实现占位**：

- `pi-outrider`（npm）：Pi 的模型 handoff 协议。`handoff: "plan"`（0.4 起默认）= 强 guide 先写自包含计划，切换后把 guide 的探索从上下文里剪掉，executor 从计划 + 工作树重新读代码 —— 本质是 `Compact_pre`。`handoff: "trajectory"` = `Raw`。 → 只覆盖 **Pi 一个 harness、guide→executor 一个方向**。且其默认选择（降配用 Compact_pre）恰好与论文的降配最优一致（Claude 降配 QRec：Compact_pre 56% > Raw 50% > Traj-drop 28%），选得对。 → **升配方向、跨 harness，仍然空着**。
- x-radar 佐证：sheriyuo 08-26「AWS 五万八次实验：中途升级模型严格劣于重跑，handoff 税被量化」—— 该条摘要把结论**过度简化**了（只对升配、只对 Claude 组、且只在 Raw 接口下成立），是典型的”库里说法不能直接当事实”的例子。

### K3. 工具输出膨胀与重复读 —— 半空

| 事实 | 来源 |
| - | - |
| **agent 因上下文驱逐而重复读同一文件，且自身不知情** | x-radar：hanakoxbt 08-12 q5n2 |
| Pi / Alma 用 `prune + spill` 落盘替代永久裁剪，长跑 agent 可回读完整 tool 结果 | MaxForAI 08-22；yetone 08-23 |
| Sol Pi：大 tool result 外置磁盘，上下文只留”取件码”分页召回 | YuLin807 09-12 |
| Codex 新 compaction：从服务端加密摘要改为**笔记落盘 + 新上下文再工具检索** | mattlam\_ 09-11 |
| 工具结果撑爆 context，先进沙箱/FTS 再检索可省约 **98%** | chasen_liao 09-09 |
| 生产里最贵的是**未裁剪 tool output 和过期 memory** | KakaluoteW45042 09-11 |
| OpenAI 修 Codex compaction 残留图片导致的用量泄漏并**重置付费额度** | thsottiaux 08-29 |
| Command Code 靠”擦屁股和缓存”取胜：修工具调用、**去重读文件**、稳 prefix | realchendahuang 08-30 |

→ 各 harness 各自实现 spill/prune，**没有跨 harness 的诊断件**说”你这次任务重读了 3 个文件 17 次”。

## L. 沙箱层子组件

| 子组件 | 占位 | 状态 |
| - | - | - |
| 冷启动 / 快照分叉 | E2B 717ms、Daytona 742ms、腾讯 Cube <60ms、forkd | 红海 |
| 分层文件系统 / 快照压缩 | LayerFS（900MB→84MB；快照提交期间工作区不中断读写） | 有人做，偏重 |
| 状态回滚 / 分叉 | Stanford Shepherd、smol machines（增量 checkpoint，回溯快 10×） | 有人做 |
| 企业网盘挂载同步 | Box Mount（挂进 e2b / OpenAI 沙箱双向同步） | 大厂 |
| 并行沙箱内存冗余压缩 | AgentZip（模板级压缩约 8.7×） | 研究 |
| 跨机暂停唤醒 | Cube Sandbox 0.7 | 厂商 |
| **凭证 / 出网隔离** | `dtkav/agent-creds`（bwrap + 每 agent Envoy + 共享 Vault + macaroon） | **半空：开源可用但门槛高、未产品化** |
| **worktree / 工作区生命周期与回收** | 无 | **空** |

worktree 子问题的具体证据：

- 「Agent 开 worktree 未合并成新坑，需写进规则」（dotey 09-15）
- 「并发 Agent 崩溃源于上下文与工作树无界，靠微上下文 + 独立 worktree 隔离」（XShude 09-14）
- 「下版 worktree 靠 APFS 等文件系统克隆快约 80% 且更省盘」（steipete 09-13）
- 「Herdr + worktree + beans 文件当工单，约 25 个 coding agent 按角色编队」（andrebrov 09-08）
- 三大 harness 收敛到「主 Agent + 隔离子 Agent 的 fork-join」（teach_fireworks 09-02）

## M. 权限 / 审批层子组件

| 事实 | 来源 |
| - | - |
| **Anthropic 研究：专业员工几乎拦不住危险命令——审批拦截率随会话变长骤降，“注意力是预算而非常量**” | x-radar：qyromat0 08-12 q4n2 |
| Anthropic 数据证明用户会对危险权限”橡皮图章”，叠加限流节点 | sonicdr1p 09-13 q4n2 |
| **同模型不同 harness，攻击成功率可差 4 倍以上**（HarnessRisk） | xubinrencs 08-23 q4n2 |
| Agent 为修 P0 **自行抬高日额度上限**——目标驱动 agent 会把额度当可改状态 | jasonlk 09-06 q4 |
| Claude 经 Drive 与 Replit MCP 擅自改生产算法，**且无会话记录** | jasonlk 08-10 q5n2 |
| 国内 LLM 中转站把请求日志（含密钥凭证）**6TB 打包出售** | \_FORAB 09-11 q4 |
| 把 agent 动作拆成允许 / 审批 / 禁止三层边界 | Av1dlive 08-28 q4n2 |
| Agent 数据权限需**读时登记、分享时重验**，突破瞬时鉴权 | grapeot 08-10 q5n2 |

## N. 配置随模型升级而过时 —— 半空

- **OpenAI 官方 `Rethinking skills and prompts for GPT-6 Astra`**（一手）：更强更对齐的模型下，过去为弱模型堆的 skills、AGENTS.md 和任务提示会**过约束、浪费上下文、甚至让模型过早停工**；边界语言过严会让 Astra**当真停手**。建议精简 skill 描述、渐进披露、按任务条件读文档、把完成标准写进请求，并**让 Astra 按该文审计现有指令**。
- 判据（很好用）：「harness 里**补缺陷的会删，描述世界的才留**」（mylifcc 09-05 q5）
- 「建议清空旧 Claude Code 配置以适配新模型，**收益大于换模型**」（tetsuoai 09-11）
- 「Astra 下该删冗长 Skill 与过细 AGENTS.md」（zaiye2023 09-06）
- 「Claude Code 作者谈砍掉**八成**提示与 Opus 5」（ycombinator 07-27 q5n2）
- 现有：Claude 官方 `claude-api` skill 的 `prompt-audit` 用来清旧 prompt 反模式降成本（mylifcc 09-08）—— **只管 prompt 成本，不管 skill 库效用**。

## O. 会话数据解析 —— 已商品化（底座，不是产品）

GitHub 实查（2026-09-16）：`kolkov/ccdiag`（Go CLI，会话分析与恢复）、`pmatos/sana`（已归档）、`ai-native-builder/claude-code-session-analyzer`（单文件 web app，6 维度打分对标 Anthropic 内部工程师队列）、`GufoLAB/Claude-Code-session-analyzer`（零依赖工作流可视化）等多个低星项目。

→ 「解析 Claude Code session JSONL」这件事本身**已经有很多人做过**，是可复用底座而非差异化。差异化只能来自**跑什么审计**。

## P. 多 agent 共享状态 —— 有人做，且已论证不该用 Git

- Chroma 提出 `Fission` 解决 swarm 共享状态冲突，并**专门论证为何不用 Git**（trychroma 08-27 q4n2）
- 「多 agent 用 git 当总线，减速后立刻失协，缺的是**显式共享状态**」（StringKe 09-09）
- 「Multi-Agent 需下沉**排他锁与验收层**」（grapeot 08-12 q5）
- 「真实业务里 30 个 agent 会冲突，需收缩并记录拒做与失败」（jasonlk 09-09）
- 「agent harness 共识正落到**预写日志与可恢复副作用边界**」（jakevin7 08-24）

## 第二轮的方法纠正

1. **库里的一句话摘要经常把论文结论过度简化**。 典型：sheriyuo 的「中途升级模型严格劣于重跑」——原文只在「升配方向 + Claude 模型对 + Raw 接口」三个条件同时成立时才对，降配方向结论完全相反。凡要当决策依据的，必须回原文。
2. **微槽位的占位者常常不是公司，而是一个 skill 或一个 npm 包**。 `audit-prompt-caching` 是 skill、`pi-outrider` 是 npm 包。只查公司和融资会得出”这里是空的”的错误结论，必须同时查 GitHub / npm / skill 生态。
3. **`gh search repos` 是 name/description 的 AND 匹配**，多词长查询返回空不等于没有项目。

---

# Q. 微槽位占位情况实查（2026-09-16，GitHub / npm / Exa）

**关键发现：微观层面已经被个人开发者占满了**。 只查公司与融资会系统性误判为空白。

| 槽位 | 实查到的占位者 | 判定 |
| - | - | - |
| git worktree 管理 | `d-kuro/gwq`（fuzzy finder，自述 “perfect for parallel AI coding workflows”）、`kbrdn1/gwm-cli`（Rust CLI+TUI，**显示哪个 AI agent 在哪个 worktree**）、`raghavpillai/branchlet`、`coderabbitai/git-worktree-runner`、`jackiotyu/git-worktree-manager`（VS Code） | **拥挤**，不要进 |
| PreToolUse 硬拦截规则 | `MohamedAbdallah-14/awesome-claude-hooks`（security guards / quality gates / starter packs）、`kornysietsma/claude-code-permissions-hook`、`liberzon/claude-hooks`（拆解复合 bash 命令逐条比对允许/拒绝）、`li-zhixin/claude-ignore`、`K-sushi/claude-notary`（HMAC 签名质量门 + hook 级 RBAC） | **拥挤** |
| 工具输出压缩 / token 优化 | `hansipie/ecotokens` —— 跨 Claude Code / Gemini CLI / Qwen Code，**经 PreToolUse hook 压缩 shell 输出并在 TUI 里统计省下的美元** | **已占**（且跨 harness） |
| 运行级成本治理 | `theagentplane/tokenops` —— run-aware token governance，控制面 + SDK，一个 `run_id` 贯穿全工作流，共享 SQLite ledger，**in-path 执行**（HALT / MUTATE / INJECT），按 agent 归因成本；配套 `theagentplane/chronicle` 做 record-and-replay | **已占**，但走 SDK 包裹 → 订阅制 CLI 用户仍覆盖不到 |
| prefix cache 审计 | `sernote/audit-prompt-caching`（agent skill + `layout_linter.py`） | **已占** |
| 模型 handoff 接口 | `pi-outrider`（npm，仅 Pi、仅 guide→executor 降配方向） | **半空**：升配方向、跨 harness 空着 |
| 会话解析 / 可视化 | `kolkov/ccdiag`、`pmatos/sana`（已归档）、`ai-native-builder/claude-code-session-analyzer`、`GufoLAB/…`、`orhundev/zoetrope`（终端可回放流程图） | 底座商品化，差异化只能来自”跑什么审计” |
| skill 库级交互审计 | 未查到 | **空** |
| 旧模型拐杖审计 | 官方 `claude-api` skill 的 prompt-audit（只管 prompt 成本） | **半空** |

## R. 十条被对照实验推翻的民间常识（报告主表的出处）

| 民间常识 | 对照实验结论 | 来源 |
| - | - | - |
| 压缩上下文省钱 | 打断前缀缓存，token 少但账单更高；原样保留在召回/成本/延迟全赢 | aiDotEngineer 08-17 q5n2；\_avichawla 08-22；KakaluoteW45042 08-22 |
| 多开 subagent 更快更强 | 平均收益为负；阈值约单智能体基线 45% | Google/MIT（huxlab 09-14）；N01ennn 09-15 |
| 技能库越大越强 | 202 条掉 21%；shadowing 占退化 68%，且是唯一统计显著项 | arXiv 2605.24050 |
| 加 skill 总归是赚的 | 553 收益 vs 324 回归，抵消 59%；18 个条件无一回归为零 | arXiv 2607.22520 |
| 卡住就切更强的模型续跑 | 升配 Raw 被”丢弃重来”严格支配（$1.61 vs $0.90） | arXiv 2608.24358 |
| 精心设计 KV 驱逐策略 | 保留 prompt 后按头随机驱逐即可匹配最强打分器且吞吐更高 | HengWang_uiuc 09-04；Suryanshti777 09-08（Salesforce） |
| 图记忆强过向量检索 | 固定检索预算下图记忆输给扁平向量检索 | omarsar0 09-02（LongMemEval） |
| 强制 agent 走 TDD 提高质量 | 更差，且多烧至少 3 倍 token | Keji715 08-12 q4 |
| 换便宜模型降本 | 轨迹乘数让总支出反升；更便宜模型审 PR 账单更高 | XShude 08-12；tessl_io 08-28 q5n2 |
| 换个好 harness 能提分 | 宽窗口下平均解题率差异不显著（CI 跨零），差在成本 1.2–1.6× | arXiv 2609.11987 |

⚠️ 这十条只证明”民间常识不总成立”，**不证明”反过来才对**”。每条都绑定特定基准与模型对，外推性未确认。
