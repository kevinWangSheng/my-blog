---
title: "推理怎样追上 token 的胃口：Cerebras 与 Gimlet Labs 讲大模型提速"
summary: "Cerebras 的 Daniel Kim 和 Gimlet Labs 的 Michelle Nguyen 讲解大模型推理为什么慢、怎样变快：先在一台机器里做连续批处理、分页 KV 缓存、提示词缓存和分块 prefill，再把 prefill、decode、草稿模型乃至每一层拆给不同芯片。本文逐条配图，并核对了 7000 倍带宽、10 倍提速等厂商数字。"
publishedAt: "2026-12-29T12:00:00-08:00"
category: "视频精炼"
tags: ["AI Engineer","大模型推理","KV 缓存","投机解码","Cerebras","Gimlet Labs","video-notes"]
standalone: true
readingMinutes: 16
---

正文是独立网页：`public/notes/cerebras-how-inference-keeps-up-with-our/index.html`。
