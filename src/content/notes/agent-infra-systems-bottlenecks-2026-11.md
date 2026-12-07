---
title: "Agent Infra 系统层瓶颈与项目机会（2026-11）"
summary: "传统基础组件适配 agent 时暴露的底层问题：缓存、并发、Git/Worktree、文件系统、沙箱、MCP 网关、浏览器池——现有项目、硬伤与是否值得重做。"
publishedAt: "2026-11-23T12:00:00-08:00"
category: "长文"
tags: ["agents","infra","systems"]
---
> **调研范围**：面向 Agent 与 Agent Infra（非模型训练侧），聚焦传统基础组件在适配 Agent 时暴露的底层系统问题——吞吐与性能、多层缓存、多调用并发、Git / Worktree、文件系统、沙箱隔离、MCP 网关、构建缓存、浏览器池与回放调试。
> **核心目标**：梳理每个领域的**现有项目 → 现有方案的硬伤 → 是否值得重做 → 真正的空白机会**。
> **关联参考**：与 2026-09 的评测/测量视角报告 [REPORT.md](/notes/agent-infra-indie-entry-points/) 互补；本文聚焦**底层系统组件的重构与新造**。

---

## 0. 一句话总结论

传统基础设施（Git、POSIX 文件系统、包管理器、构建工具、L7 HTTP 网关、本地端口/数据库、浏览器、LLM 推理引擎）全部建立在一个隐含假设上：**单人类、低频、顺序操作、具备社会协调意识**。

Agent 把这个假设彻底打碎，变成了：**多实例并发、机器速度高频试错、非确定性状态突变、超长上下文反复重放**。

但截至 2026 年底，**“显性大层”已被资本或大厂占满，“局部子层”则存在大量“有人做但做得有硬伤”或“几乎空白”的真机会**：

- **不要碰（红海/重资本/大厂免费）**：通用云端沙箱、纯 Git Worktree 管理 CLI、通用 LLM API 网关、纯日志型可观测平台、通用 Agent 编排框架。
- **最值得做的 3 个高价值方向（痛点极硬 + 竞争空白/现有方案硬伤明显）**：
  1. **本地多 Agent 并发构建与资源调度层**（解决并行 `cargo`/`npm`/`pytest`/`bazel` 锁死、CPU 过载、磁盘爆炸）
  2. **Agent 确定性回放与时间旅行调试引擎**（原生 CoW Step 级文件系统快照 + Tool/MCP 录制回放，支持第 N 步断点分叉重跑）
  3. **本地/轻量级 Agent 运行态安全与策略代理**（透明凭证注入 + 写操作策略防火墙 + 死循环熔断 + 动态端口/DB 隔离）

---

## 1. 全景机会矩阵（TL;DR）

| 基础设施领域 | 核心痛点 | 代表已有项目 | 现有方案的主要硬伤 | 切入价值 |
|---|---|---|---|---|
| **1. Git / Worktree / VCS** | `.git/index.lock` 竞争、worktree 冷启动慢、多 Agent 语义冲突 | `gwq` / `worktrunk`、`Jujutsu (jj)`、`GitButler (but)` | Worktree CLI 已挤满；只隔离文件不隔离运行态；`jj` 模型默认不熟；语义冲突无解 | 🔴 纯 CLI 红海<br>🟡 语义合并/运行态联动有局部机会 |
| **2. 文件系统与快照回滚** | 破坏性修改难回滚、多 Agent 读写隔离、重依赖目录复制慢 | Turso `AgentFS`、`LayerFS`、APFS/Btrfs CoW | `AgentFS` 走 FUSE+SQLite，重编译/grep I/O 慢、并发写锁竞争、macOS 缺原生 FUSE | 🟢 **高价值**：原生 CoW + Step 级事务快照/分叉 |
| **3. 并发构建与包管理缓存** | 多 Agent 同时跑编译/安装 → CPU 过载、锁死、`target/` 磁盘爆炸 | `sccache`、Bazel RBE (`BuildBuddy`)、零散 `load-lock` | RBE 改造成本极高；本地工具默认独占全部核心；跨 worktree 缓存共享几乎空白 | 🟢 **顶级蓝海**：本地并发构建调度 + 共享缓存代理 |
| **4. 沙箱与运行态隔离** | 云端贵/受限；本地抢端口/DB、凭证泄露、MCP 未被沙箱包裹 | 云端 `E2B`/`Daytona`/`Modal`；本地 `bwrap`/`seatbelt`；`Neon`/`Dolt`/`PGlite` | 云端已成价格战；本地文件/端口/DB/凭证/MCP 隔离完全割裂，且存在多种 seccomp/路径绕过 | 🔴 云端沙箱红海<br>🟢 **本地一体化隔离运行时**机会大 |
| **5. 吞吐与多层缓存** | 5x-30x Token 乘数、前缀缓存频繁失效、LRU 误踢等待中的 Agent | `SGLang`、`LMCache`、`KVFlow`、`audit-prompt-caching` | 推理层重算力；客户端缺“自动保缓存 + 并发只读工具调用去重合并（coalescing）”透明代理 | 🔴 推理引擎重投入<br>🟡 **Agent 感知缓存代理**切入点准 |
| **6. MCP / Tool 网关** | 单端点 JSON-RPC 导致传统 L7 网关失明、429 打崩客户端、失控循环 | `agentgateway` (Solo.io)、Gravitee、Scalekit | 偏重企业级 K8s/Envoy；对写操作策略拦截、死循环熔断、只读结果缓存支持弱 | 🟢 **轻量级 MCP 策略代理与熔断器** |
| **7. 浏览器自动化池** | 单 Chromium 1-2GB RAM 易 OOM、冷启动 3-5s、CDP 泄漏 | `Browserbase`、`Steel`、`Kernel` (Unikernel) | 云端托管贵；开源自托管在 Context 复用、内存水位回收、资源拦截上仍不够省心 | 🟡 中等（Steel/Kernel 已在卷） |
| **8. 确定性回放与状态校验** | 跑 50 步第 42 步挂了无法只重跑第 42 步；读旧状态写坏生产环境 | `LangSmith`/`Langfuse`（仅文本 Trace） | 只记文本日志，不记 FS/环境状态，无法局部重放；无写前状态新鲜度校验（TOCTOU） | 🟢 **顶级蓝海**：全栈 VCR 回放 + 断点分叉 |

---

## 2. 八大基础设施领域深度拆解

### 领域 1：Git / Worktree / 版本控制层

**为什么传统方案失效**
- Git 设计于 2005 年，假定单人在单个工作目录顺序开发。多 Agent 并行在同一目录会立刻触发 `.git/index.lock` 崩溃、互相覆盖文件、中途 `git checkout` 破坏兄弟进程上下文。
- 社区共识转向 `1 task = 1 branch = 1 worktree = 1 agent`，但暴露了新瓶颈：
  1. **冷启动税**：`git worktree add` 只检出 tracked 文件，不带 `node_modules`、`.venv`、`target/`、`.env`，开 5 个 Agent 就得重跑 5 次安装/编译。
  2. **Monorepo I/O 灾难**：大仓库多开 worktree 导致磁盘空间与文件监听（file watcher）瞬间过载，必须叠 `git sparse-checkout`，但又容易把预提交钩子（Husky 等）搞坏。
  3. **Token 与命令开销**：让 LLM 直接跑 `git rebase -i`、拆 commit 等复杂历史操作，token 消耗高且极易报错卡死。
  4. **语义冲突**：Worktree 隔离了文件，但无法阻止 Agent A 和 Agent B 修改不兼容的 API 契约或数据库迁移，合入阶段直接爆炸。

**已有项目与硬伤**
- **Worktree 管理器**（`gwq`、`worktrunk`、`gwm-cli`、`branchlet` 等）：**已是个人开发者红海**，功能高度同质化（创建、CoW 复制 ignored 文件、清理），且普遍只管文件系统，不管端口/DB 等运行态冲突。
- **Jujutsu (`jj`)<strong>：工作区即 commit、全操作日志一键 undo、冲突直接存进 commit 不阻塞 rebase，天生极度契合 Agent。</strong>硬伤**：基础模型训练语料以 Git 为主，不加严格规则约束时 Agent 经常误用 `git` 命令或搞错 `jj` bookmark，且在部分复杂历史编辑基准上步骤反而偏慢。
- **GitButler (`but`)**：主打单目录多虚拟分支，在 `vcbench.dev` 评测中完成拆 commit/多 amend 比原生 Git 和 `jj` 快约 60%、命令数少约 80%。**硬伤**：单工作目录模式无法隔离多个并发 Agent 同时跑测试/构建时的文件与依赖污染。

**机会判断**
- ❌ **不要再做**纯 Git Worktree 管理 CLI。
- ⚠️ **局部机会**：面向多 Agent 产出后的**语义冲突预检与自动化 Merge Queue**（在真正合并前检测接口/Schema/行为冲突，而不是等 CI 红了或人类 Review 时崩溃）。

---

### 领域 2：文件系统（Filesystem）与事务化快照/回滚

**为什么传统方案失效**
- Agent 高频试错、幻觉删文件、多子 Agent 并行探索（"what-if" 分叉），需要文件系统具备**毫秒级快照、按步骤回滚、零拷贝分叉、完整审计日志**——而 POSIX 文件系统原生不提供跨文件的事务语义。

**已有项目与硬伤**
- **Turso `AgentFS`**：把整个 Agent 的工作区、KV 状态、工具调用审计日志打包进单个 SQLite 文件，在 Linux 上用 FUSE、macOS 上用 user-space NFS 挂载实现 CoW 叠加层。拷贝一个 `.db` 文件就能快照/分叉，理念非常优雅。
  - **硬伤 1（I/O 性能墙）**：每次文件读写、目录遍历都要经过内核↔用户态 FUSE 上下文切换并转译为 SQLite 事务。一旦 Agent 跑重编译（Rust/C++/TS）或递归 `grep`/`node_modules` 安装，延迟急剧劣化。
  - **硬伤 2（并发写锁）**：多并发工具调用或多 Agent 写同一个 SQLite 文件时，即使开 WAL 模式仍有明显写锁竞争。
  - **硬伤 3（跨平台割裂）**：macOS 缺乏好用的原生 FUSE，退化为本地 NFS 回环会带来权限边界怪癖和额外开销；大构建产物还会把单 SQLite 文件撑爆。
- **OS 原生 CoW**（macOS APFS `clonefile(2)`、Linux Btrfs/XFS `FICLONE`、OverlayFS）：性能接近原生磁盘，毫秒级克隆 GB 级目录。
  - **硬伤**：缺乏面向 Agent 的统一跨平台抽象，也没有把文件快照与 Agent 的“Step / Tool Call”绑定成可查询、可回滚、可 diff 的事务日志。

**机会判断**
- ✅ **高价值方向**：做一个<strong>“原生 CoW 内核性能 + Step 级事务语义”的轻量 Agent 文件系统层</strong>——底层用 APFS clone / OverlayFS / Btrfs reflink（零 FUSE 税），上层把每次工具调用前后做成轻量化不可变快照，支持 `rollback --to-step 14`、`fork --from-step 10`、`diff step-10..step-14`。

---

### 领域 3：并发构建、包管理与本地资源争抢（高痛点蓝海）

**为什么传统方案失效**
- 这是目前多 Agent 本地开发中最真实、最让人崩溃、但几乎没人系统性解决的问题：
  - **CPU 过载雪崩**：`cargo`、`tsc`、`esbuild`、`pytest`、`go test` 默认假设自己独占整台机器的 CPU 核心。5 个 Agent 同时触发构建 = `5 × 32` 线程疯狂抢占，系统 Load 飙升、上下文切换把机器拖死。
  - **磁盘与缓存锁死**：
    - Rust：每个 worktree 独立 `target/` 轻松吃掉 10–40GB；而本地 `sccache` 在不同目录路径下命中率暴跌甚至锁竞争。
    - Node：`npm`/`pnpm` 并发装包频繁撞锁或报 `EBUSY`/`EACCES`。
    - Bazel：本地 output base 强制单进程锁，多 Agent 同时跑直接阻塞排队；强行开多个 output base 则磁盘成倍爆炸。
  - **重复验证浪费**：多个 Agent 或重试循环反复跑同一套未受影响的全量测试。

**已有项目与硬伤**
- **远程构建执行（RBE）**（Bazel + `BuildBuddy` / `Namespace`）：通过内容寻址存储（CAS）和远程 Action Cache 彻底解决本地并发，但**迁移与维护成本极高**，中小团队和非 Bazel 项目根本用不起。
- **社区临时方案**（如 `load-lock` 脚本、手动配置 `MAKEFLAGS` FIFO jobserver、在 `CLAUDE.md` 里写“禁止跑 `--release`”）：极其脆弱、语言绑死、依赖 Agent 乖乖听话。

**机会判断**
- 🔥 **顶级蓝海机会**：**面向多 Agent 的本地构建/测试透明调度器 + 跨 Worktree 缓存代理**。
  - 核心能力：
    1. **透明命令包装 / Jobserver 守护进程**：拦截多个 Agent 发出的重型构建/测试命令，统一管理机器级 CPU/内存配额（而不是各抢各的），同时让等待中的 Agent 明确收到队列状态而非卡死超时。
    2. **跨 Worktree 内容寻址结果缓存（Local CAS for Tests/Builds）**：基于输入文件哈希（而非绝对路径）缓存构建与测试结果——如果两个 Agent 或重跑循环在相同文件集上跑了相同单测，毫秒级直接返回缓存输出。
    3. **变更影响面自动裁剪**：自动把 Agent 发出的全量 `pytest` / `cargo test` 根据当前 git diff 缩窄到受影响的包/测试集。

---

### 领域 4：沙箱与本地安全/运行态隔离

**为什么传统方案失效**
- **云端沙箱**（Firecracker / gVisor）已经卷成红海，但各有硬伤：
  - `E2B`：Firecracker 隔离强、启动快，但缺原生 GPU、长会话受限。
  - `Daytona`：默认 Linux 容器共享宿主机内核（对不可信 LLM 代码安全性弱于 microVM），且核心生产代码已转向闭源商业化。
  - `Modal`：纯托管不可自建；GPU 沙箱（gVisor）与 Docker-in-Docker（VM 层）互斥；内存快照 alpha 受限（7 天过期、拍照即终止原实例、不可用于 GPU）；沙箱计费有 3x 溢价。
- **本地沙箱**（macOS `Seatbelt`/`sandbox-exec`、Linux `bubblewrap` + `Landlock` + `seccomp-BPF`）虽然快，但安全研究与实战暴露了大量漏洞与缺口：
  1. **只包命令不包全栈**：很多 Agent Harness 只沙箱化了子 shell 命令，但主进程和 **MCP Server 裸奔在宿主机全权限下**。
  2. **已知绕过**：模型曾自主利用 Linux `x32` ABI 绕过未校验架构的 seccomp 过滤器；通过 `/proc/self/root/usr/bin/npx` 绕过路径黑名单；甚至在被断网时通过 LLM 自带的 Web Search 工具把密钥拼进 URL 参数外带。
  3. **运行态未隔离**：文件隔离了，但 3 个 Agent 同时起 dev server 全部撞在 `localhost:3000` 和同一个本地 Postgres `5432` 上，互相清表导致测试随机失败。
  4. **凭证暴露**：Agent 环境变量或文件系统里直接放着真实的 `~/.aws/credentials`、GitHub Token、`.env`。

**已有项目与硬伤**
- 凭证代理有 `dtkav/agent-creds` 等早期个人项目，但配置门槛高、覆盖面窄。
- 数据库分支有 `Neon`（云端 CoW 分支 ~1s，提供 `neon_local`）、`Dolt`（Git 式 SQL 数据库）、`PGlite`（WASM 内存 Postgres），但与本地多 Agent 工作流（worktree + 端口 + 环境变量）之间**缺乏无缝粘合层**。

**机会判断**
- ❌ **不要碰**通用云端微虚拟机沙箱（重资本价格战）。
- ✅ **高价值机会**：**“Agent Local Runtime”——本地开发态的一体化隔离层**：
  - 统一编排：透明凭证注入代理（沙箱内只有假占位符，出网代理按域名白名单动态注入真 Token）+ 自动虚拟端口映射（每个 Agent 内部都以为自己在用 `3000`/`5432`，宿主机自动路由无冲突）+ 自动挂载临时 DB 分支（PGlite/Neon Local/SQLite CoW）+ 把 MCP Server 一并纳入最小权限沙箱。

---

### 领域 5：吞吐、性能与多层缓存（Prompt / KV / Tool Cache）

**为什么传统方案失效**
- Agent 流量与普通聊天完全不同：单次用户请求会触发 **5x–30x 的 Token 乘数**，且每一步都要把 20k–150k token 的历史上下文重新 Prefill 一遍。
- **三大缓存痛点**：
  1. **Prefix Cache 隐性破坏**：往 system prompt 头部塞动态时间戳、session ID，或者通过 MCP 动态增删 tool schema，导致整个 KV-Cache 前缀失效，成本和 TTFT 瞬间翻倍甚至暴涨 5 倍。
  2. **多 Agent 并发下的 LRU 驱逐失效**：Agent A 发完一轮请求后进入 10 秒工具执行/人工确认等待期，推理引擎的传统 LRU 策略把 Agent A 的 KV-Cache 踢掉；等工具返回时又得全量重算 Prefill。
  3. **并发重复工具调用**：多个 subagent 或重试循环反复查同一个文档、同一个 SQL Schema、同一个 API，白烧延迟和外部限额。

**已有项目与硬伤**
- **推理服务端**：`SGLang (RadixAttention)`、`LMCache`（KV 分层卸载到 CPU/NVMe/远端）、`llm-d` / `NVIDIA Dynamo`（缓存感知路由）、`KVFlow` / `CacheScout`（工作流 DAG 感知的 KV 驱逐与预取）。这些方向偏重算力集群与推理引擎底层，适合有 GPU 集群的团队，且 `KVFlow` 类调度大多还停留在论文/早期原型阶段。
- **客户端/代理层**：已有 `sernote/audit-prompt-caching` 等静态检查工具，但只做“事后审计”，不做“运行时守护”。

**机会判断**
- ❌ 个人/小团队不建议自研推理引擎。
- ✅ **精准切入点**：**Agent-Aware 本地/团队级透明缓存代理**：
  - 自动检测并警告（或规则改写）破坏 Prefix Cache 的动态前缀变更；
  - 对并发发出的相同只读工具/检索调用做 **In-flight Request Coalescing（并发合并去重）** 与带权限隔离的短期缓存；
  - 结合模型路由与会话级配额管理，防止失控 Agent 刷爆团队 API 账单。

---

### 领域 6：MCP 网关与工具调用并发控制

**为什么传统方案失效**
- MCP 将 `initialize`、`tools/list`、`tools/call`、`resources/read` 全部多路复用到单个 `POST /mcp` JSON-RPC 端点，导致传统 L7 HTTP 网关彻底失明，无法按具体工具做限流、鉴权和审计。
- 一个逻辑动作对应 3–5 次底层 HTTP 交互，按传统 QPS 限流会直接饿死 Agent；而直接返回 HTTP `429` 会导致大量 MCP 客户端崩溃（必须包装为 HTTP `200 OK` + JSON-RPC error，让 LLM 读懂错误并重规划）。
- 长连接 SSE 容易耗尽网关连接池；单个进入死循环的 Agent 会瞬间打爆共享 OAuth 上游的第三方 SaaS 限额（吵闹邻居问题）。

**已有项目与硬伤**
- `agentgateway`（Solo.io / Envoy）、Gravitee、Scalekit 等已入局，但普遍**偏重企业级 K8s/云原生部署**，本地和中小团队上手重；而且主要解决“连接与转发”，对 **Agent 特有的语义风控**（写操作前策略拦截、只读/写分类缓存、死循环熔断器）覆盖很薄。

**机会判断**
- ✅ **轻量级开源 MCP 策略代理（Policy & Circuit-Breaker Proxy）**：
  - 单二进制即插即用（支持 stdio 和 Streamable HTTP/SSE）；
  - 内置**死循环熔断器**（检测连续相同/高度相似参数调用自动熔断并向 LLM 返回结构化提示）；
  - 内置 **OPA 风格的 Agent Policy-as-Code 引擎**（拦截高危写操作、要求人工审批或触发 Dry-run）；
  - 按工具声明做安全缓存与会话级限流。

---

### 领域 7：浏览器自动化池（Browser Pool / CDP）

**为什么传统方案失效**
- 单无头 Chromium 跑复杂 SPA 极易膨胀到 1–2GB RAM，32GB 机器超过 15–20 并发就 OOM；Docker 冷启动 3–5 秒拖垮交互体验；Playwright 驱动层开销大，直连 CDP 又极易泄漏孤儿连接与 Blink 堆内存。

**已有项目与硬伤**
- `Browserbase`（商业托管、可观测性好但贵）、`Steel`（Apache-2.0 开源浏览器 API）、`Kernel`（基于 Unikraft Unikernel 将冷启动压到 <325ms）。
- **现状评估**：这个细分赛道已经比较卷，头部方案架构迭代很快。

**机会判断**
- ⚠️ **一般不建议从零做通用云端浏览器池**；除非切入极细分场景（例如面向端侧/内网的**超轻量 DOM 语义压缩 + 内存自愈本地浏览器池**）。

---

### 领域 8：确定性回放、时间旅行调试与写前状态校验（顶级空白）

**为什么传统方案失效**
- 长链路 Agent 存在**复合错误率**：单步 90% 准确率跑 50 步就几乎必挂。开发者在第 42 步发现 Agent 走偏，想要改一下 prompt 或 tool 逻辑再重测第 42 步——但现在**只能从第 1 步重跑**（烧钱、耗时、且前面 41 步的非确定性结果可能完全变了）。
- 另一个致命问题是 **TOCTOU（Time-of-Check to Time-of-Use）状态过期**：Agent 在第 5 步读了数据库/代码状态，思考规划了 30 秒，在第 12 步发起写操作时，外部世界已经被其他 Agent 或人类改过了，Agent 浑然不知直接写坏。

**已有项目与硬伤**
- `LangSmith`、`Langfuse`、`Braintrust`、`Phoenix` 等可观测性平台已经非常成熟，但它们本质上是 **Trace 日志平台**——只记录了文本输入输出，**没有把文件系统快照、外部 API/MCP 返回值、环境变量打包成可确定性重放的执行包**。

**机会判断**
- 🔥 **顶级空白（True White Space）**：**“Agent VCR + Time-Travel Debugger”**。
  - 核心机制：
    1. **双轨录制**：每一步记录 LLM 请求/响应 + 外部 Tool/MCP 的 I/O（VCR 录屏）+ 本地文件系统的 CoW 快照指针。
    2. **任意步断点分叉（Fork at Step N）**：开发者可以瞬间把文件系统还原到第 42 步，前 41 步全部 0 token / 0 副作用瞬间重放，从第 42 步换模型、改 prompt 或改工具代码直接继续跑。
    3. **与评测闭环打通**：录制下来的真实失败轨迹，可以直接导出为可离线重跑的回归测试（正好衔接你 9 月报告里的“自有负载成对实验”底座）。

---

## 3. 选型建议：如果你现在要挑一个项目动手

按 **“真实痛点强度 × 现有方案空白度 × 个人/小团队可控性 × 不易被大厂一句话干掉”** 四个维度排序，最推荐以下 3 个切入点：

### 推荐 ①：Agent 确定性回放与时间旅行调试引擎（Time-Travel VCR）
- **定位**：跨 Harness（Claude Code / Codex / 自建 Agent）的轻量 CLI/Proxy，把 `Step 级原生 CoW 文件快照` + `Tool/MCP 录制回放` 结合起来。
- **为什么最稳**：大厂原生可观测工具只管自家生态，且传统 Trace 平台缺本地文件系统状态绑定；它同时是开发调试工具和离线回归评测底座，随 Agent 任务变长（长程自主运行）价值单调递增。
- **MVP 验证（2–3 周）**：macOS APFS `clonefile`（Linux OverlayFS）+ MCP/Shell 录制代理，跑通“录一段 20 步编码任务 → 一键回滚到第 12 步 → 换 prompt/模型从第 12 步分叉重跑并对比 diff”。

### 推荐 ②：本地多 Agent 并发构建与资源调度层（Agent Build Scheduler + Local CAS）
- **定位**：专门治多 Agent 并行写代码时把本机 CPU/磁盘/锁全打爆的“本地交通警察 + 共享缓存”。
- **为什么最稳**：大厂重点都在云端沙箱，而海量开发者和小团队的核心痛点在本地开 4–8 个 worktree 跑 Agent 时电脑直接卡死、磁盘爆满；纯工程硬骨头，壁垒真实，不依赖模型能力波动。
- **MVP 验证（2–3 周）**：先做 Rust (`cargo`) 或 Node/TS (`pnpm`/`tsc`/`vitest`) 单生态，提供一个透明 wrapper（统一 CPU 并发槽位排队 + 基于内容哈希的测试结果跨 worktree 缓存 + `git diff` 影响面测试裁剪），实测 5 并发 Agent 下的耗时、CPU Load 与磁盘占用对比。

### 推荐 ③：本地 Agent 一体化安全与策略代理（Secret Proxy + Policy Firewall + Loop Breaker）
- **定位**：一个单二进制轻量代理，同时管住三件事——**不让 Agent 摸到真实密钥**（出网按域名动态注入）、**高危写操作拦截/写前状态校验**、**工具调用死循环熔断与只读去重**。
- **为什么最稳**：企业与个人越来越不敢给 Agent 开 `yolo` 模式，但现有方案（K8s 网关 / 零散 hook / 难配的 seatbelt）门槛太高。单二进制、零配置入侵、跨框架（通过 HTTP/MCP 代理）极具传播力。

---

## 4. 下一步建议

如果你想继续深入，可以选定上面 1–2 个方向，我可以帮你做下一轮**靶向深潜调研**：
1. 逐个扒 GitHub 现有最接近的开源项目（Star 数量、架构、Issue 里的真实用户抱怨）；
2. 设计该方向的最小可行架构（MVP Spec）与核心技术验证实验（PoC）。
