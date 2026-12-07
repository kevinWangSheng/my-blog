---
title: "Codex 讲解：从全局到细节"
summary: "先用软件架构图看清客户端、App Server、Runtime、模型、工具、执行环境和存储的关系，再沿一条任务逐层拆开 Codex 的设计取舍。"
publishedAt: "2026-10-20T12:00:00-08:00"
category: "长文"
tags: ["agents","codex","harness"]
interactive: "/notes/interactive/codex-architecture/"
embed: true
---
面向熟悉 coding agent 与 harness 的读者，用源码和文档取事实。第一轮回答「谁负责什么、谁拥有状态、哪里产生外部效果」；后续轮次依次深入任务运行、上下文等主题。

相关：[第一轮：先看清 Codex 的架构关系](/notes/interactive/codex-architecture/01-panorama.html)

完整内容见下方嵌入的交互版，也可以在新窗口打开。
