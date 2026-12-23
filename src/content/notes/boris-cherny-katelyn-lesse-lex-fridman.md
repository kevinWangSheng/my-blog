---
title: "代码交给 Claude 之后，工程师做什么？Boris Cherny × Katelyn Lesse"
summary: "Lex Fridman #507 图文解读：Boris Cherny 和 Katelyn Lesse 谈代码交给 Claude 之后，瓶颈怎么变成注意力，凭什么敢不读代码，多个 agent 何时有用，以及人还要会什么。"
publishedAt: "2026-12-23T12:00:00-08:00"
category: "视频精炼"
tags: ["coding-agents","workflow","multi-agent","video-notes"]
interactive: "/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/"
---

造 Claude Code 的人已经不写代码，也不怎么读代码了。Lex Fridman 和 Boris Cherny（Claude Code 负责人）、Katelyn Lesse（Claude 平台工程负责人）聊了两个半小时：他们怎么走到这一步，凭什么敢放手，以及人还剩下什么可做。

https://www.youtube.com/watch?v=Ghu6Od2nCuA

完整解读是一张单独的网页，配了会流动的流程图，每个论点都能点回原视频：**[打开完整解读](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/)**。

## 六个要点

- **代码不再是瓶颈。** Boris 约半年没读过代码。瓶颈先变成点子，再变成注意力。
- **放手靠的是检查。** 系统查得比人好，才换成系统。
- **外壳越来越薄。** 为弥补模型不足搭的东西，会被更强的模型淘汰。
- **agent 不是越多越好。** 多数时候只是更快，很宽的问题才可能更聪明。
- **专长更值钱。** 最难的问题，靠懂行的人加上 Claude。
- **人人都能写软件。** 像印刷术，重要的是之后会发生什么。

## 按章节读

1. [写代码这件事，是怎么交出去的](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s1)
2. [编程一直在往上走一层](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s2)
3. [他们现在怎么用 Claude](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s3)
4. [新的瓶颈是注意力](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s4)
5. [从一句嘟囔到上线](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s5)
6. [多个 agent，什么时候才有用](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s6)
7. [模型越强，外壳越薄](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s7)
8. [怎样才算一个好模型](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s8)
9. [敢放手，是因为出事也拦得住](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s9)
10. [人还要会什么](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s10)
11. [活会没了吗，意义呢](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s11)
12. [语言、迁移和代码之美](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s12)
13. [当所有人都能写软件](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s13)
14. [还没有答案的问题](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s14)
15. [看完要留个心眼](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s15)

## 读的时候留个心眼

两人谈的是自家产品，效率和质量数字多是内部数据，外人无法验证。解读里核实了 20 条说法，逐条标明已核实、有出入或未能核实，见[最后一节](/notes/interactive/software-engineering/boris-cherny-katelyn-lesse-lex-fridman/#s15)。文中观点均为转述。
