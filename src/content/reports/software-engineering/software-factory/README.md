# Software Factory 全景调研(2026-11-02)

范围:理解 "software factory"(agent 把 spec→代码→验证→合并/上线跑成流水线;含 dark factory、自主等级)的全景——概念谱系、2026 流派与时间线、官方实践、证据与反证。**不含落地方案/选型**(用户明确要求后续再做)。官方一手来源(Anthropic / OpenAI / GitHub / Google)权重最高。

## 文件
- `report.artifact.html` — 报告正本(Artifact 源,无 html 骨架;改这份)
- `software-factory.local.html` — 同内容、带 `<!doctype>` 骨架,浏览器可直接打开(由正本包一层生成)
- `notes/00-BRIEF.md` — 取证规则与分工
- `notes/01-concept-timeline.md` — 1968→2026 谱系、~15 家定义、7 套自主等级模型、HN 热度、总时间线
- `notes/02-anthropic.md` — Anthropic 官方:内部 >50% 代码由 Claude 合并、Scion、Code Review、产品能力时间线
- `notes/03-openai.md` — OpenAI 官方:harness engineering、Symphony、Agents API、DevDay、Astra system card(openai.com 正文 403,部分仅 RSS)
- `notes/04-vendors-practitioners.md` — GitHub/Google/AWS/Cursor/Devin/Factory/Amp + Stripe/Ramp/Shopify 等,玩家矩阵
- `notes/05-evidence.md` — METR 时间视野数据、Faros/Octoverse/arXiv 实证、Thoughtworks、安全/成本/多人协作
- `notes/06-verification.md` — 24 条核心论断独立核验:22 ✅ / 2 ⚠️ / 0 ❌

证据等级统一:[已核实] / [二手] / [未确认] / [推断]。

## 核心结论(详见报告 §00)
1. 无共识定义,但结构已收敛:事件/spec 驱动的多 agent 循环 + 分阶段 + 自动验证 + 人或策略在 merge/发布关口放行;dark 是按变更风险调的旋钮。
2. 词有 60 年历史,第四次换义;第一次把"写代码"本身交给机器,瓶颈转向验证。
3. Anthropic 内部:~80% 代码由 Claude 写、过半由 Claude 合并、按风险抽样人审;日均合并 2,500(5 月)→30,000+(9 月)。对外 Code Review 仍"never approves or blocks"。
4. OpenAI:harness 团队实验 agent 自合并;产品停在 PR/Human Review;Agents API 托管 harness。GitHub 10-28 把 Copilot 批准计入 required、Agent Merge、auto-merge 做成开关(默认关)。
5. 合并权是分水岭,部署是最硬的人类保留区。
6. METR 时间视野翻倍 ~129 天,最后可信点 ~17.4h(2026-04),09-08 停更;存量大系统上最好 agent 14%。
7. 产量信号清楚(Octoverse 9 月 >40% PR 由 agent 起草),质量信号混杂(Faros 单 PR 事故 +14.5% 但零 review 合并 +76.3%;合并后修复几率 1.62×)。

## 已知空白 / 后续
- openai.com 2026-09~11 发布文正文未读到(Cloudflare 403);harness 原句依赖 2026-09 存档镜像。
- Copilot 能否批准 Copilot 自己的 PR;OpenAI 内部"低风险自动批准"仅采访二手。
- Thoughtworks Radar Vol 35、DORA 2026 年度报告截至 11-02 未发布——发布后应补读。
- 建议约 2027-02 复核(工具形态与数字变化快)。
