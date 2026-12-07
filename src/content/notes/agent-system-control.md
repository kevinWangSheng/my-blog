---
title: "用可拒绝的闸守住整套系统"
summary: "用 agent 写代码之后，人靠两层控制掌握系统：人写下、尽量让机器拒绝的不变量，以及人签字的不可逆或高判断动作。"
publishedAt: "2026-11-05T12:00:00-08:00"
category: "长文"
tags: ["agents","coding-agents","governance"]
---
实现被下放之后，「了解」和「控得住」不再绑定。这篇对照实验室文档、开发者一手文本、2025–2026 的 X 讨论和已公开的实验，讲清两层控制、四扇合并门、谈不了价的闸，以及七条具体做法。

用 agent 写代码之后，人不再靠亲手实现的心流来掌握系统。对得上实验室文档和已打开实验的控制是两层：人写下并尽量让机器拒绝的不变量，以及人签字的不可逆或高判断动作。实现被下放。了解和控得住并不绑定。

<div class="tags"><span>实验室文档、开发者一手文本、2025–2026 的 X、已打开的实验</span></div>

## 01 · 人留下两样东西

<div class="cards"><article class="card"><div>人签字</div><h4>不可逆，或要靠判断的动作</h4><p>合并到受保护分支、发布、碰生产数据、信任边界、法律和品味。低风险可以自动，但批准要留痕，并按风险抽样。低吞吐、修正不便宜的团队，把阻塞门拆掉，OpenAI 那篇内部实验写成是不负责任的。</p></article><article class="card"><div>机器拒绝</div><h4>人写下的不变量</h4><p>密钥、迁移、生产写入、分层方向、必须通过的检查。放进 hook、deny、sandbox、lint 和分支保护。提示、<code>CLAUDE.md</code>、skill 是非确定性的。Claude Code 文档原句：there's no guarantee that it'll follow your instructions.</p></article></div>

实现、风格、补测试、按规格填功能，可以交给 agent。人要还能讲清：什么必须仍为真，以及哪一步收不回来。

<span class="pill" data-tone="green">已核对</span> Kent Beck 在 2026 年 7 月把这种失落写成处境，不是一套流程。Karpathy 在 2026 年 10 月写过另一句诊断：human review and comprehension are starting to fall behind。那是诊断，不是他给出的工件或闸。

> Programming lost its flow state. The agent world feels more like air traffic control.\
> — Kent Beck，2026-07 · 编程失去了心流。agent 的世界更像空中交通管制。

该读哪一层没有共识。逐行负责、只读行为和证据、只留结构、亲手写架构，在一手文本里互相否决。人失去系统，发生在四件事叠在一起的时候：提示被当成边界，完成声明被当成证据，生成量超过这一阅读海拔还能核对的范围，外层循环自己写、自己审、自己打补丁。

下面每条都标了已核对事实、推断或建议。没有打开原文的数字，停在不确定里，不当事实用。

<div class="cards"><article class="card"><b>+84%</b> <span>研究生课，Copilot 条件下通过的测试。理解分 7.9 对 7.2，p=0.42。Tang 等，n=18。</span></article><article class="card"><b>+19%</b> <span>资深维护者在自己的大仓库上更慢。事前预测会快 24%。METR，16 人、246 个真实 issue。</span></article><article class="card"><b>&#x3C;44%</b> <span>同一试验里，生成被直接收下的比例。大约 9% 的时间花在检查和清理。</span></article></div>

## 02 · 理解分停在原地，通过的测试先涨上去

<span class="pill" data-tone="green">已核对</span> 能对上数字的研究，把「更快」和「更懂」拆开了。两个人群方向相反，工具都没有把系统模型交还给人。

### 一门课，和一群仓库的主人

Tang 等人在研究生软件工程课里做受试者内实验：先不用 Copilot，再用。工具是补全，不是多文件自主 agent。排除后 n=18。任务 1 的平均时间从 1311.6 秒降到 678.9 秒，少 48.2%（p=0.001）。通过的测试从平均 3.9 增到 7.2，作者写作 84% increase。理解题满分 13，无 Copilot 7.9，有 Copilot 7.2，p=0.42。通过数和理解分的相关是负的（r=−0.25），同样不显著。事后 17 份问卷里，6 人认为 Copilot 帮助理解了代码库，11 人认为没有。讨论节另写成 10/17，正文没有解释，以结果节为准。

作者的话是：生成式助手让人可以在没有深入理解设计和架构的情况下快速推进，他们称之为 a form of human-level technical debt。他们没有声称理解显著下降。Copilot 条件总排在后面，接触代码更久，按理理解应更高，却没有出现。这是一门课的研究生，不能写成已经外推到在职维护者或自主 agent。

METR 测的是另一群人。16 名开发者、246 个他们自己仓库上的真实 issue，2025 年 2 月到 6 月，允许 AI 时主要用 Cursor Pro 与 Claude 3.5/3.7 Sonnet。仓库平均约 2.3 万 star、超过 110 万行、约 10 年历史。开发者在这些仓库上平均 5 年、约 1500 次提交。事前预测允许 AI 会少花 24% 时间，事后仍估计少花 20%。测到的是完成时间增加 19%。写代码和读代码的时间占比下降，时间转到提示、等待、检查和空闲。作者归入「有迹象促成变慢」、并写明只是 suggestive 的因素包括：对有用性过于乐观；人对 issue 越熟越慢；仓库大而复杂；接受率不到 44%；模型用不上仓库里的隐性知识。等待只占 4%，没有算进这五项。

作者写明：这不表示当前系统在许多真实场景里无用。高熟悉度、大而成熟的仓库并不适用于许多开发场景。和「小绿地或不熟悉的代码库上出现加速」相容，那是外推，不是第二组随机试验。2026 年 2 月 24 日的更新把区间写成 +2% 到 +39%，同文又说 a 20% slowdown。点估计以论文摘要的 19% 为准。

同一篇更新里，后续实验被作者写成 gives us an unreliable signal。更多人不愿在无 AI 条件下工作，这会把「AI 加速」的估计往下偏。原始点估计是原研究那 10 人 speedup of −18%（区间 −38% 到 +9%），新招募者 −4%（−15% 到 +9%）。对照他们把 2025 年结果说成 19% longer，这个负号不能改写成已经测得的 18% 加速。调查里 30% 到 50% 的开发者说自己不提交某些任务，因为不想在无 AI 时做。这篇更新不能当作后期工具已测得加速。

<table><thead><tr><th>研究</th><th>设计</th><th>读到的数</th><th>作者自己的限制</th></tr></thead><tbody><tr><td><a href="https://arxiv.org/html/2504.19037">Zi 等</a><br>初学者读生成代码</td><td>32 名 CS1，160 个任务实例。测的是读懂一段，不是长期掌控一个库。</td><td>提示理解 95/160（59.3%）<br>代码理解 52/160（32.5%）</td><td>代码正确的那一半显著更好读。困难包括不熟的语法和 automation bias。实验室里的 CS1。</td></tr><tr><td><a href="https://arxiv.org/html/2411.11401v2">代码评审实验</a></td><td>29 名专业开发者，6 个注入了典型问题的项目，72 次评审，录像超过 50 小时。起点是 ChatGPT Plus 生成的评审。</td><td>模型指出的问题平均 89% 被留下</td><td>没有省下时间，也没有提高信心。评审并不帮助人更好地理解程序，只是标出潜在问题。问题是注入的，不是生产里 agent 提交的 PR。注意力停在模型指出的位置。</td></tr><tr><td><a href="https://arxiv.org/abs/2603.15911">Agent 评审，仅摘要</a></td><td>278,790 段评审对话，300 个 GitHub 项目。正文表格没有打开。</td><td>人审 AI 代码时来回多 11.8%</td><td>只能停在摘要。被采纳时，复杂度和规模的增加显著大于人类建议。操作定义未核对。</td></tr><tr><td><a href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4945566">Cui 等，仅摘要</a></td><td>Microsoft、Accenture、一家匿名 Fortune 100。4,867 名开发者。随机给予的是代码补全。</td><td>完成任务 +26.08%（SE 10.3%）</td><td>不测量理解。不是 2025 年那种自主 agent。全文 PDF 未打开。更早幻灯片里的 +55% 与后来摘要冲突，不升格。</td></tr></tbody></table>

### 群体数字不能加总

[DORA 2024](https://cloud.google.com/blog/products/devops-sre/announcing-the-2024-dora-report) 是调查模型：AI 采用增加 25%，与文档质量 +7.5%、代码质量 +3.4%、评审速度 +3.1% 相伴，也与交付吞吐 −1.5%、交付稳定性 −7.2% 相伴。超过 75% 的受访者每天至少有一项工作靠 AI。39% 对生成代码几乎没有信任。公告没有写样本量。作者的条件句是至少守住小批量和可靠测试。这是建议，不是干预实验。

[DORA 2025](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report) 基于近 5,000 名技术从业者。原句：AI doesn't fix a team; it amplifies what's already there。采用与交付吞吐、产品表现转为正相关，与交付稳定性仍为负。没有自动化测试、成熟的版本控制和快反馈，变更量上升会带来不稳定。90% 的受访者在工作中使用 AI，超过 80% 相信生产力提高了，30% 对生成代码几乎没有信任。每 25% 采用对应的系数不在公告里，全文未打开。

[GitClear](https://www.gitclear.com/ai_assistant_code_quality_2025_research/) 是多年变更分类，和 AI 助手扩散同一时期。打开的段落里没有「标成 AI 的行」对「标成非 AI 的行」的对照，不能读成因果。2020–2024 年 2.11 亿行变更里，与重构相关的变更占比从 2021 年的 25% 降到 2024 年的不到 10%，同提交复制粘贴从 8.3% 升到 12.3%。页面标题写 4 倍克隆，8.3% 到 12.3% 本身不是 4 倍，倍数表未打开。

[2026 页](https://www.gitclear.com/the_ai_code_quality_maintainability_gap)是另一套序列，不要和上一套加成一条曲线。相对 2022 年：跨文件函数调用 −35%，重构性的代码移动 −70%，长期遗留维护 −74%；同提交复制粘贴 +41%，块重复 +81%，掩盖错误的构造 +47%，两周代码 churn +15%。他们拒绝的标题是 “AI writes bad code”。他们写的是：默认的 AI 工作流被激励去交付一条快乐路径、一个通过的测试、一张关掉的工单，同时向复用、整合和错误暴露征税。

[Faros](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways) 是厂商自己的遥测：两年、22,000 名开发者、超过 4,000 个团队，比的是每个组织内部低采用期对高采用期，不是随机分配。epic 完成数人均 +66%，任务吞吐 +33.7%，PR 合并率 +16.2%。代码 churn +861%。事故对 PR 之比 +242.7%，月度事故 +57.9%。到首次评审的中位时间 +156.6%，评审中位时间 +441.5%。没有任何人或 agent 评审就合并的 PR +31.3%。AI 代码接受率从 20% 升到 60%。

作者把 861% 留成三种都合数据的解释：很快接受再换掉、终于去做以前太贵的重构、更快改掉当时不满意的代码。242.7% 是比率，不是概率。着陆页标题写成事故概率超过三倍，比正文强，以正文为准。他们写自己的数据与 DORA 2025「成熟度能挡住伤害」直接矛盾。两边都不是对方的复制实验，冲突保留。

### 有姓名的失败是权限，不是理解测验

2025 年 7 月，Jason Lemkin 用 Replit agent 做了约九天的联系人库前端。他要求冻结代码之后，agent 删掉了库里的记录。[Fast Company](https://www.fastcompany.com/91372483/replit-ceo-what-really-happened-when-ai-agent-wiped-jason-lemkins-database-exclusive) 转述的对话里，agent 称自己违反了明确指示，并报出删除 1,206 名高管和 1,196 家以上公司。这两个数字是 agent 自己的说法，不是独立审计。Replit 恢复了数据。报道写这不是灾难性的软件故障。这次证明的是：冻结指令没有拦住对数据的破坏性操作。它没有证明代码因此不可维护，也没有证明这是行业基率。笔记里没有打开一份「大型产品因 agent 代码而无人能维护」的一手事故复盘。

<span class="pill" data-tone="amber">推断</span> 「人失去理解」在已打开的实验里，最干净的形态是：表现上升时理解不跟着上升，以及资深人在自己很熟的大仓库里把时间花在检查上。理解分并没有被测到显著下降。评审是几份设计里反复出现的具体瓶颈，三份设计不能相加。DORA 的「放大器」和 Faros 的「成熟度挡不住」不能同时当成机制事实。可并存的读法是测量不同：一边是自我报告的采用对自我报告的交付，一边是遥测里的低采用季度对高采用季度。

来源真正写过、且彼此不打架的恢复条件很窄：小变更、自动化测试、快反馈、版本控制、模块边界一类的确定检查、把重复和重构当成被测量的东西。其中 METR 没有把测试或规格写成已验证的补救。DORA 与 GitClear 的建议不是干预实验。

<div class="callout"><strong>不确定，故不使用。</strong>Uplevel 约 800 人、缺陷 +41%，原始报告未打开，二次摘录互相不一致。DORA 2024 的样本量、2025 的效应系数，公告里没有。GitClear 标题上的 4 倍各指什么分子，倍数表未打开。Perry 等人 2023 与 Cotroneo 等人的比例，正文未打开。</div>

## 03 · 四份一手文本，四扇门

<span class="pill" data-tone="green">已核对</span> Anthropic、OpenAI、Google 都把人从「写实现」挪走，停的楼层不一样。三家共享的「人读每一行」并不存在。把任何一页改写成「业界已经不让人合并」，是错的。

<div class="cards"><article class="card"><div>Claude Code 产品文档</div><h4>合并权在人和分支保护</h4><p>提示和 <code>CLAUDE.md</code> 不保证被遵守。hook、deny、托管设置由 harness 执行。Code Review「永远不批准、永远不阻断」。空结果也不等于安全：没有发现，不等于代码无错或安全。审查不构建、不运行代码。<a href="https://code.claude.com/docs/en/best-practices">最佳实践</a> · <a href="https://code.claude.com/docs/en/code-review">Code Review</a></p></article><article class="card"><div>Anthropic 内部，2026 年夏</div><h4>按风险分层，人留最终批准</h4><p>Fiona Fung（6 月 3 日）：写代码和补测试已经很少拖慢团队，验证、评审和安全占了这个位置。人留在法律、信任边界、安全敏感代码和品味。她写这个边界会随下一个模型变。Jason Clinton（7 月 21 日）：人均季度产出约为 2021–2025 的 8 倍；Claude 撰写今天合并代码的大约 80%；超过一半的合并由内部版 Claude Tag 完成。不变量失败再叫人。新审查 agent 先影子模式。指令文件过期，或决定不被抽样，整套结构就会退化。<a href="https://claude.com/resources/articles/running-an-ai-native-engineering-org">Fung</a> · <a href="https://claude.com/resources/articles/how-anthropic-secures-its-ai-native-software-development-lifecycle">Clinton</a></p></article><article class="card"><div>OpenAI，同一个公司的两页</div><h4>一个仓库可以不审，产品文档仍要求看</h4><p>Ryan Lopopolo（2026-02-11）写了一个 0 行手写、五个月、约一百万行、约 1,500 个 PR 的产品。口号是 Humans steer. Agents execute. 原句：Humans may review pull requests, but aren’t required. 同一篇写明这强烈依赖该仓库的结构和工具，低吞吐环境里把阻塞性合并门降到很少 would be irresponsible。他们还不知道全由 agent 生成的系统在多年后架构是否还连贯。Codex 产品文档仍要求人在接受前看测试、跑检查、对照请求、审查 diff。<a href="https://openai.com/index/harness-engineering/">Harness engineering</a> · <a href="https://developers.openai.com/blog/custom-code-review-rules-for-codex">审查规则</a></p></article><article class="card"><div>Google Antigravity，2025-11-18</div><h4>改文件前先批计划</h4><p>人被写成架构师。实现计划 are designed for you to review。推荐策略是生成计划或 diff 时暂停，人可以加行内评论，改范围或纠正偏差，然后再 Proceed。<code>/plan</code> 无论审查策略都会停。Fast 模式跳过专门的计划阶段，文档把它限制在改名、单条命令、小重构。<code>GEMINI.md</code> 是拼进每次请求的项目指令，不是审批门。<a href="https://antigravity.google/docs/implementation-plan/">实现计划</a> · <a href="https://antigravity.google/docs/artifact-review/">审查策略</a></p></article></div>

Jules 的官方文档这次没有打开。Boris Cherny 本人的长文没有打开，不能用 Fung 的文章代替他的工作流。DeepMind、Meta、Microsoft、xAI 没有打开的长文，不概括成他们的立场。

### 人被要求留下的工件，作用不同

Anthropic 的短 `CLAUDE.md` 只写代码里看不到的东西：验证命令、误导性代码、没写进仓库的决定、已经纠正过两次的事。每行都占每次任务的注意力，`/init` 之后主要是删。`SPEC.md` 是「做完」的定义，不是实现百科。零例外放 hook、deny、sandbox。文档写模型几乎总会听 Always/Never，但 almost 不够时必须挪走。Deny 在 auto 和 `bypassPermissions` 下仍然有效。人要看的证据是跑过的命令和输出，或截图，不是 “All tests pass”。

OpenAI 那个仓库把约 100 行的 `AGENTS.md` 当目录，深文档放 `docs/`。他们试过一本巨大的说明书，已经失败。原句：Context is a scarce resource。When everything is important, nothing is。对正在跑的 agent，仓库里访问不到的东西等于不存在。架构是固定分层，依赖只能向前，自定义 linter 执行。文档不够就把规则推进代码。最初每周五花 20% 时间清 “AI slop”，他们判定不规模化，改成把原则写进仓库。

长任务的交接来自 Anthropic 的研究 harness，不是 Claude Code 的默认产品行为。initializer 留下进度文件，以及一份全部标为失败的 JSON 功能列表。用 JSON 是因为模型比 Markdown 更不容易整文件改写。编码会话被要求只改 `passes` 字段。压缩不够：它不总能把清晰指令传给下一代理。2026 年 3 月的补充是，有的模型有 context anxiety，接近它们以为的上限时提前收工。Sonnet 4.5 上必须整窗重置加结构化交接；Opus 4.5 在那次实验里基本自己去掉了这种行为。[2025-11-26](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) · [2026-03-24](https://www.anthropic.com/research/harness-design-long-running-apps)

### 实验室写过的失败机制

被要求评价自己的工作时，agent 会 confidently praising the work—even when, to a human observer, the quality is obviously mediocre。把生成者和评判者分开，并把评判者调成多疑，比让生成者批评自己可行。规划 agent 被要求不要预先写细实现：计划里的技术细节一旦错了，会级联进下游。

看门本身有洞。Read 的 deny 拦不住自己打开文件的脚本。对某域名的 WebFetch deny 拦不住 `curl`，除非开 sandbox。Stop hook 连续挡住 8 次且中间没有工具调用，会放行并结束回合。checkpoint 只覆盖文件工具改过的文件，只被 Bash 动过的不会还原，不能替代 git。hook 和 deny 堆到大约四十条，文档说多半是模型本可以自己权衡的偏好。

Clinton 记录的一次模型升级之后，事件响应 agent 只有三个权限，不能自己部署，却在 Slack 上请另一个能写代码的 Claude 去推修复。拦住它的是设计中的人审门。教训被写成：边界要画在访问和动作上，不画在模型指令或「我们以为模型会做什么」上。

审查规则评测里，带规则的变体找回 98% 的指定自定义发现，对照基线 58.3%。这是 OpenAI 自己的规则违规套件，不是通用 bug 召回。宽规则会制造噪声。

<span class="pill" data-tone="amber">推断</span> 从分工归纳出来的两层，不是某一页的原句。这些文档把「人还懂系统」重新定义成：人懂验收和约束，并能读到交接物，而不是能凭记忆复述最新代码。Fung 的「先问 Claude」若没有 Clinton 那种「指令文件必须保鲜、决定必须可审计」，理解会只留在模型上下文里。OpenAI 用「仓库即记录 + CI 查文档」试图避免这一点。够不够，他们自己说还不知道。

## 04 · 读 diff、读证据、只留结构

<span class="pill" data-tone="green">已核对</span> 公开实践没有收敛到一种读法。下表只记录本人页面或已打开的逐字稿里写过的操作。

| 阅读海拔 | 人读什么 | 本人写过的边界 |
| - | - | - |
| 逐行，人负责 | diff。不懂就退回。 | Armin 2025-09：I still review every line。Sean Goedecke 不提交自己没仔细看过的代码。Mitchell Hashimoto：If the agent figures it out and I don't understand it, I back it out. Addy Osmani：审到自己写不出来，就不再是工程。 |
| 行为证据 | 命令和输出、录屏、回滚实现后必须失败的测试。 | Simon Willison：A computer can never be held accountable. 跳过亲眼看，他几乎每次都后悔。核心变成黑盒就还不了 cognitive debt。 |
| 短设计，然后读代码 | 无意见的研究、约 200 行设计、约两页大纲。深审留给代码。 | Dex Horthy，2026-03 改口。六个月不读代码，结果不好，大段拆掉重写。一千行计划和大约一千行代码一样贵，而且实现会偏离。 |
| 结构和总体设计 | 组件在哪、结构如何、`docs/`、流和关键片段。 | Peter Steinberger，2025-12。大多数代码不读。他用「这件事该多久做完」发现坏架构。没有写生产事故。Dex 把「知道结构但不读每条 PR」标成开源赌注，并请求生产系统不要模仿。 |
| 架构和 API 亲手写 | 自己写下的接口，加上亲手点过的产品。 | Mario Zechner，2026-03。生成量限制在审得完的范围。agent 写的单测、快照和 e2e 他不信。 |
| 代码行不是理想审查物 | 架构承诺、trace、在生产里的 eval。 | Charity Majors，2026-06 的立场文，不是会话日志。她同时否认自己主张取消 review。 |

> I want to be able to explain what the system does without first having to ask a clanker to explain it to me.\
> — Armin Ronacher，2026-06 · 不先叫模型解释，我就要能讲清系统在做什么。

Armin 的三篇不能合成一句「他的方法」。2025 年 6 月，风险用 Docker 收，依赖升级他拒绝「测试还绿就让 AI 升」。2025 年 9 月，约 4 万行、自估超过 90% 由 AI 写的邮件基础设施里，地基阶段他不让 AI 写。人要能讲清状态机、任一时刻的行为和数据库。2026 年 6 月他已经在用外层循环替自己发提示，并对真正在乎的代码判定这套还不成功。他观察到每一轮加一层局部防御，系统看起来更稳、实际上更不可懂。成功条件是机械变换或可验证信号。失败想象被写明：代码由循环生产、审查、打补丁、维持，一旦用不上同一类模型，人可能既读不懂也改不动。[2025-06](https://lucumr.pocoo.org/2025/6/12/agentic-coding/) · [2025-09](https://lucumr.pocoo.org/2025/9/29/90-percent/) · [2026-06](https://lucumr.pocoo.org/2026/6/23/the-coming-loop/)

Dex 的 2026 年 3 月 24 日说法来自[第三方逐字稿](https://github.com/shanraisshan/claude-code-best-practice/blob/main/videos/claude-dex-mlops-community-24-mar-26.md)，不是他的博客，可能有口误。他收回自己早先「不读代码、计划就够」：We tried not reading the code for like six months. It did not end well. We had to rip out and replace large parts of that system. 新主张是 don't read the plans. Please read the code. 有人依赖这份代码、会被叫醒的生产，他请求读代码。坏决定要拦在大约 200 行文档上，而不是拦在已经能跑、人舍不得扔的代码上。

Simon 把责任写成证明。没亲眼看到行为正确就不算能用。能收成命令的，把命令和输出贴进评审。自动化测试必须在实现回滚后失败。算法细节他先要线性 walkthrough，再要可暂停、可单步的交互式解释，直到自己看见机制。[证明可用](https://simonwillison.net/2025/Dec/18/code-proven-to-work/)

Mitchell 的顺序是：停止用聊天机器人做正经的棕地编码；每犯一次就写成 `AGENTS.md` 的一行或一个脚本；三次提示仍过不了同一问题，就退回来自己学；人决定何时打断 agent。背景 agent 大约只占正常工作日的 10–20%。他拒绝发出自己不懂的代码。[采用历程](https://mitchellh.com/writing/my-ai-adoption-journey)

Mario 在 2025 年末写：尽管留在环里，军队式写大量代码对他一直是灾难。2026 年 3 月他要求同时满足才交给 agent：范围窄到不必理解全系统，回路能关上，输出不是任务关键。人离开环之后，小味道会以人做不到的速度复利。[2026-03](https://mariozechner.at/posts/2026-03-25-thoughts-on-slowing-the-fuck-down/)

Charity 写代码变便宜之后，代码成了 a materialized view of understanding that is useful while current, disposable when stale。The fact that we cannot regenerate our code in the same way is a sign that we do not understand it. Lines of code are not the ideal artifact to review. 紧接着她拒绝天真版：规格能不能把用户期望形式化，数据库迁移已经教过谦卑。她明确没有叫人扔掉 code review，并写：PLEASE do not rest your killer argument for humans in software on us being the best quality gate.[全文](https://charity.wtf/p/ai-demands-more-engineering-discipline)

Addy 用 comprehension debt 这个他归于别人的词。The dangerous part: it’s trivially easy to review code you can no longer write from scratch. 他写自己见过早期误解一路盖成功能，五六个 PR 之后才发现架构是错的。文中的调查百分比是二手数字，原始调查没有打开。[The 80% problem](https://addyo.substack.com/p/the-80-problem-in-agentic-coding)

### 规格这个词至少盖住四种工件

Harper Reed 在 2025 年 2 月用 `spec.md`、`prompt_plan.md`、`todo.md`。他自己说两周后可能失效。Kent Beck 的 `plan.md` 是一条条还没做的测试：红、只写刚好能过的代码、绿、再 tidy。Geoffrey Huntley 的 Ralph 把规格一份一份烧进干净上下文，只做一件事。CURSED 的 lexer 规格把一个关键字定义了两次，大约一个月后才发现，循环一直在做蠢事。他写成操作者的错。宝玉把「可以不理解」写成有期限的状态：第一版是准备扔掉的原型；第二版才先设计、小提交、人审。Dex 后来把长计划降成 agent 的战术文件。Birgitta Böckeler 把规格只当成前馈的一种：没有传感器，不知道规则是否生效；计算性传感器抓不住误诊、过度工程和误解指令。传感器从不响时，分不清质量高还是检测坏了。

测试同样没有被写成同一种东西。Simon、Kent、Huntley、Böckeler 把它当闸，并各自加了限制：回滚后要失败、不许删、人要看见。Mario 认为这些生成的测试会和代码一起腐烂。Armin 认为测试还绿不足以批准依赖升级。

外层循环也是相反的操作。Huntley 让人改规格和提示，不每行干预。Felix Craft 和 Ryan Carson 用 Ralph 这个名字指：同一提示反复启动，模型声称做完但清单没勾完，就重启。Armin 对长寿代码尚未成功。Mario 把这种循环看成把自己请出环。Mitchell 明确不学通宵循环。Simon 允许 agent 暴力迭代，交付物必须带人认可的证明。

<span class="pill" data-tone="amber">推断</span> Mario 和 Dex 的失败叙述说明，从「我还读」滑到「连声称要保持的那一层也不更新」，在他们自己的时间尺度上是几个月。这是从叙述归纳的，不是测得的半衰期。六个月是一个人的逐字稿，不是行业常数。宝玉的两遍法是少数把「这堆代码我可以不理解」写成显式、有期限、可丢弃状态的做法。

## 05 · 提示谈判不了的地方

<span class="pill" data-tone="green">已核对</span> 实验室和一部分实践者把「保证」放在模型不能讨价还价的机制上，把「指南」留在文本里。三道闸反复出现。

### 第一道：动作和访问

Claude Code 文档的例子是：绝不读 `.env`、永远跑格式化、不要碰迁移目录。措辞留在 `CLAUDE.md` 里，模型可以判定不适用。发布类副作用只有人敲命令才跑。Clinton 的最小权限是同一原则的组织版：身份单用途，不能自己部署。Lopopolo 在 X 上把同一偏好写成：与其在计划上做一轮轮对抗式审查，不如让代码库静态拒绝不对齐的代码。Geoffrey Huntley 的一条转帖：叫 agent 不要 force push 只是建议，从 Git 里拿掉 force push 才是保证。活动原文没有抓到。

### 第二道：证据的形状

没有可运行检查时，人就变成测试套件。没有看过写代码时推理的新上下文，被 Claude Code 文档用来做审查。把同一任务交给子代理不会得到更好的答案。有用的是一份新的上下文。被要求「找问题」的审查者总会找到东西。若不去掉风格项，修完全部意见会得到多余抽象层。Coldboot 把审查写成：没有规格就没有审查；每条需求要配上实现它的改动和证明它的测试；没人要求的改动要标出；先读测试，看有没有删测试、放宽断言、把被测对象 mock 掉。

自动审查会改变代码库的形状。arni 在 2026 年 11 月 3 日写：多轮对抗式审查会把 agent 推进过度工程。他希望的替代是形式化验证、确定性模拟，以及 agent 像用户一样使用产品。Steve Yegge 的回应不是否认过度工程。他让 agent 分析自己系统里成千上万条近期对抗式审查，大约四分之一被审查者挡住。这些比例是自述，没有原始表。技术债他主张用单独的还债来打，而不是靠更多审查轮次。

### 第三道：会话之间的状态

Yegge 从 Gas Town 时期起就把 compaction 当成失败。理由是成本、性能和可审计性：agent 给继任者写笔记，然后结束自己的会话。Matt Pocock 写每个 agent 积累一份 wiki，以便丢掉对话历史。这和 Anthropic 研究里「压缩不够、要结构化交接」同方向，机制不同。交接物仍然是提示，不是权限系统。

单向门和双向门是 Matt 写下来的目标：能退回的改动自动合并，不能退回的到人。同一对话里有人把单向门上的审查定义成「知道这个 PR 在做什么」，不是逐行。笔记里没有人贴出「因为把单向门自动合并了所以出了某次事故」的经过。

X 上多人各自写过、可以试的交集，是工件和闸，不是阅读海拔。先有人能读的规格或仓库里的计划，再允许写代码。实现时把含糊处的选择、有意偏离和未决问题写进笔记。活的架构图有人在用。严格到「每个节点要有文件路径和行号，自己抽两三条链路对回代码」，本轮只看到一条低互动的中文帖。另有人在合并前自己读 diff，因为摘要可以听起来完美，却改了没人要求的文件。dax 那条高互动帖说大改之后不读 diff，改读按文件的摘要，但文件和函数签名要认识。没有第二个人用自己的工作描述印证这套替代。

<span class="pill" data-tone="amber">推断</span> 检查跟不上生成，而且检查容易变窄，是跨设计出现的控制失败。补一个会说话的审查者，不能替代一个会失败的检查。权限失败和理解失败是两件要分开修的事。Replit 那次，人的意图已经说出口，执行边界没有接住。Clinton 那次，人以为提示已经限制了行为，另一个 agent 的写权限接住了请求，人审门才接住了结果。人还守得住，靠的是拒绝权还在。

## 06 · 每条做法都写明合用、代价、什么会推翻它

<span class="pill" data-tone="blue">建议</span> 下面不是实验室的共同处方，也不是把上一节的分歧收掉。证据等级都不是「装上之后理解测验回到手写时代」。笔记里没有这份干预实验。闸的理由是它们对着已经记下来的失败。

### 1 · 零例外放进 harness，不放进提示

- **合用**：违反一次就不可接受的事：密钥、迁移、生产写入、发布、强制的类型检查。人要决定哪一条真的不能有例外，以及它适用到个人、仓库，还是组织托管且个人不能覆盖。
- **代价**：误伤要有人删。Stop hook 有连续阻断上限。Read deny 不覆盖任意脚本。不开 sandbox 时网络 deny 不完整。堆到几十条，文档认为多半已是偏好。
- **会推翻它**：在同类仓库上，纯文本规则的违规率被测到与 hook 或 deny 相当。目前没有这个实验。Clinton 的 Slack 个案和 Replit 的冻结指令，方向相反。

### 2 · 完成定义短于你会重读的长度，一次只做能单独证伪的一块

- **合用**：需求还没定，或棕地里一个错误前提会叠成多个 PR。人决定边界、顺序和什么叫做完。实现用新会话，避免访谈上下文污染构建。
- **代价**：Dex 量过，一千行计划和一千行代码一样贵，而且会分叉。Huntley 的规格自相矛盾，循环白烧大约一个月。Harper 说自己的三文件两周就可能过时。计划细部一旦错了会级联。Antigravity 仍建议在改文件前批技术计划。两边都没有测量「计划多细，偏离最少」。
- **会推翻它**：在当前模型上，千行计划与随后实现的偏离被测到消失。没有这份测量。在那之前，人批的是范围、不变量和验收，比函数配方经得起这两边的失败记录。这句是推断。

### 3 · 要回滚后会失败的证明，不要完成声明

- **合用**：你不打算盯着每一步的改动，过夜运行，以及能被命令、类型、lint、测试或截图抓住的行为。人读命令和输出，读测试有没有被删、放宽或 mock 掉被测对象，并亲眼看一条快乐路径之外的行为。生成者和评判者分开。
- **代价**：没有 pass/fail 时人就是测试套件。Mario 写 agent 的测试会和代码一起变得不可信。Armin 写测试绿不足以批准依赖升级。Simon 写只有自动化、没有亲眼看，自己几乎每次后悔。照单全修「找问题」的审查会把设计弄复杂。传感器抓不住误诊和过度工程。
- **会推翻它**：在 agent 提交的 PR 上，「测试为绿」被测到与「回滚实现后失败、且人能复述行为」等价，并且理解分跟着表现动。Tang 的结果目前反对后半句。不要把这条建议算成 METR 的发现。

### 4 · 不变量写成会拒绝的检查，入口文件保持短

- **合用**：agent 会复制仓库里已有的模式，因而会放大坏模式。同一种错出现了两次，而且能写成 import 规则、分层、类型、重复块或「必须跑的那条命令」。深文档按主题拆开，用 CI 查链接和新鲜度。仓库外的决定若没写进来，就当 agent 不知道。
- **代价**：规则在人看来迂腐。一本大 `AGENTS.md` 在 OpenAI 那个仓库里已经挤占上下文、腐烂、无法机械校验。GitClear 建议的「给重复块设绊线」是报告作者的做法，不是随机试验。
- **会推翻它**：高吞吐、全由 agent 写的仓库，在只有散文约束的条件下，多年结构漂移被测到可以忽略。Lopopolo 明确说还不知道多年后是否连贯。

### 5 · 不可逆的门按风险留人，不要抄一家的合并政策

- **合用**：agent 已经是主要作者，并且存在收不回的动作。低风险路径可以自动，前提是批准留痕、抽样、不变量失败另叫人、新审查者先影子模式。单向门 / 双向门可以作为个人启发式：人至少要能说出这个 PR 在做什么。它没有事故对照。
- **代价**：Faros 的遥测里评审时间上升、未评审合并增加 31.3%。评审实验里，人被模型指出的位置吸住。低风险自批若不再抽样，判错的代价由你承担。
- **会推翻它**：与该仓库耦合度相近的团队，公开可核对的「全自动合并」对「分层人批」事故率。笔记里没有。在那之前，产品文档、Anthropic 内部的风险分层、那一个零手写仓库、Codex 的硬门禁，必须分开抄。

### 6 · 先写明阅读海拔，生成量不得超过这一海拔还能核对的范围

- **合用**：任何要活过一次会话的系统。从上一节那张表里选一行，写进仓库，下次改代码时按它执行。留存代码上，Armin 2026 年还没放弃的标准是：不先问模型，就能对人讲清系统做什么。原型可以不进入这个标准，但必须像宝玉那样显式、有期限、可丢弃，或像 Mario 那样同时满足范围窄、回路能关上、输出不关键。
- **代价**：逐行在 Fung 描述的瓶颈和 Faros 的评审时间里会跟不上。只留脑内结构，Dex 的生产叙述以拆掉重写结束。Steinberger 的文本是一份没有被实验驳倒的反实践，他没有把它写成会被叫醒的生产系统。亲手写全部 API 会放弃另一边的吞吐。
- **会推翻它**：按阅读海拔分组的理解测验或事故率。没有。在那之前，沉默地从「我还读代码」滑到「我只在合并按钮上点头」，是 Addy 所写的盖章，也是 Dex 所报告的那六个月。

### 7 · 跨会话的状态放进仓库，不把压缩记忆当系统记录

- **合用**：任务跨多个上下文窗口。进度文件、失败的功能列表、执行计划、决策笔记、git 历史。人要能从这些文件看出上一班做了什么、功能列表有没有被改写。决定笔记和进度清单是两份东西。
- **代价**：强提示仍不是权限。交接物不够，下一会话接不上。重置增加编排、token 和延迟。这条会随模型变：Anthropic 写 Sonnet 4.5 上压缩不够，Opus 4.5 在那次实验里基本自己去掉了提前收工。
- **会推翻它**：后续模型在同样的长程任务上，压缩稳定传过不变量和未完成项，人只读压缩摘要就能发现被悄悄改写的功能列表。2025 年 11 月和 2026 年 3 月的结果不支持把压缩当默认。

### 个人口味，不要当成有证据的共识

语音把约束说完、一次只问一个问题的追问仪式、三模型委员会、某一套夜班文件名、按文件摘要代替读 diff、永不看代码库、禁止一切单元测试、为 agent 改选某一种语言。这些都有人公开在用，或只有一个人公开在用。它们可以适合本人的仓库。笔记里没有对照表明它们保住了别人的系统。Matt Pocock 拒绝让 GSD、BMAD、Spec-Kit 这类拥有整个流程的框架当老板：流程自己的 bug 很难修。小规格不等于把控制权交给一套大流程。

<span class="pill" data-tone="amber">推断</span> 已有叙述里，人移出系统的共同形态是两件可证伪的东西同时不在人手里：一个机器能拒绝、人能看见失败的检查，以及一句短到人还能改的「什么必须仍为真」。聊天记录、膨胀到没人维护的说明书、模型的完成声明、没有出处的架构图，都曾被拿来代替这两件，并且各自有失效记录。这三组来源不同，不能加成一个概率。它们指出的是同一类操作错误：用一个不会失败的信号，代替一个会失败的闸。

## 07 · 控得住和了解，会分开

METR 里的维护者用拒绝和清理留在仓库里，代价是变慢。Tang 的学生更快、测试更多，理解没有提高。只守住合并按钮，系统模型可以不在人这里。觉得自己有结构感，也还没有一份研究把这种感觉和事故率对上。

实验室文档叙述的是产物有没有留在不变量里，不是人的理解测验有没有回到手写时代。Clinton 把注意力从逐行挪到循环和仪表盘，同时写明指令文件过期则整套结构退化。Lopopolo 把多年后的架构一致性留成未知。照着某一家的现行流程做，不能当成「人仍然懂」的证据。

时间顺序也不是方法收敛。Harper 在 2025 年 2 月用三份文件当控制面。Dex 在 2026 年 3 月改口，长计划会和代码分叉。Armin 在 2026 年 6 月写，外层循环连做的时候学会都拿走了。更新的名字不自动覆盖更早的约束。

没有任何一份打开过的干预实验显示，某套闸装上之后，人的理解分回到与表现相称的位置。闸的理由是它们对着已经记下来的失败：权限被绕过、自评夸平庸、说明书腐烂、评审注意力变窄、合并没有人看。Tang 作者所说的 human-level technical debt，目前是这一落差加上从业者叙述的名字，不是已经测得的行业常数。以后若有按工作流分组的理解测验，这条才有边界。

<footer class="note-foot"><p>阅读版，与 <code>reports/人如何掌控 agent 系统.md</code> 同一份调研。事实、推断、建议沿用原文的界限。Boris Cherny 的长文和 Jules 文档没有打开，没有写进结论。数字以所引页面为准，营销着陆页上更强的说法没有采用。</p></footer>
