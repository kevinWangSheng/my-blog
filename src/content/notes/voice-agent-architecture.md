---
title: "Voice agent 技术架构与模型路线（证据版）"
summary: "只讨论可复现的技术路线：级联 STT→LLM→TTS 等四条实际架构路线及其证据。"
publishedAt: "2026-09-27T12:00:00-08:00"
category: "长文"
tags: ["agents","voice","research"]
parent: voice-agent-2026
---
**调查截止：2026-09-27（America/Los_Angeles**）。本稿只讨论可复现的技术路线，不把营销中的“实时”当作指标。证据等级：

- **A（官方/论文/可运行代码**）：厂商文档、论文或版本化开源仓库直接给出接口、架构或测量；
- **B（独立基准/工程报告**）：公开代码和方法可复核，但样本或环境有限；
- **C（社区经验**）：用于发现问题，不用于证明普遍性能。

## 1. 架构地图：四条实际路线

### 1.1 级联（cascaded）STT→LLM→TTS：现阶段最容易控制的生产基线

```
麦克风/电话
  -> WebRTC/SIP/WebSocket + jitter buffer
  -> AEC/降噪/回声消除/说话人隔离
  -> VAD + turn detector/endpointing
  -> 流式 STT (partial/final transcript)
  -> LLM（流式文本、RAG、函数/工具调用）
  -> 文本分段/规范化/发音词典
  -> 流式 TTS（PCM/Opus/PCMU）
  -> 播放队列、时钟、ducking、barge-in
```

LiveKit Agents 的处理节点是可替换的 `stt_node → llm_node → tts_node`；STT 不支持原生流式时，框架可用 VAD 包装；LLM 节点同时承载文本与工具调用，TTS 节点消费增量文本（官方文档，抓取 2026-09-27，**A**）： <https://docs.livekit.io/agents/logic/nodes/>。 Pipecat 是同类的开源 Python 编排层，声明支持可组合 pipeline、WebRTC/WebSocket、STT/LLM/TTS 多供应商和多 agent handoff（仓库主分支，抓取 2026-09-27，**A**）： <https://github.com/pipecat-ai/pipecat>。

**为什么级联仍是主流**。 每一层可以独立替换、缓存、审计和微调；企业可把高可靠文本 LLM、策略/审核、RAG 和确定性函数调用放在音频层之外。代价是串联的排队和协议边界：若每个服务都等完整结果，延迟是各段相加；流式传输和并行预取才把等待重叠起来。一个 2026 年公开工程教程以 Deepgram 流式 STT、vLLM/函数调用 LLM、ElevenLabs 流式 TTS 实测 P50 首音 947 ms、最佳 729 ms，并指出“流式+流水线”比单一模型速度更关键；该结果是特定云和 A10G 环境的案例（论文，**B**）：<https://arxiv.org/abs/2603.05413>。

### 1.2 原生 speech-to-speech（S2S）：一个状态化模型直接收发音频

OpenAI Realtime GA 的模型直接处理音频、维护会话状态并调用工具；浏览器端通常由服务端签发短时 ephemeral secret，前端通过 WebRTC，服务端可用 WebSocket；会话层处理音频 turn、工具、打断和 handoff（官方文档，当前 GA，**A**）： <https://developers.openai.com/api/docs/guides/realtime>。 Realtime 会话由 Session、Conversation、Responses 和输入音频缓冲组成；WebRTC 由服务端管理已播放音频，打断时自动截断未播放部分；WebSocket 则要求客户端自行清理播放和提交截断事件（官方文档，**A**）： <https://developers.openai.com/api/docs/guides/realtime-conversations>。

Google Gemini Live API 也是双向流：输入为 16-bit PCM（原生 16 kHz，可重采样），输出音频为 24 kHz chunk；支持输入/输出转录、函数调用和会话上下文。Live API 的自动 VAD 在检测打断时取消并丢弃未发出的生成，只保留已发送给客户端的部分；待执行函数调用也会被取消（文档标注 Preview，模型页面为 2026 年版本，**A**）： <https://ai.google.dev/gemini-api/docs/live-api/capabilities>。

**优势/边界**。 单一音频模型能学习语气、笑声、重叠语音和跨语言，减少 STT 与 TTS 的两个网络跳点；但模型与音色、文本可审计性、词级修正、厂商锁定绑定更深。工具结果、结构化 JSON、精确术语和受监管内容仍常需要服务端“控制平面”或二次文本 LLM。Realtime GA 的异步函数调用允许会话在工具未返回时继续讲话，但官方明确提示模型可能臆造不存在的函数结果，需由占位响应/服务器控制缓解（OpenAI 开发者说明，2025-09-12，**A**）：<https://developers.openai.com/blog/realtime-api>。

### 1.3 半级联（semi-cascaded）与双轨控制

常见做法是使用原生 S2S 负责听/说和快速回应，同时将 transcript/工具意图复制到外部文本 LLM、RAG 或策略服务；或者让级联 STT→文本 LLM→TTS 负责事实和工具，把一个小型音频模型负责 VAD、重叠检测、情绪和打断。该结构保留模块化审计，又能把确认、思考声和音频自然度放在低延迟轨道。LiveKit 明确提供“STT-LLM-TTS pipeline”和“realtime model”两套节点，并允许在 `on_user_turn_completed` 钩子中做 RAG、改写或取消生成（官方文档，**A**）：<https://docs.livekit.io/agents/logic/nodes/>。

### 1.4 全双工（full-duplex）与端到端开放模型

传统半双工把用户 turn 结束后才让模型讲话；全双工允许双方同时发声，要求模型持续编码音频、区分 backchannel（“嗯/对”）和真正抢话、在不确定时先投机生成并可回滚。Kyutai Moshi 是公开的 speech-text foundation model/full-duplex 框架：Mimi 流式 codec 编码用户和助手两条音频流，7B Temporal Transformer 建模时间依赖，Depth Transformer 建模同一帧 codebook；论文给出理论 160 ms、L4 实测约 200 ms 的模型端延迟（代码与论文，2024，**A**）： <https://github.com/kyutai-labs/moshi> · <https://arxiv.org/abs/2410.00037>。

Qwen2.5-Omni-7B 是开源权重的 Thinker–Talker 端到端多模态模型，可流式理解文本/图像/音频/视频并同时生成文本与语音；仓库建议用定制 vLLM 运行（技术报告和仓库，2025，**A**）： <https://github.com/QwenLM/Qwen2.5-Omni> · <https://arxiv.org/abs/2503.20215>。 但是“可流式生成”不等于部署后低首音延迟：同一 2026 工程论文在其环境中测得 Qwen2.5-Omni 原生 S2S 约 13 s 首音，而级联流式链路约 947 ms（**B，不能外推所有硬件/版本**）：<https://arxiv.org/abs/2603.05413>。因此当前路线是：研究和边缘设备继续推进端到端/全双工；生产工具型客服通常采用级联或半级联控制平面。

### 1.5 模型侧的组件差异

- **级联 STT**：声学前端把 PCM 转为 log-mel/特征，Conformer/Transducer 或 CTC/attention 解码为字词；流式模型保留 encoder cache，并发 interim 与 final。语言模型只看到文本，能直接复用现有文本 LLM、token cache、工具 schema。
- **级联 TTS**：文本先经 G2P/韵律或直接 text tokenizer，声学模型（AR/flow/diffusion）生成 mel/codec tokens，再由 vocoder 生成 PCM；流式 TTS 必须支持增量文本和可取消的声码器状态。
- **原生 S2S**：把音频压成离散 codec token（通常多 codebook、低帧率），在一个因果/流式 Transformer 中联合建模用户与助手 token；模型可以从声学 token 直接学韵律、笑声、重叠和停顿，但工具 JSON、精确文本和可追踪 token 边界较难。
- **半级联**：共享一个音频 encoder，同时输出文本语义 token 和声学 token（或先输出文本、再由小声学头合成）；可让文本路径承担检索/工具，声学路径承担响应速度。其工程难点是两条路径的时间对齐、取消后状态回滚和跨模态上下文压缩。

这解释了技术路线的分叉：端到端训练目标能直接优化“听懂后说得像人”，级联则能分别优化 WER、事实性和音质；在需要外部工具和审计的 agent 中，通常把端到端模型限制为会话/表达层，把决定性副作用留在文本控制平面。

## 2. 组件级技术与状态机

### 2.1 音频传输与前端

- **Transport**：浏览器低延迟优先 WebRTC（SRTP、jitter buffer、回声处理）；服务器和电话桥接常用 WebSocket/RTP/SIP。OpenAI Realtime 官方同时支持 WebRTC 与 WebSocket；Gemini Live 以双向 WebSocket 事件流为主（**A**）。
- **采样与编码**：Gemini Live 输入 raw PCM 16 kHz、输出 24 kHz；OpenAI 示例使用 24 kHz PCM，并可选 PCMU 供 SIP（**A**）。转码、帧长（通常 10–40 ms）和播放缓冲会直接影响首音和打断。
- **AEC/NS/AGC/隔离**：回声消除避免 TTS 被 STT 听回；降噪、自动增益和单说话人隔离先于 VAD/STT。LiveKit 的生产建议将 voice isolation/noise suppression 放在 turn detector 前，支持 ai-coustics、Krisp 等插件（**A**）：<https://docs.livekit.io/agents/logic/turns/tuning/>。

### 2.2 VAD、endpointing 与 turn-taking

VAD 只回答“现在有无语音”；endpointing 决定“这句话是否说完”；semantic turn detector 结合词义、停顿和上下文，避免用户思考停顿时被抢答。工程上要分开三个门：

1. **开始门**：连续语音帧超过阈值；
2. **结束门**：静音下限、最大等待、语义完成概率；
3. **打断门**：助手说话时，短促 backchannel 不应取消，持续/带词汇的 floor-taking 才取消。

**可替换的开源底座（组件级**）：Silero VAD 提供 MIT 许可、可在 CPU/ONNX/移动端运行的 VAD（仓库当前 v6.2.x，**A**）：<https://github.com/snakers4/silero-vad>；`faster-whisper` 用 CTranslate2 重实现 Whisper，仓库报告同精度最高约 4×速度/更低内存，并链接 Whisper-Streaming 实时封装（主分支，**A**）：<https://github.com/SYSTRAN/faster-whisper>；Kokoro-82M 是 Apache 权重的轻量 TTS（82M 参数，主仓库，**A**）：<https://github.com/hexgrad/kokoro>。这些组件本身不是完整 agent：仍需 transport、turn 状态机、LLM/tool 层和可回滚播放。

LiveKit 的当前参考配置是 endpointing 最小 0.5 s、最大 3 s；自适应 interruption 默认最少语音 0.5 s；可在 final transcript 确认前预先启动 LLM（`preemptive_generation`），可选预先启动 TTS 但会浪费被取消的计算（官方文档，抓取 2026-09-27，**A**）：<https://docs.livekit.io/agents/logic/turns/tuning/>。文档还明确建议在噪声或多人环境使用 voice isolation，并为 false interruption 保留恢复窗口。

Google Live 的语义是“VAD 触发打断即取消未发送生成并清空播放队列”；OpenAI Realtime 提供 `server_vad`（音量阈值/静音时长）和 `semantic_vad`（模型估计 turn 完成、较自然但可能更慢），`interrupt_response`/`create_response` 可分别关闭自动取消和自动回复（官方 API 参考，**A**）：<https://platform.openai.com/docs/api-reference/realtime>。

### 2.3 流式 STT、LLM、TTS 和投机生成

- **STT**：持续发音频，输出 interim/final；只有 final 或稳定前缀才应进入持久上下文。需要词汇偏置（人名、产品名）、语言检测、数字/日期规范化和说话人标记。
- **LLM**：文本增量一到句法安全边界就送 TTS；工具调用应采用结构化 schema，桥接短语（“我查一下”）和工具结果分开合成，防止工具延迟冻结整段音频。异步工具要携带 generation/session ID，过期结果不得写回会话。
- **TTS**：流式声码器首先输出 PCM；文本分段要避免在缩写、数字或标点中间切开。首包 TTS 延迟（TTFB）与持续实时系数（audio duration / synthesis duration）都要记录。
- **投机/预取**：在 final transcript 或 turn detector 尚未确定时先生成候选文本/PCM；若后续 transcript 发生词汇变化，丢弃候选。必须使用 generation ID、取消屏障、播放位置和“已听到范围”确认，防止已取消音频进入历史。2026 Voice-Light 工程实现展示了这一控制思想和审计字段，但其三次单人麦克风会话不能当作普遍基准（**B**）：<https://arxiv.org/abs/2609.20995>。

### 2.4 打断（barge-in）与可回滚播放

播放队列分为“已发送/已听到”和“尚未播放”两段。真实打断时：停止/duck 当前音频，取消生成和工具（或标记工具结果过期），把助手消息截断到已播放文本，再把新用户音频作为新 turn；短暂噪声或 backchannel 则应在超时后恢复原回复。OpenAI WebRTC/SIP 服务端知道播放进度并自动截断；WebSocket 客户端必须自行汇报播放位置（**A**）：<https://developers.openai.com/api/docs/guides/realtime-conversations>。Gemini Live 在 `server_content.interrupted` 事件中通知客户端清空队列（**A**）：<https://ai.google.dev/gemini-api/docs/live-api/capabilities>。

### 2.5 工具、记忆、RAG 与安全控制平面

- **工具**：语音只应负责意图和确认；支付、改签、发短信等副作用工具在服务器执行，做 schema 校验、幂等键、权限/人工确认和超时。OpenAI 文档建议把 server-side controls 用于工具和会话控制；Realtime 支持 function calling，但异步结果必须防止模型在未返回前臆造。
- **记忆**：短期会话保留最近音频/转录和工具状态；跨会话只写经过用户同意的摘要、偏好和身份，原始声纹/录音单独加密和保留期限。RAG 应在 turn 完成钩子中注入，且不把检索噪声永久写入历史（LiveKit 钩子示例，**A**）。
- **安全**：浏览器用 ephemeral token，不暴露主 API key；每个用户使用稳定、不可逆的 safety identifier；语音克隆需授权和水印/披露；转录和工具参数做 PII 脱敏、prompt-injection 检测、审计与速率/费用上限。OpenAI Realtime 入门文档明确要求服务端签发临时密钥，并建议发送哈希用户 ID 作为 `OpenAI-Safety-Identifier`（**A**）：<https://developers.openai.com/api/docs/guides/realtime>。

## 3. 延迟、成本与可比指标

### 3.1 延迟预算

用户真正感知的是 **TTFAB/TTFA**：用户停止说话到耳朵听到助手首个可播放音频帧，而不是某个 API 的 TTFB。可把一轮级联延迟近似写为：

`TTFAB = endpointing + STT-final + (网络/排队) + LLM-TTFT + TTS-TTFB + 播放缓冲`。

流式时 STT、LLM、TTS 三段可重叠；预先生成可把 endpointing 和 LLM/TTS 部分隐藏，但会增加取消浪费率。LiveKit 的公开指标定义了每组件 `ttfb`、每轮 `end_of_utterance_delay + llm.ttft + tts.ttfb`，并建议同时记录会话 token/时长（官方 observability 文档，**A**）：<https://docs.livekit.io/testing/observability/data/>。独立 OpenBenchmarks 的定义从实际双通道电话录音找“来话结束”和“首个可听到字节”，而不是信任平台时间戳；其仓库、方法和 2026 结果可复核（**B**）：<https://github.com/openbenchmarks-labs/voice-agent-latency> · <https://openbenchmarks.com/voice-agent-latency>。

### 3.2 应同时报告的体验指标

1. **TTFAB/TTFA p50/p95/p99**（从真实播放计算）；
2. **yield latency**（用户抢话到助手停止的时间）、barge-in 成功率、误打断率、backchannel 恢复率；
3. **turn endpoint 错误**：premature cutoff、过长等待、未响应；
4. **ASR WER/实体槽位准确率**，多语言/噪声/口音分桶；
5. **实时系数、音频断裂/丢帧、首包/持续 TTS 速度**；
6. **任务成功率、工具参数正确率、事实性和安全拒答**；
7. **单位有效通话成本**：STT 音频分钟、LLM input/output token、TTS 字符/音频 token、电话分钟、GPU 利用率和取消浪费。

2026 年 Full-Duplex-Bench-v3 将真实人类不流畅语音与多步工具调用结合，分别测工具 Pass\@1、打断规避和延迟；其摘要报告 GPT-Realtime 在该版本领先工具成功率/打断规避，而级联基线 turn-take 高但延迟最高。这是特定测试集，不是所有场景排名（论文，**B**）：<https://arxiv.org/abs/2604.04847>。`τ`-Voice 进一步把 response latency、yield latency、打断率和真实噪声/口音纳入统一评测（论文，2026，**B**）：<https://arxiv.org/abs/2603.13686>。

### 3.3 成本权衡

级联可为简单意图路由到小模型、对长上下文启用缓存、只在需要时调用昂贵 TTS；但三家供应商的最低消费和网络出站费用会叠加。原生 S2S 减少 API hops，却通常按音频 token/持续会话计费，且上下文每轮增长；异步工具会在等待期间继续消耗音频 token。自托管端到端模型省 API 费但要常驻 GPU、音频 codec 和运维；边缘 MLX/Rust 版本省网络和隐私，受限于设备热功耗与模型大小。任何“每分钟成本”都必须注明音频采样、对话占空比、缓存命中率、并发和取消率。

## 4. 与 coding agent 的技术差异

| 维度 | Voice agent | Coding agent |
| - | - | - |
| 输入形态 | 连续音频帧、噪声、口音、重叠语音；边界不确定，需 VAD/turn detector | 离散文本/文件/终端输出；边界由消息或命令确定 |
| 输出约束 | 已播放声音不可完全撤回，抢话要及时 duck/cancel/截断；韵律和可听懂度同样重要 | 文件 patch/命令可在执行前审查，失败可回滚；通常允许秒级甚至分钟级思考 |
| 主状态 | 实时 Session、播放时钟、generation ID、短期对话；跨会话记忆需摘要和同意 | 仓库/分支/工作树、任务图、测试结果和长时运行进程是持久真相 |
| 工具形态 | 日历、CRM、支付、电话转接等副作用 API；需幂等、确认和超时，工具结果不能污染正在播放的音频 | shell、编辑器、编译器、测试、浏览器；沙箱、权限和 diff 审查优先，工具可运行很久 |
| 质量指标 | TTFAB p95、yield/barge-in、WER/槽位、自然度、工具成功率、安全 | patch 正确率、测试通过率、回归/安全、任务完成时间、token 与工具成本 |
| 评估闭环 | 真实/模拟音频 + 中断/回声/噪声；必须区分“听见”与“转录正确” | 可复现代码仓库、命令日志、测试和人工 review；文本轨迹可重放 |
| 安全边界 | 临时凭证、录音/声纹保留、合成声音授权、实时内容审核 | 文件/网络/密钥权限、沙箱、审批、分支隔离和供应链安全 |

两者可以共享 LLM、RAG、MCP 和工作流，但 voice 的核心控制器是**音频时间轴和可回滚播放**；coding agent 的核心控制器是**可审查的工作区状态和长时工具循环**。把 coding agent 直接“加一层 TTS”会丢失 endpointing、重叠、回声、音频取消与声学安全；把 voice agent 按代码 agent 的整段响应方式运行又会产生明显死寂。

## 5. 2026–2028 技术路线判断

1. **生产主线：流式级联 + 音频控制器**。 在客服、金融、医疗等可审计场景，STT/LLM/TTS 的可替换性、工具 schema 和策略隔离仍比端到端的自然度更重要；继续投入语义 endpointing、投机生成、TTS 可取消和跨供应商观测。
2. **体验主线：原生 S2S + 服务端控制平面**。 OpenAI Realtime、Gemini Live 等闭源模型把低延迟、情绪和多语言做到 API 层；应用应把授权工具、RAG、记忆、审计放在服务器，不让模型直接拥有副作用权限。
3. **融合路线：半级联和双轨**。 原生模型负责连续听说，文本模型负责复杂推理/检索/结构化工具；或级联主链配合小型全双工 turn 模型处理重叠和回声。该路线可按任务把快速“嗯/我查一下”与可信最终答案分离。
4. **开放路线：全双工 codec + 轻量 turn model**。 Moshi、Qwen Omni 证明端到端和流式音频 token 可开源；未来瓶颈会从“能否生成音频”转向 causal turn-taking、工具协议、上下文压缩、单卡吞吐和可校准评测。当前开放 S2S 的首音/工具可靠性仍需逐版本实测，不能据理论延迟宣传替代生产测量。
5. **边缘与多模态**。 端侧 VAD/AEC/STT/TTS 可保证离线唤醒和隐私；云端 S2S/LLM 做复杂任务。摄像头、屏幕共享和实时翻译会让 voice agent 变成 audio-video agent，但每增加模态都要单独计费、缓存和权限。
6. **评测与治理成为护城河**。 采用真实电话录音、噪声/口音、自然 backchannel、工具链和 p95/p99 尾延迟；同时公开取消音频是否进入历史、工具是否在打断后继续执行、PII/声纹删除和模型版本。单报平均 TTFB 或干净文本成功率的产品比较会越来越失真。

## 6. 关键来源（直接 URL、版本/日期与证据等级）

- OpenAI Realtime 入门/GA 接口（当前文档，2026-09-27 抓取，**A**）：<https://developers.openai.com/api/docs/guides/realtime>
- OpenAI Realtime 会话、截断与 WebRTC/WebSocket（当前文档，**A**）：<https://developers.openai.com/api/docs/guides/realtime-conversations>
- OpenAI Realtime API Reference（server/semantic VAD 参数，当前文档，**A**）：<https://platform.openai.com/docs/api-reference/realtime>
- OpenAI Realtime 开发者说明（GA、异步函数调用，2025-09-12，**A**）：<https://developers.openai.com/blog/realtime-api>
- Google Gemini Live API capabilities（Preview；Gemini 3.8 Live/3.1 Flash Live，2026 文档，**A**）：<https://ai.google.dev/gemini-api/docs/live-api/capabilities>
- LiveKit pipeline nodes/hooks（当前文档，**A**）：<https://docs.livekit.io/agents/logic/nodes/>
- LiveKit turn-taking tuning（当前文档，含 0.5–3 s endpointing、adaptive interruption、preemptive generation，**A**）：<https://docs.livekit.io/agents/logic/turns/tuning/>
- LiveKit observability metrics（当前文档，定义 per-turn latency 与 TTS TTFB，**A**）：<https://docs.livekit.io/testing/observability/data/>
- Pipecat 开源框架仓库（主分支，BSD-2-Clause，当前，**A**）：<https://github.com/pipecat-ai/pipecat>
- Kyutai Moshi 仓库/论文（2024；MIT/Apache 代码、CC-BY 权重，**A**）：<https://github.com/kyutai-labs/moshi> · <https://arxiv.org/abs/2410.00037>
- Qwen2.5-Omni 仓库/技术报告（2025，7B Thinker–Talker，**A**）：<https://github.com/QwenLM/Qwen2.5-Omni> · <https://arxiv.org/abs/2503.20215>
- Building Enterprise Realtime Voice Agents from Scratch（2026，级联 947 ms vs Qwen Omni 约 13 s 案例，**B**）：<https://arxiv.org/abs/2603.05413>
- Voice-Light full-duplex cascaded agent（2026，投机生成/取消控制及受限实测，**B**）：<https://arxiv.org/abs/2609.20995>
- Full-Duplex-Bench-v3（2026，真实不流畅语音+多步工具，**B**）：<https://arxiv.org/abs/2604.04847>
- τ-Voice benchmark（2026，response/yield latency 与全双工评估，**B**）：<https://arxiv.org/abs/2603.13686>
- OpenBenchmarks Voice Agent Latency（2026，双通道电话录音测 TTFAB，代码/数据，**B**）：<https://github.com/openbenchmarks-labs/voice-agent-latency> · <https://openbenchmarks.com/voice-agent-latency>

## 7. 过时路线与版本筛选

- OpenAI 文档已将 Realtime beta 接口标为 2026-05-12 移除，并将 `gpt-4o-realtime-preview` 系列标为 2026-05-07 下线、迁移到 `gpt-realtime-1.5`；因此本文引用 GA 文档，不把旧 beta 事件格式或 preview 性能当作当前能力（官方 deprecations，当前页，**A**）：<https://developers.openai.com/api/docs/deprecations>。
- Gemini Live 文档把 `gemini-3.1 Flash Live Preview` 标作 legacy preview，推荐迁移到当前 Live 模型；本文只用其 VAD/工具语义作接口证据，并在结论中标注 Preview。
- 社区“某模型固定 <500 ms”或一次 demo 的端到端数字，如果没有录音、版本、网络、取消率和 p95，就降为 C 级问题线索，不用于路线排名。

## 8. 本稿链接核验记录

2026-09-27 用 HEAD 请求核对本稿列出的 23 个直接 URL：21 个返回 HTTP 200；OpenAI API Reference 返回 403（官方文档存在访问策略，web 阅读器可读取）；arXiv Moshi 页面偶发 TLS `UNEXPECTED_EOF`（web 阅读器已成功读取，建议读者浏览器重试）。这些状态码只证明链接可达，不替代对论文/文档内容的版本核对。
