---
title: "Codex 讲解：从全局到细节"
summary: "先用软件架构图看清客户端、App Server、Runtime、模型、工具、执行环境和存储的关系，再沿一条任务逐层拆开 Codex 的设计取舍。"
publishedAt: "2026-10-20T12:00:00-08:00"
category: "长文"
tags: ["agents","codex","harness"]
---

面向熟悉 coding agent 与 harness 的读者，用源码和文档取事实。第一轮回答「谁负责什么、谁拥有状态、哪里产生外部效果」；后续轮次依次深入任务运行、上下文等主题。

相关：[第一轮：先看清 Codex 的架构关系](#第一轮先看清-codex-的架构关系)

<p class="callout">先看清整个系统有哪些部分、怎样协作，再沿一条任务逐层拆开它的设计与取舍。</p>

面向熟悉 coding agent 与 harness 的读者。用源码和文档获取事实，用清楚的结构与图解释机制。

## 第一轮：先看清 Codex 的架构关系

<span class="pill" data-tone="green">已完成 / 第一轮</span>

先用软件架构图看清客户端、App Server、Runtime、模型、工具、执行环境和存储之间的关系，再用模型视角补充工作循环。

这一轮先回答“谁负责什么、谁拥有状态、哪里产生外部效果”。下一轮再进入 Runtime 内部。

**先把 Codex 的关系看清楚**

<p class="callout">这一页不从 agent loop 开始，而从软件架构开始：谁接收请求、谁管理任务、谁连接模型、谁执行操作、谁保存状态。</p>

读图顺序：先看中间主系统，再看左右两侧，最后看下方“模型视角”。

01 — 先选观察角度

## 主图应该从哪个角度出发？

Codex 不是一个“模型旁边挂几个工具”的小循环。它是一个围绕任务状态组织起来的软件系统：模型只是其中一个决策组件。为了先把整体关系建立起来，主图采用传统软件架构视角；模型视角作为第二张图，专门解释模型如何参与这套系统。

<div class="cards"><article class="card"><h3>主视角：软件架构</h3><p>回答“谁拥有状态、谁调用谁、边界在哪里、组件怎样替换”。</p><p><b>适合第一轮。</b>看完能定位 App Server、runtime、执行环境、存储和扩展各自负责什么。</p></article><article class="card"><h3>辅助视角：模型工作面</h3><p>回答“模型每次收到什么、什么时候发工具调用、结果怎样回来”。</p><p>适合深入 agent loop、上下文、工具和压缩，不适合作为全局第一张图。</p></article></div>

Codex 软件架构总图：中心是任务运行时，模型是其中一个外部决策服务

先读中间的纵向主链；左侧是使用者和控制入口，右侧是运行时依赖的外部能力。

#### 使用与控制

<div class="row"><strong>客户端</strong>终端 TUI、IDE、SDK、脚本</div>

<div class="row"><strong>用户输入</strong>目标、补充要求、审批回答、中断</div>

<div class="row"><strong>展示</strong>文本、进度、差异、工具状态、错误</div>

<span class="pill" data-tone="gray">PRODUCT BOUNDARY</span>

### App Server / 会话服务

把不同客户端的操作统一成会话、任务、审批和事件。

<div class="tags"><span>认证</span><span>配置</span><span>Thread / Turn</span><span>JSON-RPC / 进程内接口</span><span>事件订阅</span></div>

↓ 创建 / 继续 / 调整任务

<span class="pill" data-tone="blue">CORE RUNTIME · 系统的状态中心</span>

### Codex Runtime / 核心运行时

管理正在发生的工作：输入队列、活动任务、上下文更新、模型请求、工具调用、取消、重试与收尾。

<div class="tags"><span>ThreadManager</span><span>Session</span><span>Turn</span><span>StepContext</span><span>Tool Router</span><span>Event / Lifecycle</span></div>

↓ 读取并准备依赖　↑ 汇总结果与状态

<span class="pill" data-tone="gray">STATE &#x26; CONTEXT</span>

### 上下文与会话状态

把历史、项目指引、当前环境、工具说明和模型设置整理成当次工作视图；把过程保存为可查看、恢复和继续的材料。

<div class="tags"><span>Context</span><span>World State</span><span>History</span><span>Thread Store</span><span>Rollout / 元数据</span></div>

↓ 调用动作　↑ 返回证据

<span class="pill" data-tone="gray">ACTION SURFACE</span>

### 工具路由与执行适配层

把模型或宿主提出的动作交给正确实现，再把输出、错误和变更结果带回运行时。

<div class="tags"><span>命令 / 进程</span><span>文件修改</span><span>MCP</span><span>Code Mode</span><span>多 agent</span></div>

#### 外部依赖与执行位置

<div class="row"><strong>模型服务</strong>根据当次上下文生成回答或工具调用。它不拥有 Codex 的本地任务状态。</div>

<div class="row"><strong>执行环境</strong>本机或远程的文件、进程和网络；命令真正发生在这里。</div>

<div class="row"><strong>外部工具服务</strong>MCP、宿主应用和其他服务，各自拥有自己的账号与权限。</div>

<div class="row"><strong>可选扩展</strong>Skills、记忆、审核、目标和队列等能力沿运行时接口接入。</div>

<div class="callout"><b>横跨所有层的支撑：</b>配置与认证决定“用什么模型、访问什么环境、哪些能力开启”；权限与沙箱决定“这次动作能否执行、在哪里执行”；日志与事件决定“用户和系统能否观察到过程”。</div>

<div class="tags"><span><i></i>Codex 自己拥有和管理的核心边界</span><span><i></i>外部服务或执行资源</span><span><i></i>需要单独追踪的外部能力</span><span><i></i>连接关系，不代表一定跨进程</span></div>

这张图的关键不是层数，而是所有权：App Server 管产品协议，Runtime 管活动任务，模型提供判断，工具与执行环境产生外部效果，存储保存跨请求的状态。

<div class="callout"><b>一句话记忆：</b>Codex = 一个会话服务 + 一个掌管任务状态的运行时 + 一个模型连接 + 一组受权限控制的动作执行器 + 一套保存和重建状态的存储。</div>

02 — 再从模型角度看

## 模型视角是软件架构中的一条“工作面”

模型角度不是另一套系统，而是从 Codex Runtime 向模型服务发出的每次请求。用它来理解上下文和工具循环就够了；不要用它替代整个软件架构图。

### 模型看到的不是整个 Codex，而是当次准备好的工作视图

这一条线解释“模型为什么能继续工作”，不代表所有步骤都严格串行；流式输出、工具执行和事件展示可能重叠。

<div class="cards"><div class="card"><h4>1. 运行时选择材料</h4><p>任务输入、历史、项目指引、当前环境、工具说明、模型设置。</p></div><div class="card"><h4>2. 当次上下文</h4><p>一份有边界的工作视图；固定本次模型请求使用的状态。</p></div><div class="card"><h4>3. 模型判断</h4><p>返回文本、推理内容，或一个 / 多个工具调用。</p></div><div class="card"><h4>4. 运行时执行并收证据</h4><p>调用工具、拿到输出和错误，把新证据加入下一次请求。</p></div></div>

<div class="callout"><b>关键循环：</b>模型不会直接读写项目，也不会直接决定沙箱权限。它提出下一步；Runtime 负责把下一步变成受控操作，再把结果整理回模型上下文。</div>

<div class="cards"><article class="card"><h3>模型负责“判断”</h3><p>根据收到的工作视图推测下一步。它的输出可能是解释，也可能是结构化调用请求。</p></article><article class="card"><h3>Runtime 负责“编排”</h3><p>选择上下文、连接工具、处理并发、审批、失败、取消和是否继续。</p></article><article class="card"><h3>工具负责“产生效果”</h3><p>读文件、改文件、运行进程或访问外部服务。实际影响发生在对应执行边界。</p></article></div>

03 — 先记住这六组关系

## 看代码时，优先找这些关系，不要先找大循环

### 客户端 ↔ App Server

客户端提出产品操作，App Server 返回事件和结果。它是产品接口边界。

### App Server → Runtime

会话服务把任务交给核心运行时；Runtime 才真正拥有活动工作。

### Runtime ↔ Model

Runtime 准备请求并处理模型输出；模型是决策服务，不是整个 Codex。

### Runtime ↔ Tools

Runtime 路由、授权和调度工具；工具返回可供继续判断的证据。

### Tools ↔ Execution Environment

工具的效果在本机、远程工作环境或外部服务中发生，位置取决于配置。

### Runtime ↔ State Store

Runtime 读取历史和当前状态，并保存过程，使任务能继续、恢复或分支。

<div class="callout"><b>阅读建议：</b>以后进入具体源码，先沿这六组关系定位模块，再看某个模块内部怎样实现。这样不会被大量工具、feature flag 和扩展目录带偏。</div>

04 — 部署位置不等于架构职责

## 同一张架构图，可以落成不同的部署方式

### 本机交互

客户端、App Server、Runtime 和执行环境可以都在本机；模型服务通常通过网络访问。

### 远程会话

客户端在本机，App Server 与 Runtime 在远程；界面连接远程会话并接收事件。

### 远程执行

Runtime 在一个位置，文件与进程通过独立执行服务位于另一个位置。

### 为什么仍画成一张图

职责边界比进程边界稳定。先理解谁拥有哪种状态，再判断它们是否跨机器。

05 — 下一步

## 下一轮从哪里深入

架构图已经回答“有哪些部分和关系”。下一轮从 Runtime 里面的 **Thread / Turn / Step** 开始，解释一条任务怎样被持有、推进、暂停、接收新输入和恢复。

<div class="callout"><h3>下一轮：任务状态中心</h3><p>先不展开所有工具，先弄清 Runtime 怎样管理一条正在发生的工作。这个问题搞懂之后，上下文、工具、审批和多 agent 才能放回正确位置。</p></div>

<p class="note-foot">本页先用软件架构视角建立全局，再用模型视角补充工作面。后续页面会逐轮深入实现，不把第一张架构图塞成代码目录地图。</p>

## 接下来逐轮深入

每轮一个主题。追问可以并入相关轮次，也可以独立成页。

<span class="pill" data-tone="gray">02</span>

### 任务运行：从输入到继续、等待和结束

用一条具体任务讲清会话、turn、step，中途追问怎样进入工作，以及取消后还剩下什么。

<span class="pill" data-tone="amber">计划中</span>

<span class="pill" data-tone="gray">03</span>

### 上下文：什么进入模型，长任务怎样接着做

展开项目指引、skills、环境变化、工具结果、压缩和缓存之间的关系。

<span class="pill" data-tone="amber">计划中</span>

<span class="pill" data-tone="gray">04</span>

### 工具与执行：从一个调用到真实操作

展开工具发现、调用分派、持续进程、并行与 Code Mode，追踪结果怎样回来。

<span class="pill" data-tone="amber">计划中</span>

<span class="pill" data-tone="gray">05</span>

### 权限与审核：允许什么，在哪里限制

把审批、策略、平台沙箱和自动审核放到同一条操作链路中讲清楚。

<span class="pill" data-tone="amber">计划中</span>

<span class="pill" data-tone="gray">06</span>

### 保存与记忆：怎样恢复，怎样把经验留到以后

展开会话历史、恢复、分支与长期记忆的不同目标和数据流。

<span class="pill" data-tone="amber">计划中</span>

<span class="pill" data-tone="gray">07</span>

### 多 agent 与长期任务：怎样拆分和协调工作

展开子线程、消息、等待、目标与队列，重点看协作和生命周期。

<span class="pill" data-tone="amber">计划中</span>

<span class="pill" data-tone="gray">08</span>

### 模型连接与系统扩展：各部分怎样组合

展开模型提供方、流式连接、重试，以及扩展机制怎样把能力装配到系统中。

<span class="pill" data-tone="amber">计划中</span>

<p class="note-foot">讲解基于 2026-09-16 的本地源码快照及已核对资料。当前先建立理解，后续再按需要展开实现、演进和来源。</p>
