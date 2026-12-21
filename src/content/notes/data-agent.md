---
title: "data-agent：一个上了 DataAgentBench 榜单的开源 data agent"
summary: "用 Claude Agent SDK 做的可自托管 data agent：查数、改 dbt、接 Slack、经人批准的 Memory。DataAgentBench 盲跑 0.7421，2026-12-01 由维护者加入榜单；验证者没有提高准确率，消融也不显著，都照实写。代码全部由 coding agent 按工单流水线写成。"
publishedAt: 2026-12-14
category: "长文"
tags: ["data-agent", "agents", "evals", "coding-agents", "dbt"]
series: "Agent systems"
---

**一句话**：data-agent 是一个开源、可自托管的 data agent。你给它一个业务问题或一个 dbt 任务，它自己探索数据库、通过只读网关写 SQL 并执行、需要时改 dbt 项目，最后给出答案并写明它做了哪些假设。

<figure><video controls playsinline preload="metadata" muted poster="/my-blog/images/data-agent/main-poster.jpg" aria-label="data-agent 主视频（59 秒）" style="width:100%;height:auto;aspect-ratio:16/9;display:block;border-radius:12px;margin:0;background:#0b1220"><source src="/images/data-agent/main.mp4" type="video/mp4"></video><figcaption>主视频（59 秒，中文字幕）：对话页查数 → dbt 验证闭环 → Slack 与 Memory → 评测页和榜单分数</figcaption></figure>

<div class="tags"><span>Claude Agent SDK</span><span>MCP</span><span>dbt</span><span>Postgres / DuckDB</span><span>Docker 沙箱</span><span>Apache-2.0</span></div>

它是基于 Claude Agent SDK 的命令行 agent，能跑在任何 Anthropic 兼容端点的模型上；本文所有数字都用同一个模型 `deepseek-flash` 测得。

| 榜单 | 分数 | 状态 |
|---|---|---|
| **DataAgentBench**（54 题 × 5） | **0.7421** Pass@1（盲跑） | 已上榜，维护者 2026-12-01 在 PR #150 中加入 |
| **data-eng-bench**（103 个 dbt 任务 × 3） | **64.1% ± 1.6** | 已提交 PR #20，open |
| **LiveSQLBench** Base-Full v1（600 题 × 3） | **40.3% ± 1.4**（三次均值） | 第 1 次（40.5%）已于 2026-12-21 邮件提交，待上榜 |

---

## 一、它能做什么

### 查数：自己找表、自己处理脏数据

问一句"哪个客户等级的已完成订单总额最高"，它会先看表、查真实取值，发现 `Gold` / `GOLD` / `gold_tier` 是同一个等级、`completed` / `COMPLETE` 是同一个状态，再给出答案 **Gold — 710.00**，并把这几条假设写在答案下面。这次运行 22 秒、13 轮、花了 $0.007。

网页对话页支持多轮追问、agent 需要时向人澄清、运行中途插话；每一步都能实时看、事后回放。

![data-agent 网页界面：逐步回放一次运行（sandbox_exec、dbt_execute 面板）与多轮对话](/images/data-agent/demo.gif)

*网页界面：逐步回放与多轮对话（README 第一屏的动图）*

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

dbt 任务里，主 agent 改完模型后由一个只读的验证子 agent 检查。第一版验证者靠模型"读"来判断，结果信号很弱：**所有检查都 PASS 的 trial 成功率 63%，整体是 62%**；34 个失败的 trial 里只有 10 个收到过 FAIL。它还会把 agent 带偏，比如让 agent 删掉评分器需要的过滤条件。

第二版的原则是：**能计算的事实由工具给，模型只对照题面判断。**

<div class="rows">
<div class="row"><span>快照</span><span>开跑前保存 dbt 项目，"原样"以快照为准，不以 agent 的说法为准</span></div>
<div class="row"><span>4 个确定性工具</span><span><code>model_diff</code> 只报改动；<code>contract_check</code> 查列契约；<code>grain_facts</code> 查粒度键的空值和重复；<code>compare_by_key</code> 按键比对独立参考 SQL</span></div>
<div class="row"><span>harness 钩子</span><span>改过没验证、报告后又改、最近报告还有 FAIL，Stop 钩子就拦住主 agent 不让收工，最多拦 2 次</span></div>
</div>

<figure><video controls playsinline preload="metadata" muted poster="/my-blog/images/data-agent/clip-1-verifier-poster.jpg" aria-label="短片：验证闭环" style="width:100%;height:auto;aspect-ratio:16/9;display:block;border-radius:12px;margin:0;background:#0b1220"><source src="/images/data-agent/clip-1-verifier.mp4" type="video/mp4"></video><figcaption>验证闭环（25 秒）：dbt 任务里验证者报 FAIL → agent 修正模型 → 再验 PASS</figcaption></figure>

**但结论要照实说**：验证层在任何一次测量里都没有提高准确率，每次成功的花费却翻了一倍（开发集 $0.147 对 $0.072），每个 trial 还多花约 150 秒。所以评测阶段选了 `no-verifiers` 当推荐配置，data-eng-bench 的提交也用这个配置。这是成本决定，数据并没有显示验证者降低准确率。后来做产品配置时（2026-11-27），产品默认改回了 `full`：产品里全部能力启用、按需加载；评测和跑榜仍用各自的配置文件。

### 取舍 2：只读网关之外，安全边界是"拿不到凭据"

一开始的思路是过滤命令：dbt 任务的 Bash 只允许跑 dbt。结果白名单列不全，每加一条命令就多一个绕过点，工单 04 两轮审查都在补绕过；对照的上游项目也没有一家这么做。

后来改成 **隔离环境 + 控制凭据**（ADR-0010）：

- shell 和代码走 `sandbox_exec`，在每次运行一个的 Docker 容器里执行，容器里没有数据库凭据、也不挂库文件，查询结果以 CSV 传进去；
- 持久改数据只有一条路：改 dbt 项目，经 `dbt_execute` 运行，它是唯一拿得到连接 profile 的工具；
- 只读网关保留为查数工具：每条 SQL 先解析，DDL、DML 和危险函数直接拒绝，连接本身也是只读的；
- 评测和跑榜的入口一律不联网。

后来 LiveSQLBench 的管理题需要"写"，加了 `trial_write`：修改语句和检查查询在一个事务里执行，返回结果后回滚。默认关；写库凭据只在隔离的一侧，agent 和沙箱命令从环境变量、文件、`/proc` 都拿不到。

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

还有两条边界：只在 Docker 沙箱下能开——实测 local 沙箱下模型用 `sandbox_exec` 绕过文件守卫，直接写进了记忆目录；所有评测入口强制关 Memory，避免题与题之间串信息。

被否掉的方案：mem0 需要 embedding 端点而 DeepSeek 没有，也没有批准流程；OpenViking 是 AGPL 服务端，也没有"待批准"状态；"写入直接生效"被上面的理由否掉。

---

## 三、怎么证明：三个榜单，和不显著的消融

### 榜单分数（分开看，不混用）

<div class="rows">
<div class="row"><span>DataAgentBench</span><span><strong>0.7421</strong> Pass@1，盲跑，标 "Tuned prompt: no"，是最终提交并上榜的版本。维护者 2026-12-01 在上游 PR #150 加入榜单，重新评分与我们一致、没发现答案泄漏。<small>同一时期 Skills 关闭的 baseline 是 0.7012，差 +4.09 分，95% 区间 +1.18 到 +6.88，显著。2026-11-22 的榜单里，盲跑在未调提示词的 32 条中排第 9。</small></span></div>
<div class="row"><span>DataAgentBench 重跑</span><span>0.7588 在 2026-11-15 到 11-22 曾是 PR #144 的内容，后来换成盲跑；0.7639 从未提交。两次都是看过本榜失败后做通用修复的重跑，按榜单定义算调过提示词。第三轮 baseline 涨到 0.7614，差距缩到 +0.25，不显著。</span></div>
<div class="row"><span>data-eng-bench</span><span><strong>64.1% ± 1.6</strong>，pass@3 0.748，103 题 × 3，$15.16。PR #20 已提交，仍 open。<small>103 题上没有跑 baseline。</small></span></div>
<div class="row"><span>LiveSQLBench</span><span>Base-Full v1 三次 40.5 / 38.8 / 41.7，<strong>均值 40.3% ± 1.4</strong>，实付 $26.12（标价 $52.23）。agent 的容器只能访问模型 API 的主机；提交的第 1 次（40.5%）是三次里唯一没有尝试外部请求的一次，不是最好的一次，2026-12-21 已邮件提交，尚未上榜，所以公平比较看均值。<small>Base-Full 上没跑 baseline。</small></span></div>
</div>

### 消融：每一层都是开关，但读不出方向

在 data-eng-bench 预先留出的 30 题上，每题 3 次、5 个配置，共 450 个 trial：

| 配置 | 准确率 |
|---|---|
| full（全开） | 66.7% ± 1.6 |
| **no-verifiers**（评测时的推荐配置） | **71.1% ± 1.9** |
| no-skill | 64.4% ± 2.5 |
| no-context | 57.8% ± 2.2 |
| baseline（全关） | 65.6% ± 2.7 |

<div class="callout">

**所有配对差的 95% 区间都跨 0。** 推荐配置比 baseline 高 +5.6 分，区间 −3.3 到 +15.6，不显著。所以 data-eng-bench 留出集上，agent 的各层**没有显著超过 baseline**。结论是"读不出方向"，这比"各层没用"弱。30 题 × 3 次可能不够，这一点在跑之前就写成了已知风险。

</div>

LiveSQLBench 开发集上逐层叠加时，只有"加 Skill"这一步显著，+6.5 分（+3.5 到 +9.9），而且只在 SELECT 题上。

### 失败归因：大头在工具和 harness，不在推理

- **dbt 任务**：读完一轮 180 个 trial，可修的大头在工具和运行环境：照抄上游的接口没抄它的边界设计（`list_tables` 一次返回 66.5 万字符，125/180 个 trial 撞上）；能算的事实交给了模型判断；本地环境和容器不一致（dbt profile 的相对路径在 97/180 个 trial 里失效）。修完后卡死和超长输出都消失了，**但准确率没有可测的提升**。
- **DataAgentBench**：第一轮 60 个失败 trial 里，23 个来自题目或评分脚本本身，7 个是推理错误；评分按子串匹配，列出备选答案就能"蒙对"，有 5 次通过被判为来自宽松评分。
- **LiveSQLBench**：开发集失败大类是题意歧义、排序和并列、误用知识库公式；从这些失败写出的通用规则成了 LiveSQLBench Skill，也就是逐层叠加里唯一显著的那一步。

<figure><video controls playsinline preload="metadata" muted poster="/my-blog/images/data-agent/clip-4-evals-poster.jpg" aria-label="短片：评测" style="width:100%;height:auto;aspect-ratio:16/9;display:block;border-radius:12px;margin:0;background:#0b1220"><source src="/images/data-agent/clip-4-evals.mp4" type="video/mp4"></video><figcaption>评测（27 秒）：两个榜单的分数、消融图、逐题回放</figcaption></figure>

完整的表格、三轮 DAB 对比、LiveSQLBench 的逐步结果和花费，见附属页 [《data-agent 评测细节》](/notes/data-agent-evals)。

---

## 四、怎么用 coding agent 做出来

代码由 coding agent 按固定流程写成，人只决定 spec、验收测试和每一次大规模评测。

<div class="rows">
<div class="row"><span>工单</span><span>一个工单一个 agent、一个 git worktree；工单带依赖，前置都 done 才能认领</span></div>
<div class="row"><span>验收测试先行</span><span>每个功能的第一张工单先写验收测试，之后的实现工单不许改它来变绿</span></div>
<div class="row"><span>TDD + 真实运行</span><span>先跑测试拿基线再 TDD；<code>make check</code> 通过后真实运行一次，命令和输出贴进工单</span></div>
<div class="row"><span>两道换模型审查</span><span>先提交再审：Codex 只读找 bug，再开新上下文按代码规范和工单验收标准各审一遍；PR 上还有第三道</span></div>
</div>

规模：**186 个合并的 PR**，tests/ 下 **3,174 个测试函数**（pytest 收集 4,978 个用例）。

一个例子说明为什么"真实运行"这一步不能省：Memory 的单元测试没发现问题，但服务器上真实运行时，模型调 `remember` 成功、提议却没入库。原因是真实栈里 SDK 把工具结果包成了 `{"result": ...}`，而单元测试只用了裸形状。

评测本身也有规矩：开发集 dev-3 里全开配置比 baseline 低 11.1 分且显著；此前一张工单按模型归因一次改了 5 类 Skill 规则、只用 3 题 × 1 次验证，没测出提升。ADR 的归因是"改什么、改完怎么判"没有规矩，于是定下"先读轨迹、一个失败模式一个改动、修复只依据开发集"的改动验收协议（ADR-0008）。

流水线的七步细节、审查抓到的真实问题，见附属页 [《data-agent 是怎么用 coding agent 做出来的》](/notes/data-agent-workflow)。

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

**评测报告**

[docs/report.md](https://github.com/kevinWangSheng/data-agent/blob/main/docs/report.md)：消融、花费、失败归因、已知限制（英文）

</div>
<div class="card">

**榜单**

[DataAgentBench PR #150](https://github.com/ucbepic/DataAgentBench/pull/150) · [data-eng-bench PR #20](https://github.com/Snowflake-Labs/data-eng-bench/pull/20) · [LiveSQLBench](https://livesqlbench.ai)

</div>
</div>
