---
title: "视频精炼：Java 21 虚拟线程（Virtual Threads）调度原理与踩坑清单"
summary: "提炼自一场 50 分钟 JVM 深度分享：Continuation 挂起/恢复机制、Carrier Thread 固定（Pinning）场景，以及迁移时的真实注意点。"
publishedAt: 2026-11-14
category: "视频精炼"
tags: ["Java", "视频精炼", "并发"]
readingTime: "5 min"
featured: true
sourceNote: "提炼自 JVM 并发专题技术演讲"
---

## 核心一句话总结

Java 21 的 Virtual Threads 并不是让单次 CPU 计算变快，而是用**极低成本的栈帧挂起与挂载**，把同步阻塞代码重新拉回到高吞吐量赛道，让你不必为了并发而被迫写满屏难以调试的 Reactive 回调链。

## 底层到底发生了什么？

### 1. M:N 调度与 Continuation

虚拟线程由 JVM 调度到一组底层的 `ForkJoinPool` 平台线程（Carrier Threads）上执行：

- 当虚拟线程遇到阻塞 I/O（如 Socket 读取、`LockSupport.park`）时，JVM 会把它的调用栈（Continuation）**卸载（Unmount）到堆内存**。
- Carrier Thread 立刻去执行下一个就绪的虚拟线程，几乎没有操作系统内核态线程切换开销。
- 当 I/O 就绪，虚拟线程重新入队，等待任意空闲 Carrier Thread 将其栈帧重新挂载恢复执行。

```java
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    IntStream.range(0, 10_000).forEach(i ->
        executor.submit(() -> {
            Thread.sleep(Duration.ofMillis(200));
            return i;
        })
    );
}
```

### 2. 必须警惕的 Pinning（线程固定）陷阱

演讲中反复强调了一个生产环境最容易踩的坑：**如果在 `synchronized` 代码块里执行了阻塞 I/O，虚拟线程会被“钉死”在 Carrier Thread 上，无法卸载！**

- 短期应对（JDK 21）：把保护 I/O 操作的 `synchronized` 替换为 `ReentrantLock`。
- 诊断手段：启动参数加上 `-Djdk.tracePinnedThreads=short`，压测时一眼定位被钉住的调用栈。
- 长期趋势：JDK 24 的 JEP 491 已经着手从根本上解决 `synchronized` 导致的 Pinning 问题。

## 迁移前自查清单

1. **不要池化虚拟线程**：虚拟线程本就是用完即弃的廉价对象，用 `Semaphore` 做下游并发限流，而不是套一层固定线程池。
2. **小心 `ThreadLocal` 内存膨胀**：当并发量从 200 个平台线程变成 50 万个虚拟线程时，在 `ThreadLocal` 里缓存大对象（如 `SimpleDateFormat` 或大缓冲区）会直接吃光堆内存，优先考虑 `ScopedValue`。
3. **CPU 密集型任务别指望它提速**：虚拟线程解决的是 I/O 等待并发，纯计算密集型依然受限于物理核数。
