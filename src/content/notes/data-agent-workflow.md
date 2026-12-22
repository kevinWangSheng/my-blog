---
title: "data-agent 是怎么用 coding agent 做出来的"
summary: "一个工单一个 agent、一个 worktree；验收测试先行、TDD、真实运行验收、两道换模型审查；以及这些步骤实际抓到的问题。"
publishedAt: 2026-12-14
category: "长文"
tags: ["data-agent", "coding-agents", "workflow"]
parent: "data-agent"
---

> 本页是《data-agent》第四节的展开。代码由 coding agent 在固定流程下写成；我负责定 spec、把关验收测试和设计决策。

## 流水线：一个工单、一个 agent、一个 worktree

工单放在仓库里的 `.scratch/<feature>/issues/`，带依赖；派工命令是 `claude -p -w NN-<slug> --permission-mode auto "/implement <工单路径>"`，`-w` 从远端 main 建一个独立 worktree。

1. **认领**：状态是 ready-for-agent、依赖都 done 才能领，先改状态再干活。
2. **先跑测试拿基线，再 TDD**：在 spec 约定的测试接缝上实现。
3. **真实运行**：`make check` 通过后，真实运行一次改动的行为，记下命令和输出。
4. **先提交再审查**：两道审查都只看已提交的 diff。
5. **两道审查**：先用 Codex 只读审查（换一个模型找 bug），再开新上下文跑 Standards、Spec 两个审查子 agent，对照工单验收标准。每条要么修，要么写明不修的理由；最多修 2 轮。
6. **交回**：Comments、Ledger、新状态写进最终回复，由编排会话抄进工单；工单 agent 不 push、不合并。
7. **合并前**：PR 的 CI 绿后，编排会话读 Codex GitHub app 在 PR 上的意见，逐条对照代码核实；属实的退回原工单，每个 PR 最多退回 2 轮。

前端工单换一种审法：由一个上下文干净的 Opus 子 agent 只读审 PR。

### 验收测试先行，实现 agent 改不了

每个功能的第一张工单在 spec 约定的接缝上写验收测试，人审后合入，之后的实现工单把这些文件列为"不可改"。实现 agent 不许改验收测试来让它变绿；唯一能动的是自己转绿的那个 `xfail` 标记，断言、夹具、输入一字不改。

## 这些步骤实际抓到了什么

<div class="cards">
<div class="card">

**真实运行**

真实运行时发现 Memory 的提议没有入库，而单元测试全过。根因是真实栈里 SDK 会把工具返回的字符串包成 `{"result": ...}`；修复时补了用真实形状的测试。

</div>
<div class="card">

**换模型审查**

Codex 指出聊天平台的临时 token 在 DEBUG 日志里会被写出来；于是加了脱敏过滤，并配了断言 token 不出现的测试。

</div>
<div class="card">

**合并前退回**

审查发现一种参数写法可能让数据库连接串进入模型可见的环境；退回后加校验，并配一个修复前会失败的测试。

</div>
<div class="card">

**前端只读审查**

审查发现图表库被打进了主包，拖慢首屏加载；退回后改掉，复审时再把组件换回修复前的版本，确认新测试会失败、真的有效。

</div>
</div>

## 评测改动也有规矩

改 Skill 和提示词很容易凭感觉。这里用一套固定的验收协议：先读轨迹找原因，一个失败模式只做一个改动，在开发集上过关才合入；留出集不参与调优。
