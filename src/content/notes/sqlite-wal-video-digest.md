---
title: "视频精炼：SQLite 为什么在单机与边缘场景下被严重低估"
summary: "整理自一场关于嵌入式数据库的深度分享：WAL 模式并发读写、零网络往返延迟优势，以及它什么时候真的不适用。"
publishedAt: 2026-10-12
category: "视频精炼"
tags: ["视频精炼", "数据库", "技术实践"]
readingTime: "5 min"
featured: true
sourceNote: "提炼自 Embedded DB 架构实战分享"
---

## 摆脱“N+1 查询恐惧症”

在使用 MySQL / PostgreSQL 这类 C/S 架构数据库时，每一次 SQL 查询都要经历一次网络 RTT（哪怕在内网也要 0.2ms ~ 1ms）。如果一个页面触发 100 次小查询，光网络往返就能吃掉几十毫秒。

而 SQLite 直接嵌入在应用进程内，**一次查询只是一次函数调用**。在读多写少、单节点即可承载的个人项目或边缘服务里，几十次连续查询往往在 1 毫秒内就能全部结束。

## 生产可用的核心配置：WAL 模式

默认回滚日志模式下，读写容易互相阻塞。只要开启 **WAL（Write-Ahead Logging）**，就可以实现多读单写并发：

```sql
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA busy_timeout = 5000;
PRAGMA foreign_keys = ON;
```

几个关键点：

- `journal_mode = WAL`：读事务不再阻塞写事务，写事务也不会阻塞读事务。
- `busy_timeout = 5000`：遇到并发写入锁冲突时自动短暂重试，避免瞬间抛出 `SQLITE_BUSY`。
- 配合 `Litestream` 可以把 WAL 增量实时同步到 S3 / R2，兼顾单机极简与异地容灾。

## 什么时候不该用 SQLite？

技术选型最怕盲目崇拜。以下场景老老实实用 PostgreSQL：

- 需要多台无状态应用服务器同时高并发写入同一个数据库。
- 写入吞吐量持续极高，单写锁成为明显瓶颈。
- 需要细粒度的角色权限管理与复杂分布式扩展生态。
