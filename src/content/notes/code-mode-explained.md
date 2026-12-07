---
title: "Code Mode 深度解析：Coding Agent 的新执行范式"
summary: "agent 从逐次调用 JSON 工具，进化为写一段代码编排所有工具：Claude Code、Cloudflare MCP、Codex 与 CodeAct 背后的原理、架构与边界。"
publishedAt: "2026-11-28T12:00:00-08:00"
category: "长文"
tags: ["agents","harness","code-mode"]
interactive: "/notes/interactive/code-mode-explained/"
embed: true
---
Code Mode 把多步串行的 LLM 往返压缩为一次脚本生成与本地并发执行，大型工具集的 schema 与中间态 token 消耗大幅下降。这篇拆解几种主流实现的沙箱运行时、适用场景和工程边界。

完整内容见下方嵌入的交互版，也可以在新窗口打开。
