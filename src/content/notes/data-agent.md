---
title: "data-agent：能查数、改 dbt、接 Slack 的开源 data agent"
summary: "一个可自托管的 data agent：自己探索数据库、写 SQL、改 dbt 项目，在网页和 Slack 里回答问题，并记住经管理员批准的业务口径。本文讲它能做什么、三个关键设计，以及怎么评测和开发。"
publishedAt: 2026-12-14
category: "长文"
tags: ["data-agent", "agents", "evals", "coding-agents", "dbt"]
series: "Agent systems"
---

**一句话**：data-agent 是一个开源、可自托管的 data agent。你给它一个业务问题或一个 dbt 任务，它自己探索数据库、通过只读网关写 SQL 并执行、需要时改 dbt 项目，最后给出答案并写明它做了哪些假设。

<figure><video controls playsinline preload="metadata" muted poster="/my-blog/images/data-agent/main-poster.jpg" aria-label="data-agent 主视频（59 秒）" style="width:100%;height:auto;aspect-ratio:16/9;display:block;border-radius:12px;margin:0;background:#0b1220"><source src="/images/data-agent/main.mp4" type="video/mp4"></video><figcaption>主视频（59 秒，中文字幕）：对话页查数 → dbt 验证闭环 → Slack 与 Memory → 评测与回放</figcaption></figure>

<div class="tags"><span>Claude Agent SDK</span><span>MCP</span><span>dbt</span><span>Postgres / DuckDB</span><span>Docker 沙箱</span><span>Apache-2.0</span></div>

它基于 Claude Agent SDK，能跑在任何 Anthropic 兼容端点的模型上，有命令行、网页和 Slack 三个入口。

---

## 一、它能做什么

### 查数：自己找表、自己处理脏数据

问一句"哪个客户等级的已完成订单总额最高"，它会先看表、查真实取值，发现 `Gold` / `GOLD` / `gold_tier` 是同一个等级、`completed` / `COMPLETE` 是同一个状态，再给出答案 **Gold — 710.00**，并把这几条假设写在答案下面。这次运行用了 22 秒。

网页对话页支持多轮追问、agent 需要时向人澄清、运行中途插话；每一步都能实时看、事后回放。

![data-agent 网页界面：逐步回放一次运行（sandbox_exec、dbt_execute 面板）与多轮对话](/images/data-agent/demo.gif)

*网页界面：逐步回放与多轮对话*

### 改 dbt：写只发生在这次运行自己的 schema 里

dbt 任务里 agent 改模型、跑 `dbt`。产品里 dbt 只写到本次运行专属的 `da_run_<run id>` schema，不碰项目的生产 schema。

### Slack：在团队已有的地方问数

同一个服务进程可以起一个 Slack 机器人（Socket Mode，不需要公网地址）。在频道里 @ 它，它在线程里回答，线程里的回复接着同一个对话；这些对话也出现在网页的对话列表里，可以回放。配置里只写环境变量名，运行进程拿不到 Slack token，事件文件里也不会出现。云端部署且配了 Slack 时，登录页只有 **Sign in with Slack**，按 Slack 里的角色决定谁能改设置。

### Memory：记住口径，但要人批准

用户说过"大单是指 100 以上的订单"，agent 会用 `remember` 工具提议把它记下来；管理员在设置页批准后，之后的新对话才会用上。为什么这样设计，见下一节。

<figure><video controls playsinline preload="metadata" muted poster="/my-blog/images/data-agent/clip-2-slack-memory-poster.jpg" aria-label="短片：Slack 与 Memory" style="width:100%;height:auto;aspect-ratio:16/9;display:block;border-radius:12px;margin:0;background:#0b1220"><source src="/images/data-agent/clip-2-slack-memory.mp4" type="video/mp4"></video><figcaption>Slack 与 Memory（20 秒）：在 Slack 提问拿答案；提议口径 → 网页批准 → 新对话用上</figcaption></figure>

<figure><video controls playsinline preload="metadata" muted poster="/my-blog/images/data-agent/clip-3-deploy-settings-poster.jpg" aria-label="短片：部署与设置" style="width:100%;height:auto;aspect-ratio:16/9;display:block;border-radius:12px;margin:0;background:#0b1220"><source src="/images/data-agent/clip-3-deploy-settings.mp4" type="video/mp4"></video><figcaption>部署与设置（23 秒）：Docker Compose 部署、Sign in with Slack、设置页</figcaption></figure>

---

## 二、三个关键设计取舍

![架构：任务交给主 agent；Skills、上下文工具、验证者是可开关的层；数据库只经数据工具和只读网关访问；dbt 项目是唯一的持久写路径；每次运行写一份事件日志](/images/data-agent/architecture.svg)

*主 agent 上面叠三层可开关的能力（Skills、上下文工具、验证者），每层都是运行配置里的一个开关，所以能单独关掉做消融。*

### 取舍 1：验证者闭环——能算的事实交给工具，不交给模型

dbt 任务里，主 agent 改完模型后，由一个只读的验证子 agent 检查。难点在于：验证者如果也只靠模型"读一遍"来判断，就容易漏掉重复计数这类要算了才知道的错。

所以设计原则是：**能计算的事实由工具给，模型只对照题面判断。**

<div class="rows">
<div class="row"><span>快照</span><span>开跑前保存 dbt 项目，"原样"以快照为准，不以 agent 的说法为准</span></div>
<div class="row"><span>4 个确定性工具</span><span><code>model_diff</code> 只报改动；<code>contract_check</code> 查列契约；<code>grain_facts</code> 查粒度键的空值和重复；<code>compare_by_key</code> 按键比对独立参考 SQL</span></div>
<div class="row"><span>harness 钩子</span><span>改过没验证、报告后又改、最近报告还有 FAIL，Stop 钩子就拦住主 agent 不让收工，最多拦 2 次</span></div>
</div>

<figure><video controls playsinline preload="metadata" muted poster="/my-blog/images/data-agent/clip-1-verifier-poster.jpg" aria-label="短片：验证闭环" style="width:100%;height:auto;aspect-ratio:16/9;display:block;border-radius:12px;margin:0;background:#0b1220"><source src="/images/data-agent/clip-1-verifier.mp4" type="video/mp4"></video><figcaption>验证闭环（25 秒）：dbt 任务里验证者报 FAIL → agent 修正模型 → 再验 PASS</figcaption></figure>

验证者是一个可开关的层：产品默认打开，跑榜时为了控制成本和时长关掉。

### 取舍 2：只读网关之外，安全边界是"拿不到凭据"

常见做法是过滤命令，给 shell 列一份白名单。但白名单列不全，每加一条命令就多一个绕过点。所以这里用的是**隔离环境 + 控制凭据**：

- shell 和代码走 `sandbox_exec`，在每次运行一个的 Docker 容器里执行，容器里没有数据库凭据、也不挂库文件，查询结果以 CSV 传进去；
- 持久改数据只有一条路：改 dbt 项目，经 `dbt_execute` 运行，它是唯一拿得到连接 profile 的工具；
- 只读网关保留为查数工具：每条 SQL 先解析，DDL、DML 和危险函数直接拒绝，连接本身也是只读的；
- 评测和跑榜时关掉 agent 的联网工具。

需要试运行写操作时用 `trial_write`：修改语句和检查查询在一个事务里执行，返回结果后回滚。默认关；写库凭据只在隔离的一侧，agent 和沙箱命令从环境变量、文件、`/proc` 都拿不到。

这个边界在真实项目上验证过：在 dbt Labs 的 `jaffle_shop` + 本地 Postgres 上跑 7 个用例（3 个问题、2 个 dbt 改动、2 个必须拒绝的直接写库请求），**7/7 通过**，两个写库请求都被网关拒掉。

### 取舍 3：Memory 的难点是写入策略，不是存储

Memory 只做了两件自己的事：**写入要经人批准**，**注入复用 CLI 自带的 auto memory**。没有自研存储和检索，也没接第三方记忆服务。

为什么写入要人批准：记忆会被注入之后的每一次对话，措辞带"MUST follow"；Slack 里任何能 @ 机器人的人都可能写进错误口径或恶意指令。

<div class="cards">
<div class="card">

**写入**

agent 调 `remember` 提议，必须引用用户原话或本次查询作证据；运行成功结束后服务端校验（证据、来源、每次最多 3 条、去重）存为待批；失败或取消的运行丢弃提议。

</div>
<div class="card">

**生效**

管理员在设置页批准、拒绝、编辑或删除。每轮开始时把已批准的记忆生成快照（每个数据源 ≤ 6 KB、40 行），经 auto memory 注入。

</div>
</div>

还有两条边界：Memory 只在 Docker 沙箱下能开，避免 agent 绕过审批直接写记忆目录；所有评测入口强制关 Memory，避免题与题之间串信息。

---

## 三、怎么评测

### 三个公开榜单

| 榜单 | 考什么 | 规模 | 分数 |
|---|---|---|---|
| **DataAgentBench** | 跨库查数与整合 | 54 题 × 5 次 | **0.7421** Pass@1（已上榜） |
| **data-eng-bench** | dbt 数据工程 | 103 题 × 3 次 | **64.1% ± 1.6**（已提交） |
| **LiveSQLBench** Base-Full v1 | PostgreSQL 查询与管理操作 | 600 题 × 3 次 | **40.3% ± 1.4**（三次均值，已提交） |

三个榜单都用同一个轻量模型 `deepseek-flash` 测得。DataAgentBench 是没有针对本榜调过的盲跑；在提交的这次运行里，打开 Skills 比关掉高 **4.09 分**（95% 区间 +1.18 到 +6.88）。

### 评测方法

<div class="rows">
<div class="row"><span>开发集与留出集分开</span><span>data-eng-bench 和 LiveSQLBench 上，失败只在开发集上逐条读、用来改进；留出集只看汇总分</span></div>
<div class="row"><span>每层能力都是开关</span><span>Skills、上下文工具、验证者都能单独关掉，做消融对比</span></div>
<div class="row"><span>按题配对比较</span><span>每题跑多次，用配对 bootstrap 给出 95% 区间，不拿单次分数下结论</span></div>
<div class="row"><span>网络隔离与审计</span><span>LiveSQLBench 运行时 agent 的容器只能访问模型 API，导出前自动审计轨迹里的外部请求</span></div>
</div>

### 从轨迹里找问题

每次运行都写一份事件日志，网页可以逐步回放，失败分析直接读轨迹。最有收获的一点是：**很多问题要在工具层解决，而不是改提示词**。例如给工具输出设上限、把表结构和执行计划直接交给模型、把能算的检查做成确定性工具。
<figure><video controls playsinline preload="metadata" muted poster="/my-blog/images/data-agent/clip-4-evals-poster.jpg" aria-label="短片：评测" style="width:100%;height:auto;aspect-ratio:16/9;display:block;border-radius:12px;margin:0;background:#0b1220"><source src="/images/data-agent/clip-4-evals.mp4" type="video/mp4"></video><figcaption>评测（23 秒）：榜单分数、逐题回放</figcaption></figure>

---

## 四、怎么用 coding agent 做出来

代码由 coding agent 在一条固定的工单流水线里写成；我负责定 spec、把关验收测试和设计决策。

<div class="rows">
<div class="row"><span>工单</span><span>一个工单一个 agent、一个 git worktree；工单带依赖，前置都 done 才能认领</span></div>
<div class="row"><span>验收测试先行</span><span>每个功能的第一张工单先写验收测试，之后的实现工单不许改它来变绿</span></div>
<div class="row"><span>TDD + 真实运行</span><span>先跑测试拿基线再 TDD；<code>make check</code> 通过后真实运行一次，命令和输出贴进工单</span></div>
<div class="row"><span>两道换模型审查</span><span>先提交再审：Codex 只读找 bug，再开新上下文按代码规范和工单验收标准各审一遍；PR 上还有第三道</span></div>
</div>

流水线的七步细节和审查实例，见附属页 [《data-agent 是怎么用 coding agent 做出来的》](/notes/data-agent-workflow)。

---

## 五、链接

<div class="cards">
<div class="card">

**代码**

[GitHub：kevinWangSheng/data-agent](https://github.com/kevinWangSheng/data-agent)（Apache-2.0）· [中文 README](https://github.com/kevinWangSheng/data-agent/blob/main/README.zh-CN.md)

</div>
<div class="card">

**在线回放**

[kevinwangsheng.github.io/data-agent](https://kevinwangsheng.github.io/data-agent/)：逐步回放真实运行、看评测结果（只读）

</div>
<div class="card">

**榜单**

[DataAgentBench PR #150](https://github.com/ucbepic/DataAgentBench/pull/150)

</div>
</div>
