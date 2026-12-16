---
title: "data-agent 是怎么用 coding agent 做出来的"
summary: "一个工单一个 agent、一个 worktree；验收测试先行、TDD、真实运行验收、两道换模型审查；以及这些步骤实际抓到的问题。"
publishedAt: 2026-12-14
category: "长文"
tags: ["data-agent", "coding-agents", "workflow"]
parent: "data-agent"
---

> 本页是《data-agent》第四节的展开。项目代码由 coding agent 在固定流程下写成；人决定 spec、验收测试和每一次大规模评测。

## 规模

<div class="rows">
<div class="row"><span>合并的 PR</span><span><strong>186</strong></span></div>
<div class="row"><span>测试</span><span>tests/ 下 <strong>3,174</strong> 个测试函数，pytest 收集 4,978 个用例，<code>make check</code> 跑其中不带 integration 标记的 4,860 个</span></div>
<div class="row"><span>决策与记录</span><span>plan、ADR（含被推翻的决定）、每个 spec 和工单（含审查意见和真实运行输出）都在仓库里</span></div>
</div>

## 流水线：一个工单、一个 agent、一个 worktree

工单放在仓库里的 `.scratch/<feature>/issues/`，带依赖；派工命令是 `claude -p -w NN-<slug> --permission-mode auto "/implement <工单路径>"`，`-w` 从远端 main 建一个独立 worktree。

1. **认领**：状态是 ready-for-agent、依赖都 done 才能领，先改状态再干活。
2. **先跑测试拿基线，再 TDD**：在 spec 约定的测试接缝上实现。
3. **真实运行**：`make check` 通过后，真实运行一次改动的行为，记下命令和输出。
4. **先提交再审查**：两道审查都只看已提交的 diff。
5. **两道审查**：先用 Codex 只读审查（换一个模型找 bug），再开新上下文跑 Standards、Spec 两个审查子 agent，对照工单验收标准。每条要么修，要么写明不修的理由；最多修 2 轮。
6. **交回**：Comments、Ledger、新状态写进最终回复，由编排会话抄进工单；工单 agent 不 push、不合并。
7. **合并前**：PR 的 CI 绿后，编排会话读 Codex GitHub app 在 PR 上的意见，逐条对照代码核实；属实的退回原工单，每个 PR 最多退回 2 轮。

前端工单例外：人认为 GPT 的前端能力弱，所以只改 `web/` 的工单不用 Codex，改由一个上下文干净的 Opus 子 agent 只读审 PR。

### 验收测试先行，实现 agent 改不了

每个功能的第一张工单在 spec 约定的接缝上写验收测试，人审后合入，之后的实现工单把这些文件列为"不可改"。实现 agent 不许改验收测试来让它变绿；唯一能动的是自己转绿的那个 `xfail` 标记，断言、夹具、输入一字不改。

## 这些步骤实际抓到了什么

<div class="cards">
<div class="card">

**真实运行**

Memory 的单元测试没发现问题；服务器上真实运行时，模型调 `remember` 成功，提议却没入库。根因是真实栈里 SDK 把工具返回的字符串包成了 `{"result": ...}`，单元测试只用了裸形状。

</div>
<div class="card">

**Codex 审查**

Discord 机器人的 interaction token 会在 DEBUG 日志里被写出来；要求加脱敏过滤，并配一个在 DEBUG 下断言 token 不出现的测试。

</div>
<div class="card">

**合并前退回**

`--postgres-env` 指定的变量被原样放进 SDK 环境，传入特定变量名时，带密码的 Postgres URL 可能被打印给模型；要求加校验并配一个修复前会失败的测试。

</div>
<div class="card">

**前端只读审查**

图表 PR 退回 4 条，其中一条是 recharts 进了主包（约 805 kB → 1.27 MB）。复审时把组件换回修复前的版本，10 个新测试失败，确认测试有效。

</div>
</div>

## 评测改动也有规矩

开发集 dev-3 里，全开配置比 baseline 低 11.1 分（−20.0 到 −3.3，显著）；此前一张工单按模型归因一次改了 5 类 Skill 规则，只用 3 题 × 1 次验证，没测出提升。ADR 的归因是"改什么、改完怎么判"没有规矩。之后定下改动验收协议（ADR-0008）：先读轨迹，一个失败模式一个改动，开发集过关才合入，留出集只在最终消融时跑（之后最多再跑一次），修复只能依据开发集上的失败。

每次大规模运行都要人先批准范围和估算；每次运行有美元预算，花到 80% 自动停；实付超过估算 20% 就停下等人决定。
