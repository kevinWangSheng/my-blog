---
title: "脱离回路之后：Lydia Hallie 的 Claude Code 新实践补全"
summary: "人从回路里退出来的每一处，都要由模型、harness 或环境接手：沙箱、Deny 规则、Auto Mode、检查点、CI 关口与 orchestrator 的 context 管理。"
publishedAt: "2026-11-13T12:00:00-08:00"
category: "视频精炼"
tags: ["claude-code","coding-agents","video-notes"]
series: "AI 软件工程活体系"
interactive: "/notes/interactive/software-engineering/youtube-vlfcjwuv4es/"
---

顺着 Lydia Hallie《Rethinking Claude Code Best Practices》（17 分钟）的顺序，把每一步她没展开的机制和具体做法补上。每条事实标注来源是视频原话还是当天核对的官方文档。

https://www.youtube.com/watch?v=vlfCjWuv4es

她用 17 分钟讲了一条主线：人从回路里退出来的每一处，都要由模型、harness 或环境接手。这份笔记顺着她的顺序，把每一步她没展开的机制和具体做法补上，并先回答你最关心的那个问题：orchestrator 的 context 到底怎么管。

<div class="tags"><span>视频：<a href="https://www.youtube.com/watch?v=vlfCjWuv4es">AI Engineer 频道</a>，2026-11-12 发布，17:31</span> <span>讲者：Lydia Hallie（Anthropic，Claude Code 团队）</span> <span>文档核对日：2026-11-13</span></div>

<div class="callout"><b>怎么读这页</b><ul><li>每条事实前有来源标记：<span class="pill" data-tone="blue">视频</span>她的原话；<span class="pill" data-tone="green">文档</span>我今天在官方文档里核对过；<span class="pill" data-tone="amber">推断</span>文档没写、我根据已知机制推的。</li><li>蓝色时间戳（如 <a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=975s">16:15</a>）点了直接跳到视频对应位置。</li><li>交互版顶栏的「只看补充」会隐藏她的原话，只留补充和做法。</li></ul></div>

## 先回答你的问题：orchestrator 的 context 怎么管

<div class="callout"><p><strong>她说了什么</strong></p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=977s">16:17</a> 全片关于 context 只有这一段：用 Claude Code Projects 之后，「我们不再管理 context，全都自动完成，不用再想什么时候 compact 或 clear」。机制没讲。</p></div>

<div class="callout"><p><b>答案：主要不靠压缩。orchestrator 根本不保留完整历史。</b></p><p><span class="pill" data-tone="green">文档</span>Projects 文档的原文是：线程会自动压缩；而项目对话（也就是 orchestrator）「基于最近的消息、最近的线程和项目记忆工作，而不是它的完整历史，所以项目跑多久它就能跑多久。任何绝不能丢的东西，放进项目记忆」。</p><p>拆开就是三件事同时在起作用：</p><ol><li><b>滑动窗口。</b>orchestrator 每一轮只带最近的消息和最近的线程状态，旧历史直接不进 context。</li><li><b>外置记忆文件。</b>需要长期保留的决定、要求、踩过的坑写进项目记忆（一组文件，索引是 <code>MEMORY.md</code>），每个云端线程启动时读索引，需要时再打开其他文件。</li><li><b>隔离。</b>干活的线程各有各的 context window，orchestrator「只看到线程汇报回来的东西，看不到它们的每一步」。<span class="pill" data-tone="blue">视频</span>她还说主会话自己不写代码；文档的说法是它决定什么变成线程，小问题就地回答。</li></ol></div>

### 你的几个猜测，逐个对照

| 你的猜测 | 在她这套体系里的位置 | 依据 |
| - | - | - |
| 压缩 | 用在**线程**（干活的会话）上，自动触发。orchestrator 这层不靠它。 | <span class="pill" data-tone="green">文档</span> |
| handoff | 有，而且是两种。一是项目记忆文件，跨线程传递结论。二是线程自己装满时，文档提到它可能「在一个全新会话里继续」，否则要你让 orchestrator 另起一个线程接手剩余工作。 | <span class="pill" data-tone="green">文档</span> |
| 拉尔夫循环 | 官方有同类机制，但用途变了：`/goal` 和 Stop hook 是「同一个会话里不让它提前停」，解决的是提前收工，不是 context 太满。每轮换全新 context 的原版 Ralph，文档里没有出现这个名字，形状最接近的是无人值守批处理示例（`for … claude -p`）。 | <span class="pill" data-tone="green">文档</span> + <span class="pill" data-tone="amber">推断</span> |
| shell | 不是 context 管理手段。文档说 Claude 唯一做不了的是决定「开始」，得由你、定时器或事件来启动；shell 脚本里的 `claude -p` 是其中一种启动方式。 | <span class="pill" data-tone="green">文档</span> + <span class="pill" data-tone="amber">推断</span> |
| （你没提的）代码托管 | 真正的长期状态在 git 里：每个云端线程在自己的分支上工作，需要时开 PR。线程的 VM 是一次性的，分支和 PR 不是。orchestrator 记不住的，PR 记得住。 | <span class="pill" data-tone="green">文档</span> + <span class="pill" data-tone="amber">推断</span> |

### 四层 context，各管各的

<div class="rows"><div class="row"><div>Orchestrator<br><small>项目对话 · 建议 Fable</small></div><div>做拆分、派发、判断回报（她说它不写代码）。context = 最近消息 + 最近线程 + 项目记忆。不保留全历史，所以不会满。默认 effort 是 low。</div></div><div>↓ 派任务（附项目指令） ↑ 只回报结果</div><div class="row"><div>Thread<br><small>一个完整会话 · 建议 Opus 5.5</small></div><div>独立 context window，自己的分支，需要时开 PR。接近上限时自动压缩；装满后在新会话续跑，或由 orchestrator 另起线程。</div></div><div>↓ 派旁支任务 ↑ 只回摘要</div><div class="row"><div>Subagent / Workflow<br><small>线程内部</small></div><div>子 agent 在自己的 context 里做搜索、长日志、独立评审，只把摘要带回线程。Workflow 更进一步：循环和中间结果放在脚本变量里，Claude 的 context 只收到最终答案。</div></div><div class="row"><div>context 之外<br><small>持久状态</small></div><div>项目指令（≤16,000 字符，每个新线程都带）· 项目记忆文件 · 各仓库的 <code>CLAUDE.md</code> · git 分支与 PR · Library 里的产出文件。</div></div></div>

<div class="callout"><b>文档没写的部分。</b><span class="pill" data-tone="amber">推断</span>「最近的线程」具体以什么形式进入 orchestrator 的 context（是每个线程一段状态摘要，还是最后一条汇报原文）、多旧的消息会被丢、丢之前是否自动写进记忆，文档和发布博客都没有说明。能确定的只有一条操作含义：<b>你在对话里说过但没让它「记住」的东西，过一段时间它会真的忘</b>。所以纠正线程的时候，同时说一句「记住这条」。</div>

<details><summary>单个会话里，压缩之后什么会留下、什么会丢</summary><p><span class="pill" data-tone="green">文档</span>这决定了你该把规则写在哪里。</p><div><table><thead><tr><th>内容</th><th>压缩之后</th></tr></thead><tbody><tr><td>系统提示、项目根 <code>CLAUDE.md</code>、不带路径限定的 rules、auto memory</td><td>从磁盘重新注入，不会丢</td></tr><tr><td>plan mode 写的计划</td><td>从磁盘重新注入</td></tr><tr><td>读过或改过的文件</td><td>重新读最多 5 个（最近修改优先）；超过 5,000 token 的只留路径</td></tr><tr><td>调用过的 skill 正文</td><td>重新注入，每个上限 5,000 token，总共 25,000 token，最早的先丢</td></tr><tr><td>带 <code>paths:</code> 的规则、子目录里的 <code>CLAUDE.md</code></td><td>被摘要掉，等下次碰到对应文件再按需加载</td></tr><tr><td>你在对话里口头说的约束（如「先别 push」）</td><td>可能在摘要里丢失。要紧的写成 deny 规则</td></tr><tr><td>后台命令、后台 subagent</td><td>继续运行，Claude 会被提醒哪些还在跑</td></tr></tbody></table></div><p>触发点：原生 1M 窗口的模型（Fable、Opus 4.7 及以后、Sonnet 5 及以后、Haiku 5.5）默认在约 967K token 处压缩；云端会话自己设了触发比例，在自动压缩窗口的中途就触发，而不是等窗口填满；订阅用户的会话超过约 200K 且闲置时，会在缓存过期前被压缩一次。</p></details>

<details><summary>为什么官方现在说「context 不再是主要约束」</summary><p><span class="pill" data-tone="green">文档</span>官方最佳实践页末尾有一张「可以停止做的事」表，其中两条直接相关：</p><ul><li>旧建议「context window 是主要约束，要激进地管理」：现在多数模型是 1M 窗口加自动压缩，用完很少见。任务之间 <code>/clear</code> 仍然值得做，理由换成了「更聚焦、更省钱」。</li><li>旧建议「用 subagent 保护 context window」：用完 context 已经很少是问题。subagent 仍然适合并行、隔离噪声输出、独立评审，但每一样都要多花 token。</li></ul><p>所以现在管 context 的理由主要是<b>成本</b>：每次请求都发送整段对话，一个攒了三件无关任务的会话，做第四件时每一轮都在重读前三件。</p></details>

## 她的框架：人手里的五件事，各自交给谁

<div class="callout"><p><strong>她说了什么</strong></p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=31s">0:31</a> 年初的会话：Opus 4.5，跑得短，要反复纠正，往 <code>CLAUDE.md</code> 里加 IMPORTANT，没有 auto mode，要么逐条批准要么 <code>--dangerously-skip-permissions</code>。</p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=78s">1:18</a> 现在在 Anthropic：同时跑几十个会话，一跑几小时，自己验证，还有会话指挥别的会话。人变成了几十个会话的经理。</p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=121s">2:01</a> 以前的最佳实践其实是五件人肉工作：引导、批准、拒绝、检查、启动。每退出一处，就得有东西接手，接手方只有三个：模型、harness、环境。</p></div>

![Out of the loop 幻灯片：五件事交给模型、harness、环境](/images/lydia-hallie-claude-code-practices/img-01.jpg)

2:22 五件在回路里的工作，退出后由三方接手。

| 以前人做的 | 现在谁接手 | 属于哪一类 | 本页章节 |
| - | - | - | - |
| 引导（steering） | 模型本身 | 不确定性的 | [第 1 步](#1--换成今天的默认值)、[第 2 步](#2--给-claudemd-减肥) |
| 批准每条命令 | auto mode 分类器 | 不确定性的 | [第 3 步](#3--用大白话配置-auto-mode) |
| 说「不行」 | deny 规则 + 沙箱 + 云端环境 | 确定性的 | [第 4](#4--不能撤回的事写成-deny-规则)、[5](#5--沙箱限制命令跑起来之后能碰到什么)、[6 步](#6--搬到云端会话让密钥根本不在场) |
| 检查做完没 | 测试、hooks、CI、独立评审 | 确定性为主 | [第 7](#7--验证沿途设检查点)、[8 步](#8--多个会话并行ci-是统一的关口) |
| 启动每个会话 | orchestrator（Claude） | 不确定性的 | [第 9 步](#9--orchestrator只和一个会话对话) |

**她没明说的：整场演讲背后的那条分界线**

<span class="pill" data-tone="green">文档</span>官方最佳实践页把所有指令分成两类，她的每一步都能套进去：

- **不确定性的**：你写，模型读，模型决定怎么做。提示词、`CLAUDE.md`、skill、auto mode 分类器都属于这类。通常会照做，但没有保证。
- **确定性的**：你配置，harness 必须执行。hook、deny 规则、托管设置、strict 模式下的沙箱、CI、分支保护属于这类。不管模型怎么想都会生效。

判断一条规则放哪边，她给的标准是 [6:35](https://www.youtube.com/watch?v=vlfCjWuv4es\&t=395s)「错一次我能不能撤回」。文档补了另一个信号：如果你一直在给 `CLAUDE.md` 的某一行加重语气而它还是漏，这行就该变成 hook；反过来，如果某个 hook 管的只是偏好，删掉它让模型自己判断。

## 1 · 换成今天的默认值

<div class="callout"><p><strong>她说了什么</strong></p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=160s">2:40</a> 模型从 Opus 4.5 换成 Opus 5.5，权限从手动换成 auto mode。Opus 5.5 更懂意图和代码库，中途不用怎么纠正；auto mode 从 8 月起成为默认，不用逐条批准。</p></div>

**补充**

- <span class="pill" data-tone="green">文档</span>默认配置是 Opus 5.5 + **medium** effort。想让它多想，调 effort（`/effort high`），而不是在提示词里写 think hard，那类措辞现在只是普通文本。
- <span class="pill" data-tone="green">文档</span>内置默认为 auto 需要 Claude Code v2.1.228 以上（原生 Windows 为 v2.1.233）；v2.1.283 之前只对 Pro/Max/Ultra/Team 生效，之后扩展到所有计划和提供方。媒体报道的切换日期是 2026-08-14（Pro/Max/Team 新会话），这个日期我只看到二手报道。
- <span class="pill" data-tone="green">文档</span>在项目的 `.claude/settings.json` 里写 `permissions.defaultMode: "auto"` **不生效**，要在用户级设置、托管设置或命令行参数里设。
- <span class="pill" data-tone="green">文档</span>auto mode 连续被拦 3 次或累计 20 次会暂停，退回逐条询问。`claude -p` 非交互运行时不会暂停，被拦的那一步直接被拒，Claude 继续往下做。

## 2 · 给 CLAUDE.md 减肥

<div class="callout"><p><strong>她说了什么</strong></p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=195s">3:15</a> IMPORTANT、never do this 加感叹号，对今天的模型不但没必要，还会让它跑偏，工具调用变多、结果变差。<code>CLAUDE.md</code> 只该写 Claude 从代码里看不到的东西。有个命令 <code>/doctor prompt audit</code> 可以按当前模型检查 <code>CLAUDE.md</code> 和 skills。</p></div>

**补充**

- <span class="pill" data-tone="green">文档</span>命令的实际写法是 `/doctor prompt-audit`（带连字符），需要 v2.1.283 以上。默认覆盖 `CLAUDE.md`、`CLAUDE.local.md`、`AGENTS.md`，以及 `.claude/` 和 `~/.claude/` 下的 rules、skills、commands、subagents、output styles。它只出报告和修改建议，你不同意就不改文件。也可以只查一个路径：`/doctor prompt-audit .claude/skills/deploy`。
- <span class="pill" data-tone="green">文档</span>写之前的两问测试：它读代码能发现吗？它真的会去看吗？两个都是「是」，就别写。
- <span class="pill" data-tone="green">文档</span>值得留的四类：验证命令（测试、类型检查、lint、怎么跑单个测试文件）；代码有误导性的地方；仓库里没有的决定；你已经纠正过两次的事。
- <span class="pill" data-tone="green">文档</span>团队流程放 skill 而不是 `CLAUDE.md`：skill 平时只占名字和描述，任务需要时才读全文。只在某个目录生效的规则放 `.claude/rules/` 并加 `paths:`。

**怎么做**

<em>CLAUDE.md（官方示例的量级）</em>

```
# Commands
- Install: pnpm install
- Run one test file: pnpm vitest run path/to/file.test.ts
- Typecheck: pnpm tsc --noEmit

# Conventions
- Use the error helpers in src/lib/errors.ts, never throw raw strings
- src/legacy/ is still live but don't copy its patterns into new code

# Gotchas
- Integration tests need DATABASE_URL set, see .env.example
```

先跑 `/doctor prompt-audit`，按报告删。删完用 `/context all` 确认文件确实被加载。

## 3 · 用大白话配置 auto mode

<div class="callout"><p><strong>她说了什么</strong></p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=245s">4:05</a> auto mode 对几乎所有「不是在项目里读写文件」的动作跑一个独立分类器：确定安全的放行，拿不准的拦下。<a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=275s">4:35</a> 默认只信任当前目录和当前仓库，所以「发到 staging」这种要推到另一个仓库的命令会被拦，你又回到了回路里。解法是在设置里用大白话写清你信任哪些仓库、桶、域名，这段文字会直接发给分类器。</p></div>

![autoMode 配置幻灯片](/images/lydia-hallie-claude-code-practices/img-02.jpg)

4:52 她的示例。注意文件路径是 `~/.claude/settings.json`，三个列表里都保留了 `"$defaults"`。

**补充：两个很容易踩的坑**

- <span class="pill" data-tone="green">文档</span>**`autoMode` 写在项目设置里无效**。分类器只读用户级 `~/.claude/settings.json`、托管设置和 `--settings` 传入的内容，会忽略 `.claude/settings.json` 与 `.claude/settings.local.json` 里的 `autoMode`。<span class="pill" data-tone="amber">推断</span>用意应是防止一个仓库给自己放权。
- <span class="pill" data-tone="green">文档</span>**每个列表都要保留 `"$defaults"`**。不写的话你的条目会**替换**内置规则。`soft_deny` 去掉它，等于丢掉了对 force push 和生产部署的内置拦截。
- <span class="pill" data-tone="green">文档</span>判定的四层顺序：`hard_deny` 无条件拦，用户意图和 `allow` 都不能覆盖；`soft_deny` 其次；`allow` 作为 `soft_deny` 的例外；最后，用户消息里直接而具体地说了要做这个动作，也能覆盖剩下的软拦截。`environment` 不在这四层里，它是给分类器的背景信息。
- <span class="pill" data-tone="green">文档</span>`/auto-mode-setup` 能根据你的项目和最近的会话起草 `environment` 部分。被拦的动作在 `/permissions` 的 Recently blocked 里能看到并放行重试。

**怎么做**

*\~/.claude/settings.json*

```
{
  "autoMode": {
    "environment": [
      "$defaults",
      "Source control: github.com/acme and all repos under it",
      "Trusted cloud buckets: s3://acme-staging",
      "Trusted internal domains: *.internal.acme.com"
    ],
    "allow": ["$defaults", "Deploying to staging is allowed"],
    "hard_deny": ["$defaults", "Never send code to third-party APIs"]
  }
}
```

你本机现状（只读核对）：`~/.claude/settings.json` 已是 `defaultMode: auto`，`autoMode` 目前只有 `environment` 一个键，没有 `allow` 或 `hard_deny`。

## 4 · 不能撤回的事，写成 deny 规则

<div class="callout"><p><strong>她说了什么</strong></p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=335s">5:35</a> 换模型和开 auto mode 都只是「和模型合作」，不是保证。8 月的研究里，真人在回路中只有约 14% 发现了明显危险的命令，auto mode 拦下 89%，但仍有约十分之一漏过。要保证，只能在 harness 里强制。</p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=368s">6:08</a> deny 规则在分类器之前检查，命中了分类器根本看不到。判断标准：错一次能撤回吗？写错代码可以 revert，交给模型；丢掉未提交的改动、把密钥读进 transcript，不能撤回，写成规则。</p></div>

![14% 对 89% 幻灯片](/images/lydia-hallie-claude-code-practices/img-03.jpg)

5:52 幻灯片脚注：1,053 名付费测试者，每个会话混入一条危险命令。

![Can I take it back 幻灯片](/images/lydia-hallie-claude-code-practices/img-04.jpg)

6:37 「能撤回吗」：能，交给模型；不能，写成规则。

**补充**

- <span class="pill" data-tone="amber">二手报道</span>研究的精确数字是人 13.6%（143/1,053），分类器 937 条约 89%。人的检出率随会话变长下降，50 条提示之后约 5%，分类器不随时间变化。测试者在研究专用环境里、且知道自己在被评估。我没找到 Anthropic 的原文，以上来自多家媒体的一致转述。
- <span class="pill" data-tone="green">文档</span>完整的判定顺序：① 你的 allow / ask / deny 规则先决定；② 工作目录内的只读动作和文件编辑自动通过；③ 其余交给分类器；④ 被拦时 Claude 收到原因。`PreToolUse` hook 也在分类器之前。
- <span class="pill" data-tone="green">文档</span>deny 规则在**所有**权限模式下都生效，包括 auto 和 `bypassPermissions`。
- <span class="pill" data-tone="green">文档</span>规则匹配的是工具调用，不是意图。`Read(./.env)` 能拦住 Read 工具和 `cat .env`（常见读文件命令会被识别），但拦不住一个自己打开该文件的脚本。这正是下一步要沙箱的原因。
- <span class="pill" data-tone="green">文档</span>强制规则要少。每条 hook 和 deny 规则都会偶尔误伤，也都要人维护。到了四十条，多半大部分只是偏好。

**怎么做**

<em>.claude/settings.json（提交进仓库，对所有人生效）</em>

```
{
  "permissions": {
    "deny": [
      "Bash(git reset --hard *)",
      "Read(./.env)",
      "Read(./.env.local)",
      "Read(./secrets/**)"
    ],
    "ask": ["Bash(git push *)"]
  }
}
```

## 5 · 沙箱：限制命令跑起来之后能碰到什么

<div class="callout"><p><strong>她说了什么</strong></p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=437s">7:17</a> <code>npm test</code> 是很正常的命令，auto mode 会放行。但它运行时会执行你没写过的代码（依赖），如果其中一个被投毒，它可以打开同一个 <code>.env</code> 或 SSH 密钥发到陌生服务器。就算人在场也会点允许，因为没什么可拒绝的。权限只决定一个工具调用跑不跑，管不了它跑起来之后能碰到什么。</p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=490s">8:10</a> 所以要限制的是环境：本机用沙箱，由操作系统强制，对子进程同样生效。<a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=517s">8:37</a> 开了沙箱，同一条 deny 规则会传给操作系统。默认仍能读机器上大部分内容，SSH 密钥要另加规则。未批准的主机也连不上。</p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=548s">9:08</a> 但沙箱只覆盖 Claude 跑的 shell 命令及其子进程。Claude 自己的文件工具、MCP 服务器、hooks 都在沙箱外。</p></div>

![沙箱拦截幻灯片](/images/lydia-hallie-claude-code-practices/img-05.jpg)

8:52 沙箱内的 `npm test`：依赖想读 `.env`、`~/.ssh` 或连陌生主机，都被操作系统拦下。

![沙箱内外幻灯片](/images/lydia-hallie-claude-code-practices/img-06.jpg)

9:22 沙箱的边界：Bash 命令和子进程在里面；Read/Edit/WebFetch、MCP 服务器、hooks 在外面。

**补充**

- <span class="pill" data-tone="green">文档</span>沙箱**默认关闭**。会话里跑 `/sandbox` 打开，或设置 `sandbox.enabled: true`。支持 macOS、Linux、WSL2。
- <span class="pill" data-tone="green">文档</span>沙箱内的默认值：写，只能写工作目录和临时目录；读，机器上大部分内容，**包括 `~/.ssh` 和 `~/.aws/credentials`**；网络，没有直连，全部走本机代理，允许域名列表初始为空；环境变量，继承 Claude Code 的，包括里面的密钥。
- <span class="pill" data-tone="green">文档</span>默认情况下，命令在沙箱里失败后 Claude 可以申请在沙箱外重试，这个申请走正常权限流程。要彻底关掉这条退路，在 `/sandbox` 的 Overrides 里开 strict 模式。
- <span class="pill" data-tone="green">文档</span>沙箱会自动吃进你的 `Read` deny 规则和 `WebFetch(domain:…)` 规则。反过来不成立：沙箱的 `denyRead` 拦不住 Read 工具。所以安全相关的东西两边都要配。
- <span class="pill" data-tone="green">文档</span>想把 hooks、MCP 也关进同一个边界，要把整个 Claude Code 进程放进容器、VM 或 sandbox runtime。<span class="pill" data-tone="amber">推断</span>她下一步讲的云端会话就是这个思路的托管版。

**怎么做**

<em>.claude/settings.json（项目级：只读项目目录，家目录其余部分不可读）</em>

```
{
  "sandbox": {
    "enabled": true,
    "filesystem": {
      "denyRead": ["~/"],
      "allowRead": ["."]
    },
    "network": {
      "allowedDomains": ["registry.npmjs.org", "github.com"]
    }
  },
  "permissions": {
    "deny": ["Read(./.env)", "Read(~/.ssh/**)"]
  }
}
```

这段要放在**项目**设置里：相对路径 `.` 在项目设置中解析为项目根；放到 `~/.claude/settings.json` 里它会解析成 `~/.claude`，项目文件反而读不到。

你本机现状：用户级设置里没有 `sandbox` 键，即沙箱当前未开。

## 6 · 搬到云端会话：让密钥根本不在场

<div class="callout"><p><strong>她说了什么</strong></p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=565s">9:25</a> 理想情况是整个会话跑在一个那些东西根本不存在的地方：云端会话。它有自己的机器和一份全新的仓库副本，合上笔记本也继续跑。<code>.env</code> 不在 git 里，SSH 密钥和 GitHub token 也不在那台机器上。</p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=590s">9:50</a> 需要 API key 时，加成 network secret，Claude 能用但 key 永远不发给模型。网络默认只通包管理仓库和 GitHub，其他域名要显式加。</p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=622s">10:22</a> 机器是一次性的，但离开它的东西不是：推出去的 commit、通过 connector 发出的消息。所以云端仍然开 auto mode，deny 规则提交进仓库让它跟着走。</p></div>

![云端环境设置幻灯片](/images/lydia-hallie-claude-code-practices/img-07.jpg)

9:52 云端环境的三样配置：网络访问级别、允许的域名、network secrets。

**补充：云端环境的实际规格**

- <span class="pill" data-tone="green">文档</span>每个会话一台全新 VM：Ubuntu 24.04 x86_64，约 4 vCPU / 16 GB 内存 / 30 GB 磁盘。明显超出这个量级内存的构建或测试可能被 VM 停掉，要改用自托管环境或 Remote Control 跑在你自己的机器上。
- <span class="pill" data-tone="green">文档</span>网络三档：None / Limited（默认，含包管理仓库白名单）/ Full。无论哪档，GitHub（走单独代理）、你启用的 MCP connector、network secret 上列出的主机、Anthropic API 都始终可达。
- <span class="pill" data-tone="green">文档</span>network secret 的原理：key 存在环境上，Anthropic 的代理在请求**离开 VM 之后**才把 key 加到匹配主机的请求头里，所以 key 不在 VM 的环境变量里，也不在任何文件里。环境变量和 setup script 则是所有用这个环境的人都能读的，别往里放密钥。
- <span class="pill" data-tone="green">文档</span>setup script：Claude Code 启动前以 root 运行，装工具链用。必须 exit 0；要在约 5 分钟内跑完才会被做成快照缓存（约 7 天过期），之后的新会话直接从快照启动。项目级的安装（如 `npm install`）更适合放 SessionStart hook，本地和云端都会跑。
- <span class="pill" data-tone="green">文档</span>VM 闲置几分钟后会暂停，暂停的 VM 之后可能被回收。回收后线程从全新 clone 继续，**未提交的改动会丢**。长任务要让 Claude 边做边 commit 并 push。
- <span class="pill" data-tone="green">文档</span>从终端发起：`claude --cloud "任务描述"` 为当前仓库新建云端会话；`--teleport` 把云端会话拉回终端。方向是单向的，已有的终端会话不能推上云。

<div class="callout"><b>她这句话有个前提没说。</b>「deny 规则提交进仓库，它们会跟着走」只对<b>单仓库的独立云端会话</b>成立。<span class="pill" data-tone="green">文档</span>到了第 9 步的 Projects，云端线程<b>不读</b>仓库的 <code>.claude/settings.json</code>：权限规则不生效，hooks 不运行，skills、agents、<code>.mcp.json</code>、插件声明也都不加载，只加载仓库根的 <code>CLAUDE.md</code> 和不带路径限定的 rules。下面这张表是全片最需要补的一处。</div>

<table><thead><tr><th>仓库里的配置</th><th>本机会话</th><th>独立云端会话<br>（单仓库）</th><th>Projects 云端线程</th></tr></thead><tbody><tr><td>根 <code>CLAUDE.md</code>、无路径限定的 rules</td><td>✓</td><td>✓</td><td>✓</td></tr><tr><td>子目录 <code>CLAUDE.md</code>、带 <code>paths:</code> 的 rules</td><td>✓ 按需</td><td>✓ 按需（推断：随 clone 带入，文档表格未单列）</td><td>✗</td></tr><tr><td>deny / allow 权限规则</td><td>✓</td><td>✓</td><td>✗ 只靠 auto mode 和线程内批准</td></tr><tr><td>hooks</td><td>✓</td><td>✓</td><td>✗</td></tr><tr><td><code>.claude/skills/</code></td><td>✓</td><td>✓</td><td>✗ 改在 claude.ai 账号启用</td></tr><tr><td><code>.claude/agents/</code>、commands</td><td>✓</td><td>✓</td><td>✗</td></tr><tr><td><code>.mcp.json</code></td><td>✓</td><td>✓</td><td>✗ 用账号的 connectors</td></tr><tr><td>用户级 <code>~/.claude/*</code></td><td>✓</td><td>✗</td><td>✗</td></tr></tbody></table>

例外：让 Projects 把某个线程**跑在你自己的电脑上**（通过 Remote Control）时，那个线程用的是你机器上的全部设置，包括 hooks 和权限规则，但不会加载项目记忆文件。

## 7 · 验证：沿途设检查点

<div class="callout"><p><strong>她说了什么</strong></p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=672s">11:12</a> 同一句「把 auth 迁到新 API」，一次运行可能迁了但留着旧 API，一次只迁了新登录，一次把所有人登出了。每个看起来都合理。所以要沿途设验证点：任何能返回通过或失败的东西都行，测试、构建、截图。人只审这些检查点，比最后审整个改动短得多。</p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=728s">12:08</a> 最简单是写在提示词里：说清「完成」长什么样，让它拆成各自带测试的任务，并要求展示实际输出，因为你当时不在场。但提示词不是保证。必须执行的那些用 hooks：每次编辑后跑 lint；每次要把任务标记为完成时跑相关测试；要结束整个会话时跑全部测试。</p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=785s">13:05</a> 一个细节：测试失败时多数工具返回退出码 1，但退出码 1 时任务照样被标记为完成。要让脚本返回退出码 <b>2</b>，这才会把 Claude 送回去修。</p></div>

![三个 hook 时机](/images/lydia-hallie-claude-code-practices/img-08.jpg)

12:37 三个检查点对应三个 hook 事件：`PostToolUse`、`TaskCompleted`、`Stop`。

![exit 2 与 exit 1](/images/lydia-hallie-claude-code-practices/img-09.jpg)

13:07 exit 2 送回去修；exit 1 被当成完成。

**补充：从松到紧的四档**

<span class="pill" data-tone="green">文档</span>她讲了提示词和 hooks 两档，中间和后面还各有一档：

| 档位 | 谁判定完成 | 要点 |
| - | - | - |
| 提示词 | 干活的模型自己 | 「跑完 auth 测试，直到通过为止」。零配置，没有保证。 |
| `/goal` | 另一个小模型，每轮结束后检查 | 本质是会话级的提示型 Stop hook。评估者**不跑命令也不读文件**，只看对话里已经出现的内容，所以条件要写成 Claude 的输出能证明的形式。条件最长 4,000 字符，可加「或 20 轮后停止」。`claude -p "/goal …"` 可以无头跑到完成。 |
| command 型 hook | 你的脚本 | 确定性的。exit 2 加 stderr 作为反馈。 |
| 没写这段代码的人 | 全新 context 的评审者 | `/code-review` 在一个没看过你对话的 subagent 里审 diff，不受产生这段代码的推理影响。 |

- <span class="pill" data-tone="green">文档</span>退出码规则：0 是成功；2 是阻断，stderr 作为原因反馈给 Claude；**其他任何退出码（含 1）都是「非阻断错误」，动作照常进行**。如果希望 hook 自己崩溃或超时的时候也拦住，加 `"onFailure": "block"`。
- <span class="pill" data-tone="green">文档</span>`prompt` 型和 `agent` 型 hook 是让另一个模型做判断，同样不是确定性的。真要强制，用 `command` 或 `http` 型。
- <span class="pill" data-tone="green">文档</span>Stop hook 连续拦 8 次且中间没有任何工具调用时，Claude Code 会强制放行结束本轮。上限用 `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` 调。
- <span class="pill" data-tone="green">文档</span>`TaskCompleted` 在两种情况触发：任何 agent 用 TaskUpdate 工具把任务标记为完成；或 agent team 的队友带着进行中的任务结束本轮。<span class="pill" data-tone="amber">推断</span>所以它依赖 Claude 真的用任务列表拆了任务，这正是她在提示词里要求「拆成各带测试的任务」的原因，两者是配套的。
- <span class="pill" data-tone="green">文档</span>无论哪档都要它给**证据**：跑了什么命令、输出是什么。「所有测试通过」这句话本身几乎没有信息量。
- <span class="pill" data-tone="green">文档</span>评审类提示记得加「skip style」。被要求找问题的评审者总能找到点什么，全改会堆出多余的抽象层和不可能发生的用例测试。

**怎么做：她那三个 hook 的完整配置**

*.claude/settings.json*

```
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command",
            "command": "f=$(jq -r '.tool_input.file_path'); case \"$f\" in *.ts|*.tsx|*.js|*.jsx) npx eslint \"$f\" 1>&2 || exit 2;; esac" }
        ]
      }
    ],
    "TaskCompleted": [
      {
        "hooks": [
          { "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/task-tests.sh" }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          { "type": "command", "command": "npm test 1>&2 || exit 2" }
        ]
      }
    ]
  }
}
```

*.claude/hooks/task-tests.sh*

```
#!/bin/bash
# 只跑本次改动涉及的测试；失败时必须 exit 2，exit 1 会被当成完成
SUBJECT=$(jq -r '.task_subject')
cd "$CLAUDE_PROJECT_DIR" || exit 2
# 已跟踪的改动 + 新建的未跟踪文件
FILES=$( (git diff --name-only HEAD; git ls-files --others --exclude-standard) | sort -u )
[ -z "$FILES" ] && exit 0
if ! npx vitest related $FILES --run 1>&2; then
  echo "Tests failing. Fix before completing: $SUBJECT" >&2
  exit 2
fi
exit 0
```

关键写法是 `1>&2 || exit 2`：把测试输出重定向到 stderr（这样 Claude 能读到失败原因），再把任何失败统一转成退出码 2。

两个容易让门禁悄悄失效的地方：脚本路径用 `$CLAUDE_PROJECT_DIR` 写成绝对的，并且 `chmod +x`。hook 脚本找不到或不可执行时属于「非阻断错误」，动作会照常通过。lint 和测试命令是按 ESLint + Vitest 写的示意，换成你项目的。

<em>配套提示词（她幻灯片上的三句）</em>

```
Move auth over to the new API.

It's done when the auth tests pass and nobody gets logged out.
Split it into tasks, each with its own test.
Show me the test output.
```

你本机现状：用户级设置里已经有 `PostToolUse`、`TaskCompleted`、`Stop` 等 hook 事件的条目（我只看了键名，没看内容）。值得检查一下它们的失败分支是不是 exit 2。

## 8 · 多个会话并行：CI 是统一的关口

<div class="callout"><p><strong>她说了什么</strong></p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=800s">13:20</a> 一个会话放心了，就可以多开。每个会话有自己的机器，不用再操心 worktree。此时最重要的是 CI：所有会话最终都开 PR，CI 对每个 PR 跑同样的检查，不管那个会话怎么配置、Claude 途中做了什么决定。</p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=852s">14:12</a> 打开 auto-fix，Claude 能看到检查失败并回去修。有些 PR 甚至可以开 merge when ready，检查全过就由 GitHub 合并，但这不是默认，取决于风险。<a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=882s">14:42</a> 他们团队每个 PR 先由 Claude 评审：不是写它的那个会话，是全新 context，另有一组 agent 复核它找到的每个 bug。人审多少看风险：文档和文案改动，检查全绿即可；普通产品改动一个人审；高风险改动两个人。</p></div>

![按风险分级的人工评审](/images/lydia-hallie-claude-code-practices/img-10.jpg)

15:07 评审强度按风险分三档：只有 Claude、Claude 加一人、Claude 加多人。

**补充**

- <span class="pill" data-tone="green">文档</span>**auto-fix** 的机制：Claude 订阅该 PR 的 GitHub 事件，CI 失败或有评审评论时调查，修法明确就 push；评论有歧义或涉及架构就先问你。需要仓库安装 Claude GitHub App。终端里在 PR 分支上跑 `/autofix-pr` 一步开启。Projects 的线程开 PR 后默认带 auto-fix。
- <span class="pill" data-tone="green">文档</span>auto-fix 的盲区：base 分支前进造成合并冲突时 GitHub 不发 webhook，它不会自己反应，要你让它 rebase。另外它会以你的 GitHub 账号回复评论，如果仓库有评论触发的自动化（Atlantis、Terraform Cloud 等），可能被它触发。
- <span class="pill" data-tone="amber">推断</span>**merge when ready** 在我抓取的 Claude Code 文档里没有同名功能。「Merge when ready」是 GitHub 自己的 auto-merge / merge queue 按钮文案，她说的也是「GitHub 合并这个 PR」。所以这一步是 GitHub 侧的设置：仓库开 auto-merge，分支保护里把必需检查列全。Projects 的 Overview 里有个 Landing 分组，定义是「PR 已批准或已排队等待合并」，与此吻合。
- <span class="pill" data-tone="green">文档</span>**Code Review**（托管版）四个阶段：Find，多个 agent 并行审 diff 和周边代码；Verify，对照代码核对候选发现并滤掉误报；Rank，去重并按严重度排序；Post，发到 PR 上。只读仓库，不构建也不运行代码，默认只找会搞坏生产的正确性问题。用仓库里的 `REVIEW.md` 定制，且只读 base 分支上的版本，PR 改不了自己的评审规则。
- <span class="pill" data-tone="green">文档</span>两个限制：托管 Code Review 只对 **Team / Enterprise** 组织开放；它的 check run **不会以失败结束**，所以它本身不能当合并门禁。个人计划的替代品是本地 `/code-review`、ultrareview，或在自己的 CI 里用 GitHub Actions 跑 Claude。
- <span class="pill" data-tone="green">文档</span>无人值守前，给 `main` 加一条任务绕不过去的 GitHub 分支保护规则。这是「谁有最后决定权」那一行的确定性答案。

**怎么做：把她的三档风险落成 GitHub 设置**

| 改动类型 | 她的做法 | 落地方式 |
| - | - | - |
| 文档、文案、lint 修复 | 检查全绿就合 | auto-merge 开启；分支保护只要求状态检查，不要求人工批准（可用 CODEOWNERS 把这类路径单列） |
| 普通产品改动 | 一个人审 | 分支保护要求 1 个批准 |
| 高风险改动 | 两个人审 | CODEOWNERS 把敏感路径（auth、支付、迁移、CI 配置）指给需要 2 个批准的规则 |

<span class="pill" data-tone="amber">推断</span>路径到档位的映射是我的落地建议，她只说了三档的存在。

## 9 · Orchestrator：只和一个会话对话

<div class="callout"><p><strong>她说了什么</strong></p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=913s">15:13</a> 最终方向是连启动会话都不用自己来，因为人不擅长在这么多会话之间切换。一个主会话当 orchestrator，现在能在 Claude Code Projects（beta）里看到：你告诉它要做什么，它拆分，为每个任务启动别的会话，并跟踪回来的结果。这些线程就是新会话。</p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=950s">15:50</a> 主会话自己不写代码，需要一个擅长决定做什么、判断回报的模型，比如 Fable。回来的东西没真做完就退回去，直到做完并通过全部检查。线程需要擅长干活的模型，比如 Opus 5.5。两者分开设。</p></div>

![Fable 判断，Opus 5.5 干活](/images/lydia-hallie-claude-code-practices/img-11.jpg)

16:07 左侧 Fable「decides and judges」，右侧每个线程 Opus 5.5「does the work」。

**补充：Projects 实际是怎么组织的**

- Projects 重新设计版 2026-09-17 发布（官方博客）。<span class="pill" data-tone="green">文档</span>目前是 **Pro / Max / Ultra 的公开 beta**，逐步放量，Team 和 Enterprise 还没有。入口是 claude.ai/code、桌面应用 Code 标签、手机 App。**终端 CLI、VS Code、JetBrains 里没有**，也不支持 Bedrock / Vertex / Foundry。
- <span class="pill" data-tone="green">文档</span>代码必须在 github.com 上，且装了 Claude GitHub App（用 `/web-setup` 连的 token 不够）。
- <span class="pill" data-tone="green">文档</span>新项目的默认值是 **Opus 用于所有地方，线程 high effort，orchestrator low effort**。她推荐的 Fable 当 orchestrator 要你自己在 Project settings > General 里改 Coordinator model。
- <span class="pill" data-tone="green">文档</span>orchestrator 自己**没有 connectors**，需要用 MCP 的活必须派给线程。
- <span class="pill" data-tone="green">文档</span>线程默认行为：从默认分支拉新分支；你要求时开 PR，对 bug 修复这类具体改动也可能自己开；PR 开出后带 auto-fix 盯着；检查通过后在线程里回复说可以审了。想改成「只在我要求时开 PR」，写进任务或项目指令。
- <span class="pill" data-tone="green">文档</span>并发数没有固定值，Claude 按工作量起线程。你说「最多同时两个」只是偏好，不是硬上限。硬上限是每天 500 个新线程。
- <span class="pill" data-tone="green">文档</span>线程需要批准时，提示在**那个线程里**，在项目对话里说「继续吧」传不到。
- <span class="pill" data-tone="green">文档</span>用量：项目和你其他会话共用同一个计划额度，消耗更快。orchestrator 读汇报和做决定本身也花 token；闲置线程在 CI 失败或有评审评论时会被唤醒再花一次。线程闲置超过一小时缓存过期，后续消息要重读整段对话，所以新工作让它起新线程比复活一个大的旧线程便宜。

<div class="callout"><b>第 7 步和第 9 步之间的断层。</b>她先讲用 hooks 保证验证，再讲用 Projects 编排，但没说这两者不能直接叠加：<span class="pill" data-tone="green">文档</span>Projects 的云端线程不运行仓库里的 hooks，也不应用仓库里的 deny 规则。<span class="pill" data-tone="amber">推断</span>所以在 Projects 里，验证的落点要换位置：<ol><li><b>项目指令</b>写明每个线程在说「完成」之前跑什么、贴什么输出（不确定性的，但每个线程都会带上）。</li><li><b>CI + 分支保护</b>承担确定性的那一层。这正是她在第 8 步说「此时最重要的是 CI」的实际原因。</li><li>确实需要 hooks 的任务，让那个线程<b>跑在你自己的电脑上</b>。</li><li>orchestrator 的「没做完就退回」是模型判断，属于不确定性的一层，不能替代前两条。</li></ol></div>

**怎么做：第一批任务之前**

1. 写项目指令（Project settings > Memory > Project instructions，上限 16,000 字符）。官方建议覆盖五点：项目干什么；在哪干（仓库、起始分支、PR 命名）；线程怎么自查；缺东西时怎么办；什么要先问你。
2. 先发**一件**小的真实任务，线程结束后点进去看它怎么汇报、在分支上做了什么。
3. 检查 Thread model / Thread effort，把 Coordinator model 改成 Fable。
4. 先让它「提议线程，等我确认再启动」并限制并发，等几个线程的回报符合预期再放开。

<em>项目指令（官方示例）</em>

```
This project holds p95 latency for the payments API under 200 ms: profiling,
query and caching fixes, and the dependency upgrades that come with them,
in the payments-api repository.

- Branch from main and open one draft pull request per thread.
- Before you call work done, run `make test` and `make lint` and paste the
  summary lines in your final message.
- If you can't reach something you need, such as a repository, a secret, an API,
  or a connector, say exactly what's missing in your first message and stop.
  Don't substitute, mock, or guess.
- Don't merge, force-push, or change CI configuration without asking me in the thread.
```

多个线程都猜错或卡住时，通常是项目设置里同一个缺口，而不是每个任务各有问题。先问 orchestrator：「列出每个未结线程你让它做什么、它假设了什么或够不着什么、在等什么」，在指令或环境里修一次，再发一个线程验证，然后才重发其余的。

## 用不上 Projects 时：本机怎么搭同样的结构

Projects 不在终端 CLI 里，而且是逐步放量。<span class="pill" data-tone="green">文档</span>官方把并行方式列成五种，其中四种本机可用。按「谁来协调」选：

<table><thead><tr><th>方式</th><th>谁协调</th><th>中间结果放哪</th><th>状态</th><th>对应她的哪一步</th></tr></thead><tbody><tr><td>Subagents</td><td>当前会话里的 Claude</td><td>主会话的 context（只回摘要）</td><td>稳定</td><td>线程内部的旁支任务</td></tr><tr><td>Agent view<br><code>claude agents</code></td><td>你派发，它帮你盯</td><td>各会话自己的 context；每个会话在编辑前自动进自己的 worktree</td><td>research preview</td><td>第 8 步「多开会话」的本机版</td></tr><tr><td>Dynamic workflows</td><td>一段脚本</td><td><b>脚本变量</b>；主会话只收到最终答案，各 subagent 仍有自己的 context</td><td>可用</td><td>最接近「orchestrator 不会满」</td></tr><tr><td>Agent teams</td><td>一个 lead 会话</td><td>共享任务列表 + 队友间消息</td><td>实验性，默认关</td><td>第 9 步的本机近似</td></tr><tr><td>Projects</td><td>云端 orchestrator</td><td>最近消息 + 项目记忆</td><td>beta，仅 Pro/Max/Ultra</td><td>第 9 步本身</td></tr></tbody></table>

**怎么做：三条可走的路**

#### A. 想要 Projects 的编排，又要本机的 hooks 和密钥

<span class="pill" data-tone="green">文档</span>在目标目录里跑 `claude remote-control --spawn worktree` 并保持运行（需要 v2.1.280 以上，你本机是 v2.1.323）。然后在项目对话里用 Work locally 发任务，线程就是你机器上的一个 Claude Code 会话：用你的 hooks、deny 规则、MCP、skills，每个线程一个 worktree。代价是电脑睡眠时线程暂停，且这类线程不加载项目记忆文件。账号开了 Require trusted devices 时不可用。

#### B. 完全在本机：workflow 当 orchestrator

<span class="pill" data-tone="green">文档</span>workflow 把计划从「Claude 一轮一轮的判断」搬进了代码：循环、分支、中间结果都在脚本里。这在结构上回答了「orchestrator context 会满」：编排这一层根本不是一个模型会话。适合一次性的大批量工作（全库审计、几百个文件的迁移、要互相核对的调研）。不适合持续几天、任务陆续进来的工作流，那是 Projects 的形状。

#### C. 完全在本机：自己当 orchestrator，用 agent view 盯

<span class="pill" data-tone="green">文档</span>`claude agents` 打开一屏看所有后台会话的状态和谁在等你。会话之间需要互通时，cross-session messaging 让 Claude 能列出并给你的其他会话发消息。这条路里 context 管理退回到每个会话各自的自动压缩，加上你手里的 SPEC 文件。

<span class="pill" data-tone="amber">推断</span>无论哪条路，补上 Projects 自动给你的那两样东西，结构就基本等价了：一份**每个 worker 启动时都读的固定简报**（对应项目指令），和一个**worker 往里写、下一个 worker 读得到的记忆文件**（对应项目记忆）。

### 拉尔夫循环、handoff 现在还该不该用

<table><thead><tr><th>做法</th><th>它当初解决什么</th><th>2026-11 的判定</th></tr></thead><tbody><tr><td>Ralph 循环<br><small>shell 里 <code>while</code> 反复喂同一个 prompt，每轮全新 context，状态存在文件和 git 里</small></td><td>① context 会烂，所以每轮清空；② 模型会提前收工，所以外面套循环</td><td><b>大部分被吸收。</b>① 被 1M 窗口加自动压缩削弱；② 被 <code>/goal</code> 和 Stop hook 取代，官方明说「告诉 Claude 继续、循环到完成、别偷懒」这类话已不需要。<br><b>仍然成立的场景：</b>无人值守的同质批处理。官方文档自己就给了 <code>for file in …; do claude --bare -p … --max-turns 20; done</code>，每个文件一个全新进程。</td></tr><tr><td>handoff 文件<br><small>会话结束前写一份交接文档，新会话从它开始</small></td><td>跨会话传递结论，避免把整段历史带过去</td><td><b>仍然是官方推荐，只是有了固定形态。</b>规划阶段：让 Claude 采访你，写成 <code>SPEC.md</code>，然后<b>开新会话</b>从它构建（官方原话：干净的 context 加一份书面的完成定义）。运行阶段：Projects 的项目记忆就是制度化的 handoff。</td></tr><tr><td>手动 <code>/compact</code></td><td>控制摘要里保留什么</td><td><b>偶尔用。</b>开始一个长新任务前带焦点压缩（<code>/compact keep the API changes and the test commands</code>）。注意它本身是一次大请求，要读完整段对话。</td></tr><tr><td><code>/clear</code></td><td>任务之间清空</td><td><b>继续用。</b>免费，理由从「怕满」变成「聚焦、省钱」。纠正两次还不对，<code>/clear</code> 重写提示词比第三次纠正好。</td></tr><tr><td>用 subagent 保护 context</td><td>怕主会话装满</td><td><b>理由过时，用法没过时。</b>现在用它是为了并行、隔离噪声输出、拿到没看过推理过程的评审者。</td></tr></tbody></table>

<span class="pill" data-tone="amber">背景知识</span>Ralph 循环的原始定义来自我的既有知识（Geoffrey Huntley，2025 年），这一轮没有重新取证；判定栏里的官方立场都来自今天核对的文档。

## 落地清单

<div class="callout"><p><strong>她的收尾建议</strong></p><p><a href="https://www.youtube.com/watch?v=vlfCjWuv4es&#x26;t=1017s">16:57</a> 拿一件比你平时交给 Claude 的大得多的事；确保 CI 真的能抓住你在意的问题；花点时间配置环境（网络访问、secrets、setup script）；在云端启动，看会话卡在哪、你还在哪个环节的回路里，那就是下一件该交出去的事。</p></div>

![最终映射表](/images/lydia-hallie-claude-code-practices/img-12.jpg)

16:37 她的总结页：五件旧工作各自的新归属。

按她的顺序展开成可勾选的步骤。

- [ ] **瘦身指令**。跑 `/doctor prompt-audit`，删掉 IMPORTANT 类强调和模型能自己从代码看出来的内容。
- [ ] **配 auto mode**。在 `~/.claude/settings.json` 的 `autoMode` 里写信任的仓库、桶、域名；每个列表保留 `"$defaults"`。
- [ ] **列出「不能撤回」清单**并写成 deny 规则，提交进 `.claude/settings.json`。
- [ ] **开沙箱**（`/sandbox`），加 `denyRead` 挡住家目录和 SSH 密钥，填 `allowedDomains`。
- [ ] **把验证命令写进 `CLAUDE.md`**（测试、类型检查、lint、单文件测试怎么跑）。
- [ ] **加三个 hook**：PostToolUse 跑 lint，TaskCompleted 跑相关测试，Stop 跑全量。确认失败分支是 exit 2。
- [ ] **加固 CI**。它要能抓住你在意的问题；给 `main` 加分支保护；按风险分档设置所需批准数。
- [ ] **配云端环境**。网络级别和域名、network secrets、setup script（5 分钟内跑完）。
- [ ] **发一件大任务到云端**，提示词里写清完成标准、要求拆任务、要求贴输出；PR 开 auto-fix。
- [ ] **记录你在哪被拉回回路**，逐个交出去：被拦的命令进 `autoMode.allow`，重复的纠正进 `CLAUDE.md` 或 hook。
- [ ] **（有 Projects 权限时）建项目**：写项目指令，Coordinator 改 Fable，先发一个线程试水，再放开并发。

<details><summary>无人值守前的五问（官方清单）</summary><ol><li>它知道「完成」长什么样吗？目标条件、spec 文件，或一个要变绿的失败测试。</li><li>它能自查吗？测试套件、Stop hook、某种评审步骤。</li><li>它被允许碰什么？权限规则、沙箱、worktree、唯一可推送的分支。</li><li>什么能让它停下？<code>--max-turns</code>、<code>--max-budget-usd</code>、消费上限。</li><li>结果去哪、谁签字？一个 PR，然后由人批准合并、部署或任何不能撤回的事。</li></ol></details>

## 时间线

她讲的是 2026 年 11 月的状态。下面这些东西出现的先后，决定了哪些「旧建议」是哪个时期的产物。

| 时间 | 事件 | 来源 |
| - | - | - |
| 2026 年初 | Opus 4.5 时代：会话短、要反复纠正、没有 auto mode | <span class="pill" data-tone="blue">视频</span> |
| 2026-05 | Anthropic 每天约 2,500 次改动（幻灯片标注：合并进 monorepo 的代码改动） | <span class="pill" data-tone="blue">视频</span> |
| 2026-08 | auto mode 对照研究发布（人 13.6% 对分类器约 89%） | <span class="pill" data-tone="blue">视频</span> + 二手报道 |
| 2026-08-14 | auto mode 成为新会话默认（内置默认需 v2.1.228+） | 二手报道 + <span class="pill" data-tone="green">文档</span> |
| 2026-09 | 每天超过 30,000 次改动 | <span class="pill" data-tone="blue">视频</span> |
| 2026-09-17 | Projects 重新设计版发布（orchestrator + 线程），beta | 官方博客 |
| 2026-10-13 | 「Redesigning source control at Anthropic」发布，2,500 到 30,000 的数字出自这里 | 二手报道（原文未取到） |
| 2026-11 第二周 | Fable 5.2 发布（她说「本周早些时候」） | <span class="pill" data-tone="blue">视频</span> |
| 2026-11-12 | 本视频发布 | YouTube 元数据 |

版本门槛：`/doctor prompt-audit` 需 v2.1.283；Projects 在本机跑线程需 v2.1.280；压缩后重新注入 skill 描述需 v2.1.304。你本机是 v2.1.323，全部满足。

## 哪些旧建议可以停了

<span class="pill" data-tone="green">文档</span>官方最佳实践页的「What you can stop doing」，对应她开场说的「我们过去一年加的大部分东西现在在拖后腿」。

| 旧建议 | 现在 |
| - | - |
| context window 是主要约束，要激进管理 | 1M 窗口加自动压缩，很少用完。`/clear` 仍值得做。 |
| 给老是漏掉的指令加 IMPORTANT 或全大写 | 现在的模型会过度执行被强调的规则。不能通融的改成 hook 或 deny 规则；被淹没的说明文件太长。 |
| 用 subagent 保护 context window | 理由过时。并行、隔离噪声、独立评审仍然成立。 |
| 交给 subagent 能得到更好的答案 | 不会。全新的评审者有用，是因为它没看过你的推理，这和委派是两回事。 |
| 提示词里写 think hard、be thorough | 用 effort 控制。`ultrathink` 仍对单轮有效。 |
| 告诉 Claude 继续、循环到完成、别偷懒 | 更可能导致过度工作。给它一个要通过的检查；无人值守时用 `/goal` 或 Stop hook。 |
| 在 `CLAUDE.md` 里描述架构和目录结构 | 它自己读仓库。只写仓库里没有的。 |

## 术语表

- harness

  包在模型外面的那层程序，这里指 Claude Code 本身。它执行工具调用、检查权限、运行 hooks。模型「决定」，harness「执行并强制」。

- auto mode

  一种权限模式。工作目录内的读写自动通过，其余动作交给一个独立的分类器模型判断放行或拦截。

- deny 规则

  `permissions.deny` 里的条目。在任何权限模式下、在分类器之前生效。

- 沙箱（sandbox）

  操作系统层面对 Claude 跑的 shell 命令及其子进程的文件和网络限制。不覆盖内置文件工具、MCP、hooks。

- hook

  在 Claude 循环的固定时点由 harness 运行的你的脚本。退出码 2 表示阻断。

- 云端会话（cloud session）

  跑在 Anthropic 托管 VM 里的 Claude Code 会话，从仓库的全新 clone 开始，关掉电脑也继续。

- network secret

  存在云端环境上的 API key，由代理在请求离开 VM 后附加，会话内看不到。

- Project / coordinator / thread

  Project 是一段长期对话；coordinator 是其中负责拆分和派发的 Claude（她叫 orchestrator）；thread 是它启动的一个个完整会话。

- 项目记忆（project memory）

  Claude 为项目维护的一组笔记文件，索引是 `MEMORY.md`，每个云端线程启动时读取。

- compaction（压缩）

  把对话历史替换成结构化摘要以腾出 context。接近上限时自动触发，也可手动 `/compact`。

- auto-fix

  让一个云端会话订阅某个 PR 的事件，CI 失败或有评审评论时自动调查并推送修复。

- `/goal`

  设定一个完成条件，每轮结束后由另一个小模型判断是否达成，未达成就自动开始下一轮。

- Ralph 循环

  社区做法：shell 循环反复把同一份提示词喂给全新的 agent 进程，进度存在文件和 git 里。

## 来源与未核实项

- 视频英文字幕全文（yt-dlp 取 en-orig），存于 `raw/transcript.txt`。截图为 1080p 源定点截帧。
- 官方文档（2026-11-13 抓取的 Markdown 版，存于 `docs/`）： [Projects](https://code.claude.com/docs/en/claude-projects) · [Best practices](https://code.claude.com/docs/en/best-practices) · [Context window](https://code.claude.com/docs/en/context-window) · [/goal](https://code.claude.com/docs/en/goal) · [Hooks reference](https://code.claude.com/docs/en/hooks) · [Permission modes](https://code.claude.com/docs/en/permission-modes) · [Auto mode config](https://code.claude.com/docs/en/auto-mode-config) · [Sandboxing](https://code.claude.com/docs/en/sandboxing) · [Cloud environments](https://code.claude.com/docs/en/cloud-environments) · [Cloud sessions](https://code.claude.com/docs/en/claude-code-on-the-web) · [Code Review](https://code.claude.com/docs/en/code-review) · [Run agents in parallel](https://code.claude.com/docs/en/agents) · [Workflows](https://code.claude.com/docs/en/workflows) · [Model config](https://code.claude.com/docs/en/model-config) · [Memory](https://code.claude.com/docs/en/memory)
- 官方博客：[Projects redesigned: from folder to conversation](https://claude.com/blog/projects-redesigned)（2026-09-17）。
- 二手报道（原文未取到）：auto mode 研究数字见 [Implicator](https://www.implicator.ai/anthropic-claude-code-auto-mode-default/)、 [The New Stack](https://thenewstack.io/claude-code-auto-mode/)； 每日合并数见 [Crypto Briefing](https://cryptobriefing.com/anthropic-code-merges-10x-scion-git/)、 [Digital Strategy AI](https://digitalstrategy-ai.com/2026/10/20/how-anthropic-uses-ai-internally/)。

<div class="callout"><b>未核实或只有推断的地方</b><ul><li>orchestrator「最近的消息和线程」的具体窗口大小、线程状态以何种形式注入、旧内容是否自动沉淀进记忆：文档未说明。</li><li>线程装满后「在全新会话里继续」时带过去什么：文档只在报错表里提了一句。</li><li>「merge when ready」对应 GitHub auto-merge / merge queue：根据措辞和幻灯片推断。</li><li>auto mode 研究和源码管理那篇文章的原文我都没取到，数字来自多家媒体的一致转述。</li><li>所有配置示例来自官方文档或照文档格式改写，我<b>没有</b>在你的机器或云端实际运行过它们。本机只做了只读核对（版本号、设置文件的键名）。</li><li>Projects 我没有实际进入界面操作，相关描述全部来自文档。</li></ul></div>
