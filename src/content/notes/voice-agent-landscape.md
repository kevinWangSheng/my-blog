---
title: "Voice agent 产品与技术版图（截至 2026-09-27）"
summary: "Voice agent 的产品、平台、开源项目与组件级技术路线，只收可从官方文档、GitHub、论文或厂商公告复核的项目。"
publishedAt: "2026-09-27T12:00:00-08:00"
category: "长文"
tags: ["agents","voice","research"]
parent: voice-agent-2026
---
> 子报告：产品/平台/开源项目与组件级技术路线。本文只把可从官方文档、官方 GitHub、论文或厂商公告复核的项目列入主表；X、Reddit、YouTube 仅作为采用信号或问题线索，不作为产品能力的唯一证据。
>
> **证据等级**：A = 官方 API/文档/源码/论文；B = 官方博客/发布视频或官方仓库 issue；C = 社区讨论（用于发现问题，不单独支撑关键能力）。日期是页面给出的发布日期/版本；没有发布日期的实时文档记“页面于 2026-09-27 复核”。“过时风险”表示 API/模型会被替换、预览状态或项目维护不确定性，不是对产品价值的判断。

## 1. 先统一“voice agent”边界

Voice agent 是一个持续的、低延迟的语音交互会话：输入不是一次上传的音频文件，而是用户不断产生的流式语音；系统要在说话、停顿、插话、工具调用、转人工和会话结束之间保持状态。生产系统至少包含：

```
麦克风/电话 RTP
  -> 音频前端（采样率、编解码、AEC/降噪、VAD）
  -> 端点/轮次模型（谁在说、何时结束、是否允许 barge-in）
  -> 语音理解（ASR 或原生音频编码器）
  -> agent runtime（会话状态、LLM、工具/RAG/记忆、策略/转人工）
  -> 语音生成（TTS 或原生音频解码器）
  -> WebRTC/WebSocket/SIP/电话网播放
```

“语音聊天”只有问答；“voice agent”还要在通话中调用业务工具、保持上下文、控制电话、记录可审计轨迹并处理失败恢复。模型是否直接生成音频与 agent 是否能完成任务是两个正交维度：原生 speech-to-speech 模型并不自动拥有工具、权限、业务状态或电话网能力。

## 2. 当前实际存在的四条技术路线

### 2.1 串联 STT → LLM/agent → TTS（生产默认）

客户端持续上传 PCM/Opus 或电话 μ-law；流式 ASR 输出 partial/final transcript；端点检测确认一轮后，LLM 以流式文本和工具调用响应；TTS 按句子/短 token 流式合成，播放器可在完整回答前开始播放。VAD、endpointing、interruption 和音频队列通常由 runtime 负责。

- **优点**：每层可替换、文字 transcript 可审计、工具调用和 JSON/schema 输出成熟、容易做领域词和合规隔离。
- **代价**：多次网络/队列 hop，误差会级联；ASR 先把语气和副语言信息压成文字；端点过早/过晚会让体验变成“抢话”或长等待。
- **可核验基线**：LiveKit 把这种模式列为生产默认，强调“每层可换、全文本链路可观察”；Vapi 明确把 transcriber、model、voice 作为可替换三模块，并建议在每层 50–100ms 级流式传输；2026 年企业教程实测 cascaded streaming 的 P50 首音约 947ms（最好 729ms），说明“实时”主要靠流水线而不只靠某个模型。[LiveKit pipeline types](https://docs.livekit.io/agents/models/pipelines/)（页面 2026-09-27 复核，A）；[Vapi Core Models](https://docs.vapi.ai/quickstart)（页面 2026-09-27 复核，A）；[arXiv:2603.05413](https://arxiv.org/abs/2603.05413)（2026，A）。

### 2.2 原生 speech-to-speech / realtime model

模型从连续音频（有时也有图像/文本）直接生成音频，内部完成声学编码、语义推理和声学解码；会话一般通过持久 WebSocket/WebRTC/SIP 连接。模型可在音频中保留停顿、音调、笑声等副语言信号，天然支持更平滑的全双工和 barge-in。

- **优点**：少一层显式转码，首音延迟和情感/韵律通常更好；模型可同时看屏幕/图像和听声音。
- **代价**：推理与供应商绑定，文字中间态、审计、精确脚本、确定性工具调用和 provider 切换较难；长会话 token/连接寿命、实时模型的工具调用语义需要额外设计。
- **可核验例子**：OpenAI `gpt-realtime`（GA 2025-08-28）支持音频/文本输入输出、WebRTC/WebSocket/SIP；GA 增加异步 function calling、MCP、音频 token→文本、图像输入和 trace。[OpenAI Realtime API reference](https://platform.openai.com/docs/api-reference/realtime)（A）；[OpenAI Developer notes, 2025-08-28 GA](https://developers.openai.com/blog/realtime-api)（B）；[GPT-Realtime model page](https://developers.openai.com/api/docs/models/gpt-realtime)（模型快照 `gpt-realtime-2025-08-28`，页面 2026-09-27 复核，A）。
- Google Gemini Live API 的原生音频模式在 Vertex AI 于 2025-12-12 GA（当时为 Gemini 2.5 Flash Native Audio），截至复核文档已列 `gemini-3.8-live`、Extended Thinking 和 `gemini-3.1 Flash Live Preview`；具备 affective dialog、proactive audio、工具调用和会话恢复，但 AI Studio 文档仍标注 Live API 为 preview，模型别名会变化。[Vertex GA announcement, 2025-12-12](https://cloud.google.com/blog/topics/developers-practitioners/how-to-use-gemini-live-api-native-audio-in-vertex-ai)（B）；[Gemini Live capabilities](https://ai.google.dev/gemini-api/docs/live-api/capabilities)（页面 2026-09-27 复核，A）；[Gemini Enterprise Live session limits](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/live-api/start-manage-session)（A）。
- Amazon Nova 2 Sonic（Bedrock，文档示例模型 `amazon.nova-2-sonic-v1:0`）使用 `InvokeModelWithBidirectionalStream`，16kHz mono 输入/24kHz 输出；官方示例有 8 分钟连接限制和续接模式。[Nova 2 Sonic getting started](https://docs.aws.amazon.com/nova/latest/nova2-userguide/sonic-getting-started.html)（页面 2026-09-27 复核，A）；[Nova bidirectional API](https://docs.aws.amazon.com/nova/latest/userguide/speech-bidirection.html)（A）。
- Azure Voice Live API（API version `2026-04-10`）在 Foundry 资源上提供与 Azure OpenAI Realtime 类似的 WebSocket 事件，推荐客户端使用 WebRTC；可选 `gpt-realtime` 等模型。Azure Speech 资源不支持 Foundry Agent Service 集成和 BYOM，属于有边界的托管路线。[Microsoft Voice Live how-to](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live-how-to)（API 2026-04-10，页面 2026-09-27 复核，A）。

### 2.3 Half-cascade（原生理解 + 独立 TTS）

实时模型负责听、理解、轮次和工具决策，输出文本或 speech intent；专用 TTS 负责最终音频。这样保留 prosody-aware comprehension，又能锁定品牌音色、可控发音和脚本。LiveKit 把它作为独立路线，指出供应商并非都支持 text-only 输出。[LiveKit half-cascade](https://docs.livekit.io/agents/models/pipelines/)（A）。

### 2.4 Telephony relay（电话平台托管 STT/TTS，应用只处理文本事件）

Twilio ConversationRelay、某些 CPaaS 产品让电话 RTP、ASR、TTS、打断和 DTMF 在平台内完成，应用通过 WebSocket 收到结构化 transcript，流式返回 text/play token。它不是原生 S2S：业务 LLM 仍是应用侧，平台负责语音边界与电话协议。

- Twilio `<ConversationRelay>` 通过 TwiML `<Connect>` 建立 WebSocket；Twilio 处理 STT/TTS，应用处理对话逻辑；当前文档列 Deepgram Nova2、Google Speech/Google TTS、Amazon Polly 等可选供应商，并支持 DTMF、PCI/HIPAA 配置约束。[ConversationRelay](https://www.twilio.com/docs/voice/conversationrelay)；[WebSocket message protocol](https://www.twilio.com/docs/voice/conversationrelay/websocket-messages)；[TwiML reference](https://www.twilio.com/docs/voice/twiml/connect/conversationrelay)（页面 2026-09-27 复核，A）。
- 这种路线适合已有电话号、录音、呼叫路由、合规与客服系统的企业；代价是音频层和底层模型被平台抽象，若要完全自定义 barge-in 或原生多模态模型，需要转到 media streams/WebRTC 或自建 runtime。

## 3. 组件级工程清单（产品比较时不能只看“是否支持语音”）

| 层 | 关键组件 | 目前成熟做法 | 主要差异/风险 |
| - | - | - | - |
| 传输 | WebRTC、WebSocket、SIP/RTP、电话 CPaaS | WebRTC 低延迟双向媒体；WebSocket 传音频和事件；SIP 接 PBX/运营商 | WebRTC 需 TURN/NAT、浏览器权限；SIP 需 codec/DTMF/录音/转接；长 WebSocket 要续接 |
| 音频前端 | PCM/Opus/μ-law、重采样、AEC、降噪、回声/扬声器泄漏 | 浏览器 AudioWorklet；电话 G.711；服务端 audio queue | 采样率/声道不匹配会造成音调、断裂；回声和双讲误触发 VAD |
| VAD/端点 | server/client VAD、endpointing、turn detector | 静音阈值 + learned turn detector；proactive audio | 过早 endpoint 破坏完整实体；过晚 endpoint 增加首音延迟 |
| 打断 | barge-in、cancel、truncate、播放队列清理 | Realtime 事件 `response.cancel`/truncate；串联 TTS 逐 chunk 可丢弃 | 必须同时停止合成、播放和未完成工具结果，否则“幽灵语音”继续播 |
| ASR | streaming ASR、partial/final、语言/口音/领域词、diarization | Deepgram Nova/Flux、AssemblyAI Universal、Speechmatics、Whisper/faster-whisper | partial transcript 不能直接当确定输入；数字、姓名、代码、医疗词要 keyterm/后校正 |
| 语义/LLM | 流式 token、function calling、结构化输出、MCP、并发/异步工具 | OpenAI/Anthropic/Google 等文本 LLM，或原生 realtime | 语音模型通常受 context、工具并发、审计和 deterministic output 限制；异步工具需占位语句和权限策略 |
| Agent runtime | 状态机/工作流、handoff、任务/子 agent、重试、超时、取消 | LiveKit AgentSession、Pipecat frame pipeline、Vapi Assistants/Squads、ElevenAgents Workflows | 需要把“说话回合”与“业务事务”分离；工具幂等和重复调用是生产风险 |
| 知识/记忆 | RAG、结构化业务 API、短期 transcript、跨会话 profile | 向量检索 + metadata；CRM/日历/订单工具；摘要压缩 | RAG 召回延迟；音频未必适合全量嵌入；隐私、保留期、租户隔离 |
| TTS | streaming TTS、voice clone、SSML/发音、情感/语言切换 | ElevenLabs、Cartesia Sonic、Deepgram Aura、Azure TTS、开源 Orpheus/CosyVoice | 需要首 byte 快、chunk 可取消、音色授权和水印/滥用控制 |
| 电话控制 | 号码、呼入/呼出、SIP trunk、转人工、IVR/DTMF、录音 | Twilio、Retell/Vapi、LiveKit SIP、ElevenLabs SIP | 合规、主叫号码信誉、录音同意、地域数据和拨号法规不能由模型决定 |
| 可观察/评测 | event trace、per-stage latency、成本、转人工、成功率、录音/文本审计 | Realtime trace、ElevenAgents eval/analytics、AssemblyAI session_id、Pipecat/LiveKit logs | 只测 TTFT 不够；应测首音、完整回应、打断恢复、工具成功、业务 outcome、ASR 词错率 |

## 4. 闭源/商业托管版图

“闭源”表示核心服务/模型不能在本地完整部署；很多平台允许自带 LLM 或开放 SDK，但它们的会话编排、turn model、语音权重或电话基础设施仍是托管的。

| 产品/厂商 | 状态（截至复核） | 技术路线与组件 | 适合场景 | 证据/版本 | 过时风险 |
| - | - | - | - | - | - |
| **OpenAI Realtime API / `gpt-realtime`** | 闭源模型、托管 API | 原生音频/文本 I/O；WebRTC/WebSocket/SIP；工具调用、MCP、异步 function calling、图像输入、session trace；可用 GA snapshot `gpt-realtime-2025-08-28` | 通用语音助手、多模态客服、电话 agent | [API reference](https://platform.openai.com/docs/api-reference/realtime)；[GA notes](https://developers.openai.com/blog/realtime-api)，2025-08-28，A/B | snapshot 会弃用；模型能力强但中间 transcript/精确脚本和成本需单独评估 |
| **Google Gemini Live API / Vertex AI** | 闭源、Google AI Studio/Vertex 托管 | 原生 native-audio，多模态音频+图像+文本；WebSocket；工具/搜索/代码执行；affective dialog、proactive audio、thinking；Vertex GA 2025-12-12，当期为 Gemini 2.5 Flash Native Audio；AI Studio 文档当前仍 preview | 视觉+语音助手、支持、教育、现场协作 | [Live capabilities](https://ai.google.dev/gemini-api/docs/live-api/capabilities)；[Vertex GA](https://cloud.google.com/blog/topics/developers-practitioners/how-to-use-gemini-live-api-native-audio-in-vertex-ai)，A/B | 文档中的 `gemini-3.8-live` 等别名和会话限制会变；连接约 10 分钟/音频上下文限制需做 resume |
| **Microsoft Azure Voice Live / Azure OpenAI Realtime** | 闭源、Azure Foundry 托管 | Voice Live WebSocket 复用 Realtime 事件；WebRTC；Azure Speech TTS、`gpt-realtime` 等；Foundry Agent Service 集成；API `2026-04-10` | 企业合规、Microsoft/Azure 现有身份和数据边界 | [Voice Live how-to](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live-how-to)，A，2026-04-10 | Azure Speech 资源不支持 BYOM/Foundry Agent Service；区域与模型可用性需验证 |
| **Amazon Nova 2 Sonic / Bedrock** | 闭源、AWS 托管 | Bedrock `InvokeModelWithBidirectionalStream`；16kHz 输入/24kHz 输出；原生 speech-to-speech，SigV4；工具/RAG 要由 Bedrock 应用层组合 | AWS 内部客服、联络中心、受 IAM/VPC 约束的 agent | [Getting started](https://docs.aws.amazon.com/nova/latest/nova2-userguide/sonic-getting-started.html)，模型 `amazon.nova-2-sonic-v1:0`，A | 官方样例连接限制 8 分钟；Nova 1 与 Nova 2 文档并存，必须锁模型 ID |
| **Deepgram Voice Agent API** | 闭源托管，但可 BYO LLM/TTS | 单 WebSocket；默认/托管 STT（Nova/Flux）、LLM orchestration、TTS（Aura/Flux），endpointing、barge-in、function calling、多 agent handoff；可带第三方 TTS/LLM | 电话和 Web 低延迟、需保留模型选择/地区端点的企业 | [Getting started](https://developers.deepgram.com/docs/voice-agent)；[Configure](https://developers.deepgram.com/docs/configure-voice-agent)；[GA architecture](https://deepgram.com/voice-agent-api-generally-available)，GA 2025-06-16，A/B | 宣传中的 $4.50/hr 和 VAQI 属厂商口径；会话自动 2h 关闭，需 replay context |
| **AssemblyAI Voice Agent API** | 闭源托管 | 单 WebSocket speech-in/speech-out；内部为 Voice Focus 降噪、Universal-3/3.5 Pro ASR+understanding、turn detection、interruption、agent reasoning、TTS；工具调用、临时 token、session resume | 快速浏览器/电话 agent、已有 AssemblyAI STT 团队 | [Voice Agent API](https://www.assemblyai.com/docs/voice-agents/voice-agent-api)；[API overview](https://www.assemblyai.com/docs/voice-agents/voice-agent-api/overview)；2025–2026 文档，A | 供应商全托管，想换特定 LLM/TTS 时要回到 streaming STT + 自建 runtime；定价/模型名在变 |
| **ElevenLabs ElevenAgents（原 Conversational AI**） | 闭源托管；SDK/CLI/MCP 可编程 | 4 核心：fine-tuned ASR、可选 LLM/BYO LLM、低延迟 TTS（5k+ voices/70+ languages）、proprietary turn-taking；RAG KB、tools、Workflows、telephony/SIP/Twilio、evals/analytics、agent versioning | 语音质量/品牌声音优先的客服、内容、网站/移动/电话 | [Overview/architecture](https://elevenlabs.io/docs/eleven-agents/overview)；[Quickstart](https://elevenlabs.io/docs/eleven-agents/quickstart)；官方发布视频 2024-12-03，A/B | 核心编排和 turn model 不可自托管；voice clone 授权和跨语言质量需要单独验证 |
| **Vapi** | 闭源托管编排层，模型可选 | `transcriber → model → voice` 三模块可换（OpenAI、Anthropic、Google、Deepgram、ElevenLabs、PlayHT 等）；流式音频、电话/Web、工具、Assistants 与多 agent Squads、结构化输出；平台优化扩缩容/延迟 | 需要快速接电话、换供应商、团队不想维护媒体层 | [Introduction](https://docs.vapi.ai/quickstart/introduction)；[Core Models](https://docs.vapi.ai/quickstart)，页面当前声明 sub-600ms，A | “<500–700ms”是目标而非保证；多供应商组合的故障、数据流和计费要实际压测 |
| **Retell AI** | 闭源托管电话/网页 voice runtime | Retell 处理电话、STT/TTS、打断、分析；Custom LLM 通过 WebSocket 接收 transcript/interrupt/call metadata，流式回文本；支持 IVR/DTMF、SIP、CRM/知识库、WebRTC widget | 呼叫中心、预约/销售、需要电话号与业务 CRM 快速落地 | [Custom LLM](https://www.retellai.com/integrations/custom-llm)；[IVR navigation](https://docs.retellai.com/knowledge/audio-basics)；[Widget](https://docs.retellai.com/deploy/chat-widget)，页面 2026-09-27 复核，A | 历史 API/Audio WebSocket 有弃用记录；以 changelog 和当前 docs 为准；电话侧 SIP BYE/codec 等社区反馈是 C 级线索 |
| **Hume EVI 3 / EVI 4-mini** | 闭源托管、情绪/表达建模特色 | WebSocket `wss://api.hume.ai/v0/evi/chat`；分析音调、节奏、音色等 vocal expression，由 speech-language model 决定文字和声音；Voice library/clone、tools、config、chat history；文档列 EVI 3 English、EVI 4-mini 多语言、30 分钟会话上限 | 心理/教练、陪伴、客户安抚、AR/游戏/机器人 | [EVI overview](https://dev.hume.ai/docs/speech-to-speech-evi/overview)；[WebSocket API](https://dev.hume.ai/reference/speech-to-speech-evi/chat)，A | 情绪识别不等于可靠心理判断；会话上限/语言和模型版本变化；医疗用途需额外验证 |
| **Twilio ConversationRelay** | 闭源 CPaaS/电话层，不是完整 LLM | TwiML `<ConversationRelay>` + WebSocket；Twilio 做语音识别、TTS、轮次与电话媒体，应用回传 text/play token；可选 Deepgram/Google/Amazon 等语音供应商、DTMF、转接、合规 | 已有 Twilio 号码、呼叫中心、PCI/HIPAA 需要电话基础设施 | [ConversationRelay](https://www.twilio.com/docs/voice/conversationrelay)；[Message protocol](https://www.twilio.com/docs/voice/conversationrelay/websocket-messages)，GA 相关公告 2025-05-14，A/B | 仅语音 relay；要自定义原生 S2S、音频特征或本地模型需换架构；provider 默认值曾变化 |
| **Cartesia Sonic/Ink** | 闭源模型 API（语音组件，不是完整 agent runtime） | Sonic 3.5 流式 TTS/voice clone，官方称首 byte 约 90ms；Ink 2 流式 STT + native turn detection；通常与 LiveKit/Pipecat/Vapi/自建 LLM 组合 | 对首音/表现力要求高的 TTS/STT 层、实时 avatar | [Cartesia docs](https://docs.cartesia.ai/get-started/overview)；页面当前列 Sonic 3.5/Ink 2，A | 供应商首 byte 是基准条件下指标；不能当完整 agent 能力；模型版本（Sonic 2/3.5）更替快 |
| **Speechmatics Flow** | 闭源托管/可部署 speech API | Flow 提供面向 voice agent 的 turn-based STT，另有 TTS、SDK 和云/自托管/GPU/Kubernetes 部署；常与自建 LLM/runtime 组合 | 多语言/口音、企业私有部署 | [Speechmatics docs](https://docs.speechmatics.com/)；[Flow Python SDK](https://docs.speechmatics.com/sdk/flow-python-sdk)，A | 主要是 speech layer，不应与完整 agent 平台混淆；Flow API/SDK 页面更新时间不一致 |

### 4.1 不应混淆的商业产品类别

- **模型 API**：OpenAI Realtime、Gemini Live、Nova Sonic 直接给原生音频会话；需要自行做业务 agent、权限、RAG、观测。
- **语音基础设施/编排**：LiveKit Cloud、Pipecat Cloud、Vapi、Retell、ElevenAgents、Deepgram/AssemblyAI Voice Agent 负责部分或全部 runtime。
- **电话/CPaaS relay**：Twilio ConversationRelay 解决号码、SIP、录音、媒体与 TTS/ASR relay，业务逻辑仍在应用侧。
- **语音组件供应商**：Cartesia、ElevenLabs TTS、Deepgram/AssemblyAI/Speechmatics STT；仅有 STT/TTS 并不等于能处理工具、交易一致性或人工转接。

## 5. 开源与开放权重版图

开放要拆成三层看：**框架代码**、**模型权重**、**托管服务**。仓库 Apache/MIT 不代表每个权重、训练数据或商用条款都开放；反过来，开放权重模型也需要自建 GPU、媒体服务器、VAD、工具和评测。

### 5.1 开源 agent runtime / 媒体层

| 项目 | 开放状态与组件 | 证据/版本 | 主要限制与过时风险 |
| - | - | - | - |
| **LiveKit Agents + LiveKit Server** | Agents/Server Apache-2.0；Go WebRTC SFU + Python/Node SDK；AgentSession 支持 STT-LLM-TTS、realtime、half-cascade；turn detector、interrupt、tool、handoff、telephony/SIP、MCP、测试；可 self-host 或 LiveKit Cloud | [LiveKit Agents GitHub](https://github.com/livekit/agents)（仓库当前 README，Apache-2.0，A）；[Server GitHub](https://github.com/livekit/livekit)（Go/Pion SFU，A）；[Docs](https://docs.livekit.io/agents/) | 自托管只解决 transport/runtime，仍需模型/电话/监控；插件随供应商 API 变化；“Cloud inference/observability”是商业增值 |
| **Pipecat** | Daily 维护的 BSD-2-Clause Python 框架；frame-based pipeline，transport WebRTC/WebSocket/电话，STT/LLM/TTS/vision/audio processors 可插拔；Pipecat Flows、multi-agent handoff/fan-out、客户端 SDK、Cloud/Enterprise | [GitHub](https://github.com/pipecat-ai/pipecat)（当前 README，BSD-2-Clause，A）；[Docs index](https://github.com/pipecat-ai/docs/blob/main/llms.txt)（2026-09-26 更新，A） | 供应商适配器和 pipeline 组装需要工程能力；Pipecat Cloud 是托管层，非开源核心的一部分 |
| **Vocode Core** | 开源模块库；实时 streaming；电话呼入/呼出、Zoom；集成 transcription、LLM、TTS；适合 Python 快速原型 | [GitHub](https://github.com/vocodedev/vocode-core)（当前 README，A） | README 明确在寻找社区维护者，维护活跃度和 API 稳定性低于 LiveKit/Pipecat；生产采用前应检查最近 commit/release |
| **Hugging Face `speech-to-speech`** | 端到端可本地运行的模块化参考服务器：VAD→STT→LLM→TTS；OpenAI Realtime event set over WebSocket/WebRTC；LLM OpenAI-compatible，可接 vLLM/llama.cpp；记录每段 STT/LLM/首个 TTS/总延迟 | [GitHub](https://github.com/huggingface/speech-to-speech)（当前 README，A） | 参考实现/测试子集，不声称完全兼容 OpenAI；需自行运维模型、GPU、部署、电话与合规 |

### 5.2 开放权重或源码级 speech-to-speech / audio LLM

| 项目 | 组件与路线 | 版本/日期、证据 | 真实可用性与风险 |
| - | - | - | - |
| **Kyutai Moshi** | 全双工 speech-text foundation model；Mimi neural codec + Moshi 语音/文本 token，Python/Rust/MLX；论文目标理论延迟 160ms、实测约 200ms；MIT Python/Apache Rust（仓库说明） | [Paper](https://arxiv.org/abs/2410.00037)（2024-09，A）；[GitHub](https://github.com/kyutai-labs/moshi)（A） | 研究级本地 S2S，工具/电话/企业权限仍需外围 agent runtime；硬件、语言和维护版本需先实测 |
| **Ultravox** | Fixie 的 audio projector 把音频直接投影到任意 open-weight LLM；当前 README 仍是“输入音频、输出 streaming text”，未来才计划 speech tokens + vocoder；默认 Llama 3.3 70B、另有 8B；另有托管 Ultravox Realtime | [GitHub](https://github.com/fixie-ai/ultravox)（README 列 0.7 于 2025-12，A）；[Ultravox Realtime](https://docs.ultravox.ai/) | 它当前开源仓库核心更像 audio→text/LLM，不应误写成完整本地 speech-in/speech-out；权重/模型条款与 Fixie 托管服务分开核查 |
| **Qwen2.5-Omni 3B/7B** | Thinker-Talker 架构；音频/图像/视频/文本输入，流式文本与自然语音输出；官方仓库/论文列 ASR、翻译、音频理解、speech generation 基准 | [GitHub README](https://github.com/QwenLM/Qwen2.5-Omni)；[Technical report](https://arxiv.org/abs/2503.20215)（2025-03，A） | 开放权重模型不包含生产会话层；第三方企业教程报告原生模型首音约 13s（实现/硬件条件相关），不应直接作为所有 S2S 模型结论：[arXiv:2603.05413](https://arxiv.org/abs/2603.05413) |
| **Step-Audio / Step-Audio 2 mini** | Step-Audio-Chat + speech tokenizer + flow-matching speech decoder；VAD、streaming audio tokenizer、Controller、Context Manager；支持 tool calling 和 multimodal RAG；Step-Audio 2 mini/Base/Think 2025-08/09/15 开放，Apache-2.0 | [Step-Audio GitHub](https://github.com/stepfun-ai/Step-Audio)（2025-02/08 更新，A）；[Step-Audio2](https://github.com/stepfun-ai/Step-Audio2)（2025-08-29、09-15，A） | 原始 Step-Audio-Chat 130B 需约 265GB GPU；官方建议 4×A800/H800；mini 才接近可试验，生产延迟/多语言/工具稳定性要自测 |
| **GLM-4-Voice** | Apache-2.0 代码；Whisper encoder+VQ tokenizer（约 12.5 audio token/s）、GLM-4-9B、CosyVoice flow-matching decoder；文本与语音交错输出，支持情绪/语速/方言 | [GitHub](https://github.com/zai-org/GLM-4-Voice)（2024-12，A）；[Paper](https://arxiv.org/abs/2412.02612)（A） | 仓库注明 GLM-4 权重需另遵循模型协议；Gradio streaming playback 已知不稳定；研究/本地 demo，不是电话级 production runtime |
| **Orpheus TTS** | Apache-2.0；Llama-3B backbone 的 autoregressive TTS，情绪 token/流式输出；2025-04 多语言 preview，2025-05 Baseten fp8/fp16 优化 | [GitHub](https://github.com/canopyai/Orpheus-TTS)（A） | 是 TTS 组件，不是 STT/LLM/agent；需自行做 VAD、LLM、打断和传输；多语言/商业使用看各模型卡 |
| **CosyVoice / F5-TTS / Kokoro / Whisper/faster-whisper** | 开源 ASR/TTS 组件生态，常被 LiveKit/Pipecat/HF pipeline 组合；适合 self-host cascaded 路线 | [CosyVoice](https://github.com/FunAudioLLM/CosyVoice)、[F5-TTS](https://github.com/SWivid/F5-TTS)、[Kokoro](https://github.com/hexgrad/kokoro)、[Whisper](https://github.com/openai/whisper) | 单组件指标不能推导端到端首音、打断或任务成功；许可证、模型权重和声音数据来源逐项确认 |

## 6. 从产品到系统的推荐组合（按约束选择）

1. **电话客服/预约，要求快速上线**：Twilio/Retell/Vapi/ElevenAgents + 串联 STT/LLM/TTS；先用平台的 turn/recording/transfer，再用自定义 LLM WebSocket 保留业务逻辑。验收重点是转人工、DTMF、录音同意、幂等工具和真实通话完成率。
2. **需要模型/供应商可替换、团队有后端能力**：LiveKit Agents 或 Pipecat + Deepgram/AssemblyAI/Speechmatics STT + 任意流式 LLM + Cartesia/ElevenLabs/Deepgram TTS。把 `audio→transcript→tool→text→audio` 全部写入 trace，确保一层替换不改业务状态机。
3. **多模态/自然表达优先**：OpenAI Realtime、Gemini Live、Nova 2 Sonic 或 Azure Voice Live；用 half-cascade 给品牌音色/可控播报兜底。要显式保留模型输出 transcript、工具事件、session resume 和 fallback cascaded pipeline。
4. **数据必须留在自有 GPU/边缘设备**：LiveKit Server + Pipecat/HF speech-to-speech + Whisper/faster-whisper + 本地 LLM/vLLM + CosyVoice/Orpheus/Kokoro；Moshi/Qwen2.5-Omni/Step-Audio 作为原生 S2S 研究路径。先测 GPU 上的 P50/P95 首音、并发、打断和工具失败，不以单句 demo 作为生产证据。
5. **情绪/副语言是业务核心**：Hume EVI 或 Gemini affective dialog 可缩短原型时间；但情绪标签需当作不确定信号，不能直接驱动医疗、信贷、解雇等高风险决策；保留人工复核和文本/声学证据。

## 7. 过时与误判清单（主动排除）

- 只把“上传录音后转写”称为 voice agent：没有连续轮次、打断和输出语音，不在主版图。
- 只根据 2024 年博客写“OpenAI realtime 仍是 preview”：GA 已在 2025-08-28；应使用 GA endpoint/model 和 migration notes。
- 把 `GPT-4o`、`Gemini Live`、`Nova Sonic` 的旧 preview 名当作当前稳定模型：必须记录 snapshot/model ID，并检查弃用页。
- 把 WebRTC/SIP 媒体服务器当作 agent：LiveKit Server/Twilio relay 是基础设施；是否有 LLM、工具、状态机要单独列。
- 把原生 S2S 的自然语音等同于更高任务成功率：原生路线仍要验证工具 schema、权限、事务幂等、RAG grounding 和审计；串联路线的 transcript 可观测性常更强。
- 把“open source”写成所有模型权重/数据/服务都可自托管：GLM-4-Voice、Ultravox、Step-Audio 等代码、权重、模型协议不同；逐项看 LICENSE/模型卡和 GPU 需求。
- 把供应商宣称的延迟（例如 sub-600ms、首 byte 90ms）当作端到端 SLO：这些通常只覆盖一个层或最佳条件，必须在相同编解码、网络、工具调用和打断场景压测。

## 8. 公开社区信号（仅作 B/C 级线索）

- ElevenLabs 官方 2024-12-03 发布视频明确其托管了 STT、LLM integration、TTS、turn-taking、interruption，并展示 Twilio、server/client tools；可作为产品方向信号，但 API 细节以当前 docs 为准：[YouTube](https://www.youtube.com/watch?v=v-EYzZCLF48)（B）。
- Reddit 的生产者讨论反复提到“首音前 ASR/endpointing 经常是延迟瓶颈”、SIP BYE/转接和知识库更新困难；这些与官方文档中需要 endpointing、session resume、SIP teardown 的边界相符，但帖子不是可复现基准：[r/SelfHostedAI 生产 STT/LLM/TTS 讨论](https://www.reddit.com/r/SelfHostedAI/comments/1vn98mt/what_sttllmtts_stack_are_you_using_for_production/)、[ElevenLabs SIP trunk issue](https://www.reddit.com/r/ElevenLabs/comments/1k8jued/anyone_actually_using_a_sip_trunk_with_conversational_ai/)（C）。
- Pipecat/LiveKit GitHub 活跃度和官方 docs 更新频率显示开源 runtime 正从“单 Python demo”转向 transport、multi-agent、Cloud、测试和可观测生态；这只能说明工程生态活跃，不能证明任何单一框架的生产 SLA。[Pipecat GitHub](https://github.com/pipecat-ai/pipecat)、[LiveKit Agents GitHub](https://github.com/livekit/agents)（A）。

## 9. 结论：当前技术路线的实际分化

截至 2026-09，行业不是“STT→LLM→TTS 已被原生 S2S 彻底取代”。更准确的图景是：

- **任务/合规/可观测性**继续由串联 pipeline 与工作流 runtime 主导；
- **自然轮次/副语言/多模态**推动原生 realtime 模型进入托管 API；
- **half-cascade**把两者拼在一起：原生模型负责听和理解，专用 TTS 负责品牌输出；
- **电话企业市场**仍由 CPaaS/SIP relay 和转人工能力决定，模型只是其中一层；
- **开放生态**以 LiveKit/Pipecat/HF 等模块化 runtime 为主，Moshi/Qwen/Step/GLM/Ultravox 等开放权重模型提供研究和私有化路线，但距离“下载即生产电话 agent”仍差媒体、工具、权限、观测和合规层。

未来产品竞争的可测单位会从“声音像不像人”转为每次会话的 **首音延迟 + 打断恢复 + 工具成功/事务正确 + 业务 outcome + 成本/并发 + 数据边界**。任何厂商若只给单轮 demo 或 TTS 主观评分而不公布这些指标，应按未验证处理。
