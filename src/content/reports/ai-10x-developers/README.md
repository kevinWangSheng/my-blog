# AI 10x 开发者调研

> 专题:顶尖开发者如何把 AI 用成生产力杠杆——他们的工作流、思维模型与策略。
> v1:2026-08-24(11 个并行调研代理);v2:2026-08-25(新增 3 个专题代理:2026 前沿 / 验证规模化 / eval 体系,并重构主报告)。

## 主题报告

- [如何用好 AI:顶尖开发者的共同模式与分歧(v2)](themes/how-top-developers-use-ai.md) —— 总报告:2026 前沿 + 验证规模化为主体,2025 基础层压缩为速查
- [验证规模化:不逐行看代码,信任从哪来](themes/verification-at-scale.md) —— 七层验证栈、三个真实完整配置、未解决清单
- [2026 年 4-8 月前沿雷达](themes/frontier-2026-scan.md) —— 只收最近四个月的新概念/新做法/新工具,含噪声甄别
- [eval 体系与自动评审](themes/eval-and-ai-review.md) —— 评审产品图谱、merge gate 政策、judge 可靠性、对抗性
- [横向证据与反面证据](themes/sources-and-counterpoints.md) —— 官方方法论精读、补充人物速写、METR 等校准证据(v1)

## 个人报告

| 人物 | 一句话定位 | 报告 |
|------|-----------|------|
| Boris Cherny | Claude Code 创造者(Anthropic) | [people/boris-cherny.md](people/boris-cherny.md) |
| Ryan Lopopolo | "harness engineering" 提出者,OpenAI 官方博文作者,现 Google Cloud | [people/ryan-lopopolo.md](people/ryan-lopopolo.md) |
| Simon Willison | Datasette 作者,AI 辅助编程领域最高产的方法论作者 | [people/simon-willison.md](people/simon-willison.md) |
| Armin Ronacher | Flask 作者,从怀疑者到重度 agentic coding 布道者 | [people/armin-ronacher.md](people/armin-ronacher.md) |
| Mitchell Hashimoto | HashiCorp 联创、Ghostty 作者,务实派 | [people/mitchell-hashimoto.md](people/mitchell-hashimoto.md) |
| Thorsten Ball | 《Writing an Interpreter in Go》作者,Amp 联创,「300 行代码构建 agent」 | [people/thorsten-ball.md](people/thorsten-ball.md) |
| Steve Yegge | CHOP/《Vibe Coding》书作者,多 agent 编排激进派 | [people/steve-yegge.md](people/steve-yegge.md) |
| Kent Beck | TDD 之父,augmented coding 提出者 | [people/kent-beck.md](people/kent-beck.md) |
| Peter Steinberger | PSPDFKit 创始人,最高强度并行 agent 实践者之一 | [people/peter-steinberger.md](people/peter-steinberger.md) |
| Geoffrey Huntley | Ralph 技术(agent 循环通宵跑)发明者 | [people/geoffrey-huntley.md](people/geoffrey-huntley.md) |

## 视频解读

- [Matt Pocock：AI 编码工作流完整演示](matt-pocock-ai-coding-workflow/matt-pocock-ai-coding-workflow.html)（2026-04-24，1:36:30）—— 需求拷问、PRD、Kanban 垂直切片、Ralph 循环、TDD 与自动审查的完整流程；目录内另有早期提示词版作对照

## 阅读建议

- 想知道最近几个月的新东西 → themes/frontier-2026-scan.md。
- 想解决「产能扩大后怎么验证/eval,不逐行看代码」 → themes/verification-at-scale.md(核心)+ themes/eval-and-ai-review.md(产品与政策)。
- 想快速抓住共性 → 主题总报告 v2。
- 想学具体工作流 → Boris Cherny(官方正统)、Peter Steinberger(极限并行)、Simon Willison(方法论最全)。
- 想理解底层原理 → Thorsten Ball(agent 祛魅)、Kent Beck(测试作为护栏)。
- 想看激进玩法与边界 → Steve Yegge、Geoffrey Huntley。
- 想要冷静校准 → sources-and-counterpoints.md + 主报告 v2 §6 的新增反例。

## 说明

- 每份报告标注了出处;未经查证的内容标「未确认」。
- 个人报告是 2026-08-24 的档案快照;主题报告 v2 截至 2026-08-25。领域变化极快,注意时效。
