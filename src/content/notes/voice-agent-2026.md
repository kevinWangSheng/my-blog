---
title: "Voice agent 深度调研（2026-09）"
summary: "Voice agent 不是给聊天模型加 TTS，而是受音频时间轴约束、维护会话状态并调用业务工具的实时系统。"
publishedAt: "2026-09-27T12:00:00-08:00"
category: "长文"
tags: ["agents","voice","research"]
---
一份面向产品、架构和模型选择的证据化调研：把“会说话的模型”拆成可测量的实时系统，再回答它与 coding agent 的边界。

<div class="tags"><span>事实锚点：官方 / 论文 / 代码</span><span>独立基准：有限样本</span><span>社区：问题发现</span><span>调查截止 2026-09-27</span></div>

## 结论先行

Voice agent 不是“给聊天模型加一个 TTS”，而是一个受音频时间轴约束、能够维护会话状态并调用业务工具的实时系统。现阶段可靠的生产基线仍是可插拔的流式 `VAD/turn detector → STT → LLM/RAG/tools → TTS → 可回滚播放`；OpenAI Realtime、Gemini Live、AWS Nova Sonic、Grok Voice、Ultravox 等原生 speech-to-speech 路线在低延迟、韵律和打断体验上更有潜力，但在工具调用、结构化输出、审计和供应商锁定上更依赖服务端控制平面。

未来最可能胜出的不是单一路线，而是混合架构：音频模型负责持续听说、抢话检测和短反馈，文本/多模态 agent 负责事实、工具、权限、记忆和复杂推理。端到端模型会继续推进消费级、机器人和边缘场景；客服、医疗、金融等可审计场景会继续保留级联或半级联控制。

Voice agent 的定义是：以语音为主要输入/输出，持续维护会话状态，并能通过受控工具改变现实世界状态。它必须同时解决音频时间轴、话权、模型推理、业务工具、记忆、安全和观测。

<div class="cards"><div class="card"><span class="pill" data-tone="blue">生产测量 B</span><h3>级联仍然占主线</h3><p>层间可替换、可缓存、可审计；适合客服、医疗、金融和电话工作流。</p><p><b>947ms</b> 某 2026 工程教程 P50 首音</p><p><small>Deepgram STT + vLLM/工具 + ElevenLabs TTS，特定配置，不是行业保证。</small></p></div><div class="card"><span class="pill" data-tone="green">体验事实 A</span><h3>原生 S2S 负责“像人在场”</h3><p>OpenAI Realtime、Gemini Live、Nova Sonic 等把音频会话、打断和语气放进有状态模型。</p><p><b>160–200ms</b> Moshi 模型端延迟</p><p><small>不含网络、VAD、工具和业务控制；不能直接当端到端 SLA。</small></p></div><div class="card"><span class="pill" data-tone="blue">能力事实 B</span><h3>语音仍落后于文本 agent</h3><p>真实口音、噪声、修正、重叠和多步工具让任务成功率下降，评估必须包含交互与最终状态。</p><p><b>31–51%</b> τ-Voice 清洁条件完成率</p><p><small>真实噪声/口音条件更低；τ-Voice 论文发表于 2026-03-14，数字来自特定基准。</small></p></div></div>

核心来源：[实时级联工程教程](https://arxiv.org/abs/2603.05413)、[Moshi](https://github.com/kyutai-labs/moshi)、[τ-Voice](https://arxiv.org/abs/2603.13686)、[Full-Duplex-Bench-v3](https://arxiv.org/abs/2604.04847)。

## 研究口径

- **A：** 官方文档、论文、可运行代码或模型卡直接给出接口、架构或测量。
- **B：** 独立基准或工程报告，可复核但受样本、硬件和配置限制。
- **C：** X/Reddit/YouTube 等社区材料，用于发现真实故障和需求，不证明普遍性能。
- **I/P：** 基于 A/B/C 的推理或未来判断；不是已验证事实。

“实时”在本文中指用户感知的端到端首音（TTFAB/TTFA）和可中断交互，而不是单个 STT、LLM 或 TTS API 的厂商 TTFB。报告去掉已经停止更新、只有演示没有可复核运行面、或被更现代路线完全替代的旧产品；保留旧技术仅作为基线或对照。

## 1. Voice agent 的应用领域

### 已经形成产品闭环的领域

1. **客服、售后、销售和预约。** 典型闭环是识别来电、读取 CRM/订单、调用日历或退款工具、确认结果、在失败时带上下文转人工。AWS 的 DoorDash 案例报告 49% 少转人工、首次解决率提升 12%；这是单一供应商案例，不能直接外推。
2. **实时翻译、字幕、会议和听写。** 这类场景对连续流、语言检测和低延迟转写的要求高于复杂规划，常先采用 STT/TTS 级联。
3. **医疗和保险辅助。** 当前更适合预约、资格初筛、提醒、术前术后清单和医护听写；诊断、处方和高风险分诊应保留临床审批与审计。
4. **教育和语言学习。** 口语练习、即时纠音、苏格拉底式追问是语音的自然优势；代码朗读、长答案和事实纠错仍需文本/界面辅助。研究中语音 tutor 的代码朗读正确率只有 71.4%。
5. **车载、机器人、NPC、智能眼镜和空间计算。** 语音是低带宽入口，真正的产品需要视觉、屏幕、位置、传感器和动作控制一起工作。
6. **无障碍和老年人服务。** 视障用户的叫车、设备控制、信息播报有明显价值，但必须提供文字、按钮、字幕或手语等并行通道。
7. **开发者工作流。** 语音适合下达任务、询问构建状态、解释错误和审批；精确编辑、diff 审阅和大段代码仍应留在文本/IDE。

### 未来应用判断（推理）

- **语音作为软件动作的“前门”。** 当身份、权限、幂等和确认可靠时，语音可以直接触发预约、售后、采购和现场工单。
- **环境型多模态助手。** 车、眼镜、机器人和家庭设备会把语音、摄像头、屏幕与空间上下文合并；云端做复杂推理，端侧做唤醒、VAD、基础对话和离线降级。
- **语音前端 + 后台 agent 团队。** 用户持续和一个低延迟 voice session 交流，复杂任务交给静默的文本/代码/检索 worker，结果以可听懂的阶段性反馈返回。
- **受监管行业的可审计自动化。** 价值不在“像真人”，而在能否把每个工具调用、政策版本、录音/转写、人工接管和最终业务状态关联起来。
- **实时跨语言协作。** 会议、客服、车载和现场作业将从“转写”走向说话人保持、术语约束、行动项和跨语言工具调用。

这些方向成立的前提是：工具参数错误率、打断恢复、噪声/口音鲁棒性、数据留存和人工接管都达到业务 SLA。当前公开基准仍显示 voice agent 和 text agent 存在明显能力差距，不能把以上判断当作已实现能力。

## 2. 四条技术路线

<div class="rows"><div class="row"><b>输入</b><span>麦克风 / 电话 / 摄像头</span></div><div class="row"><b>媒体层</b><span>WebRTC / SIP / WebSocket、AEC、jitter</span></div><div class="row"><b>话权层</b><span>VAD、endpoint、barge-in</span></div><div class="row"><b>级联</b><span>STT → 文本 LLM → TTS</span></div><div class="row"><b>播放</b><span>队列、时钟、取消、截断</span></div></div>

<figure><svg id="va26-arch" viewBox="0 0 1160 410" width="100%" style="display:block;height:auto;max-width:100%" font-family="-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif" role="img" aria-label="voice agent architecture routes"><defs><marker id="va26-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#74665a"/></marker></defs><rect x="0" y="0" width="1160" height="410" rx="12" fill="#fffdf9"></rect><text x="30" y="33" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">USER / TELEPHONY</text><rect fill="#f3ede6" stroke="#d8cdc1" stroke-width="1.3" x="30" y="55" width="170" height="68" rx="10"/><text x="52" y="85" font-size="15" fill="#2c251f">Mic / PSTN / SIP</text><text x="52" y="107" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">PCM frames</text><rect fill="#f3ede6" stroke="#d8cdc1" stroke-width="1.3" x="260" y="55" width="190" height="68" rx="10"/><text x="282" y="85" font-size="15" fill="#2c251f">WebRTC / WebSocket</text><text x="282" y="107" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">jitter · AEC · NS · AGC</text><path stroke="#74665a" stroke-width="1.4" fill="none" marker-end="url(#va26-arrow)" d="M200 89 H260"/><rect fill="#f3ede6" stroke="#d8cdc1" stroke-width="1.3" x="505" y="55" width="205" height="68" rx="10"/><text x="526" y="85" font-size="15" fill="#2c251f">VAD + semantic turn</text><text x="526" y="107" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">endpoint · backchannel · barge-in</text><path stroke="#74665a" stroke-width="1.4" fill="none" marker-end="url(#va26-arrow)" d="M450 89 H505"/><text x="272" y="164" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">ROUTE A · CASCADED</text><rect fill="#247b78" fill-opacity="0.11" stroke="#247b78" x="260" y="185" width="170" height="68" rx="10"/><text x="282" y="215" font-size="15" fill="#2c251f">Streaming STT</text><text x="282" y="237" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">partial / final / biasing</text><path stroke="#74665a" stroke-width="1.4" fill="none" marker-end="url(#va26-arrow)" d="M608 123 V185 H430"/><rect fill="#247b78" fill-opacity="0.11" stroke="#247b78" x="480" y="185" width="190" height="68" rx="10"/><text x="502" y="215" font-size="15" fill="#2c251f">Text LLM + tools</text><text x="502" y="237" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">RAG · policy · function call</text><path stroke="#74665a" stroke-width="1.4" fill="none" marker-end="url(#va26-arrow)" d="M430 219 H480"/><rect fill="#247b78" fill-opacity="0.11" stroke="#247b78" x="720" y="185" width="170" height="68" rx="10"/><text x="742" y="215" font-size="15" fill="#2c251f">Streaming TTS</text><text x="742" y="237" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">text split · vocoder</text><path stroke="#74665a" stroke-width="1.4" fill="none" marker-end="url(#va26-arrow)" d="M670 219 H720"/><text x="272" y="289" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">ROUTE B · NATIVE S2S</text><rect fill="#b94722" fill-opacity="0.10" stroke="#b94722" x="260" y="310" width="330" height="68" rx="10"/><text x="282" y="340" font-size="15" fill="#2c251f">Realtime speech model</text><text x="282" y="362" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">audio in → audio out · stateful session</text><path stroke="#74665a" stroke-width="1.4" fill="none" marker-end="url(#va26-arrow)" d="M608 123 V310 H590"/><rect fill="#f3ede6" stroke="#d8cdc1" stroke-width="1.3" x="960" y="185" width="160" height="68" rx="10"/><text x="981" y="215" font-size="15" fill="#2c251f">Playback control</text><text x="981" y="237" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">clock · duck · truncate</text><path stroke="#74665a" stroke-width="1.4" fill="none" marker-end="url(#va26-arrow)" d="M890 219 H960"/><path stroke="#74665a" stroke-width="1.4" fill="none" marker-end="url(#va26-arrow)" d="M590 344 H920 V253 H960"/><path stroke="#74665a" stroke-width="1.4" fill="none" marker-end="url(#va26-arrow)" stroke-dasharray="6 5" d="M1015 185 V123 H710"/><rect fill="#668b3c" fill-opacity="0.12" stroke="#668b3c" x="720" y="310" width="190" height="68" rx="10"/><text x="742" y="340" font-size="15" fill="#2c251f">Control plane</text><text x="742" y="362" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">auth · idempotency · audit</text><path stroke="#74665a" stroke-width="1.4" fill="none" marker-end="url(#va26-arrow)" stroke-dasharray="6 5" d="M575 253 V344 H720"/><path stroke="#74665a" stroke-width="1.4" fill="none" marker-end="url(#va26-arrow)" stroke-dasharray="6 5" d="M810 310 V253"/><text x="930" y="328" font-size="12" font-family="'SF Mono',monospace" fill="#74665a">memory / RAG</text><path stroke="#74665a" stroke-width="1.4" fill="none" marker-end="url(#va26-arrow)" stroke-dasharray="6 5" d="M910 344 H960"/></svg></figure>

<div class="cards"><div class="card"><span class="pill" data-tone="gray">Route A</span><h3>级联 STT → LLM → TTS</h3><p><b>强项</b>：可替换、可审计、可做结构化工具。<br><b>代价</b>：网络跳点与状态同步；必须流式并行。</p></div><div class="card"><span class="pill" data-tone="gray">Route B</span><h3>原生 speech-to-speech</h3><p><b>强项</b>：少边界、语气和打断自然。<br><b>代价</b>：模型/音色绑定，JSON、精确术语和工具审计较难。</p></div><div class="card"><span class="pill" data-tone="gray">Route C</span><h3>半级联 / 双轨</h3><p><b>强项</b>：音频模型隐藏等待，文本控制面保留事实和权限。<br><b>代价</b>：对齐、取消和回滚复杂。</p></div></div>

### 2.1 流式级联：现阶段生产默认

```text
麦克风/电话 → WebRTC/SIP/WebSocket → AEC/降噪/AGC/隔离
→ VAD + semantic endpointing → streaming STT (partial/final)
→ LLM + RAG + function tools → 文本分段/发音规范化
→ streaming TTS → 播放队列/时钟/ducking/barge-in
```

优点是每层可替换、可缓存、可审计、可独立压测；缺点是网络跳点、状态同步和尾延迟会叠加。2026 工程教程在特定环境中测得 Deepgram 流式 STT + vLLM/函数调用 LLM + ElevenLabs 流式 TTS 的 P50 首音 947ms、最佳 729ms；同一环境下 Qwen2.5-Omni 原生 S2S 约 13s，说明“流式与流水线”比“是否单模型”更决定实时性。该数字只对论文配置成立。

### 2.2 原生 speech-to-speech

模型直接接收持续音频并生成音频，通常通过 WebRTC 或 WebSocket 建立有状态会话。OpenAI Realtime 文档明确包含 Session、Conversation、Responses、音频缓冲、工具调用、语义 VAD 和打断；Gemini Live 采用双向 WebSocket，输入 raw PCM 16kHz、输出 24kHz，并支持转录、函数调用和打断；AWS Nova Sonic 使用持久双向事件流；xAI Grok Voice 通过 realtime WebSocket/SIP 提供音频会话。

优点是减少 STT/TTS 边界、能学习语气和重叠语音；代价是模型、音色和状态更封闭，精确术语、JSON、RAG、工具审计和迁移成本更高。最佳实践是把高风险工具和最终事实放到服务端控制平面。

### 2.3 半级联/双轨

原生 S2S 负责连续听说、快速反馈和打断；transcript/意图同步给外部文本 LLM、RAG 或策略服务。反向做法是级联主链加小型音频模型负责重叠检测、情绪和 barge-in。它通常是企业 agent 的折中：保留可审计性，同时隐藏工具等待和网络抖动。

### 2.4 全双工开放模型

全双工允许双方同时说话，要求模型区分 backchannel 与抢话、在候选回答被打断时回滚。Kyutai Moshi 使用 Mimi 流式 codec、用户/助手双音频流和 7B Temporal Transformer，论文报告理论 160ms、L4 实测约 200ms 的模型端延迟；这不包含网络、工具和业务控制。Qwen2.5-Omni、MiniCPM-o、GLM-4-Voice 和 Ultravox 展示了开放权重或开放代码的端到端路线，但“开放权重”不等于完整生产 agent。

## 3. 组件级拆解

| 层 | 关键组件 | 真实工程问题 |
|---|---|---|
| 传输 | WebRTC、RTP/SIP、WebSocket、电话网关 | jitter buffer、采样率、断线重连、SIP/电话状态 |
| 音频前端 | AEC、降噪、AGC、voice isolation、重采样 | 回声被 STT 听回、多人/噪声误触发、设备差异 |
| Turn 控制 | VAD、semantic endpoint、backchannel、barge-in | 过早抢答、长时间死寂、用户自我修正、重叠语音 |
| STT | streaming ASR、partial/final、词汇偏置、语言检测 | 数字/姓名/术语、口音、多语、只把稳定前缀写入历史 |
| LLM/Agent | 流式文本、RAG、函数调用、handoff、策略 | 工具副作用、过期结果、长上下文、阶段性反馈 |
| TTS | 增量文本、声学模型/codec、vocoder、voice clone | 首包、音频断裂、取消、发音和合规披露 |
| 状态/记忆 | session、generation ID、播放位置、跨会话摘要 | 打断后回滚、幂等、授权、PII/声纹留存 |
| 控制平面 | 权限、审计、人工审批、限额、模型/策略版本 | 不能让模型伪造工具结果，必须可重放 |
| 观测/评估 | TTFA p50/p95/p99、yield、WER、工具成功、成本 | 平均值掩盖尾延迟；不能只看转写或音质 |
| 电话/业务 | Twilio/Telnyx/Vonage/SIP、CRM/EHR、日历 | 转接上下文、DTMF/IVR、区域数据和合规 |

LiveKit 当前文档给出 endpointing 0.5–3 秒、自适应 interruption 和 preemptive generation 的取舍；Pipecat 和 Hugging Face `speech-to-speech` 则把 VAD、STT、LLM、TTS 拆成可替换处理器。生产系统通常把已播放和未播放音频分开：打断时取消未播放部分，保留“已听到”的文本，再创建新的 generation。

### 关键实现与常见失败

| 层 | 组件 | 关键实现 | 常见失败 |
|---|---|---|---|
| 传输 | WebRTC / RTP-SIP / WS | jitter buffer、重连、采样率、电话状态 | 网络抖动、播放延迟、SIP/DTMF 不一致 |
| 音频前端 | AEC、降噪、AGC、隔离 | 先处理回声和多人干扰，再进 VAD/STT | TTS 被听回、噪声误触发 |
| 话权 | VAD、semantic endpoint、barge-in | 开始门、结束门、打断门分开；backchannel 不应误取消 | 过早抢答、死寂、用户自我修正被截断 |
| 模型 | streaming STT / LLM / TTS 或 native S2S | partial/final、稳定前缀、句法安全分段、取消 token | 数字/姓名、过期工具结果、音频断裂 |
| 控制面 | 权限、幂等、审核、记忆 | generation ID、播放位置、过期屏障、人工确认 | 打断后仍退款、模型臆造工具结果、PII 写入历史 |
| 观测 | TTFAB、yield、WER、tool pass | 真实双通道录音 + 事件日志 + 版本锁定 | 平均值掩盖 p95；只看 WER 或音质 |

### TTFAB 分解

`endpointing + STT-final + network/queue + LLM-TTFT + TTS-TTFB + playback buffer`

流式与投机生成可以重叠等待，但必须记录取消浪费率。LiveKit 文档和 OpenBenchmarks 都建议从实际播放或双通道录音测量，而不是信任供应商内部时间戳。

参考：[LiveKit turn tuning](https://docs.livekit.io/agents/logic/turns/tuning/)、[audio turn detector](https://docs.livekit.io/agents/logic/turns/turn-detector/)、[OpenBenchmarks](https://github.com/openbenchmarks-labs/voice-agent-latency)、[Full-Duplex-Bench-v3](https://arxiv.org/abs/2604.04847)。

## 4. 当前产品、模型和开源底座

### 分层速览

| 层级 | 代表 | 技术方案 | 适用与边界 |
|---|---|---|---|
| 闭源模型/API | OpenAI Realtime<br>Gemini Live<br>Nova Sonic<br>xAI Grok Voice | 原生 S2S、双向事件流、有状态 session、VAD/打断/函数调用 | 低延迟、多模态和消费体验；服务端仍要掌控高风险工具。 |
| 闭源语音平台 | Deepgram Voice Agent<br>ElevenLabs Agents<br>Hume EVI | 统一 WebSocket 或 EVI session；可选 STT/LLM/TTS、工具、动态配置、情感 | 快速上线、音质或情感优先；供应商锁定和成本要实测。 |
| 闭源编排/电话 | Vapi、Retell、Bland | 电话/SIP、转人工、工具 webhook/API/MCP、CRM/日历、分析 | 业务交付速度快；模型可替换程度和 SLA 需逐项核查。 |
| 开源运行时 | LiveKit Agents<br>Pipecat<br>HF speech-to-speech | 媒体层 + 可组合 pipeline；多供应商插件；可自托管 | 需要控制、观察和迁移；模型通常仍然是外部闭源服务。 |
| 开放权重/代码 | Moshi、Ultravox、MiniCPM-o、GLM-4-Voice、Qwen2.5-Omni | codec token、audio projector、Thinker–Talker 或端到端语音 | 研究、边缘和训练；开放权重不等于完整 agent 或商用 SLA。 |
| 单层组件 | Silero VAD、faster-whisper、Kokoro | VAD、STT、TTS 组件，可拼成本地级联 | 不是完整 agent；需自建 transport、turn、工具、状态和观测。 |

### 4.1 闭源模型/API

| 产品 | 类型 | 技术路线 | 适合位置 | 证据 |
|---|---|---|---|---|
| OpenAI Realtime | 闭源模型/API | 原生 S2S；WebRTC/WS/SIP；semantic/server VAD；function calling | 低延迟、多模态、工具型 agent | 官方文档 A |
| Gemini Live API | 闭源 Preview/API | 双向 WebSocket；PCM 输入/输出；VAD、打断、转录、函数调用、视觉帧 | 多模态、翻译、教育、设备 | 官方文档 A |
| Amazon Nova Sonic | 闭源 Bedrock | 双向事件流；ASR 文本、模型文本、音频和工具事件并行返回 | AWS 企业、电话、客服 | AWS 文档 A |
| xAI Grok Voice | 闭源 API | Realtime WebSocket/SIP；语音会话、TTS/STT、工具/搜索生态 | 多语和实时工具 | xAI 文档 A |
| Deepgram Voice Agent | 闭源平台 | 单 WebSocket 编排 STT、LLM、TTS；支持 BYO LLM/TTS、工具和电话 | 需要可控级联和低成本 | 官方文档 A |
| ElevenLabs Agents | 闭源平台 | Agent WebSocket；VAD、转录、TTS、custom LLM、工具/动态变量 | 高音质、品牌声音、电话 | 官方文档 A |
| Hume EVI | 闭源语音模型/平台 | EVI 会话 + supplemental LLM；情感、turn detection、工具和配置版本 | 情感交互、陪伴、AR | 官方文档 A |
| Ultravox Realtime | 托管平台 + open-weight 模型 | 音频直接投影到 LLM 空间；工具、RAG、telephony、webhook | 低延迟 voice-first agent | 官方文档/仓库 A |

### 4.2 闭源编排/电话产品

| 产品 | 位置 | 典型组件 |
|---|---|---|
| Vapi | SaaS 编排层 | 可选 STT、LLM、TTS；工具 webhook/API/MCP、Squads、电话和 Web widget；厂商声称 sub-600ms，需自行实测 |
| Retell | SaaS 电话 agent | 电话/SIP、内置 turn-taking、工具、转人工、custom LLM WebSocket、分析 |
| Bland | SaaS 电话/业务整合 | REST/webhook、CRM/日历/自动化集成、SIP/Genesys 等；更偏生产接入而非模型开放 |

### 4.3 开源运行时与开放权重

| 项目 | 开放层级 | 技术路线 | 适用边界 |
|---|---|---|---|
| LiveKit Agents | Apache 2.0 | WebRTC/SIP 房间 + STT/LLM/TTS 或 realtime model；turn detector、handoff、部署/观测 | 生产级媒体与编排；模型通常仍来自供应商 |
| Pipecat | BSD-2-Clause | Python pipeline；WebRTC/WS/电话；多供应商、多 agent、Flows、调试 | 需要可插拔和自托管 |
| HF speech-to-speech | 开源代码 | VAD→STT→LLM→TTS；OpenAI Realtime GA event set；Parakeet/Qwen3-TTS/本地或远程 LLM | 本地/机器人/自托管；模型组合需自行验收 |
| Moshi | 开源代码/模型 | Mimi codec + 双流 full-duplex；PyTorch/MLX/Rust | 研究、边缘、全双工；工具控制和商业 SLA 需另建 |
| Ultravox | 开源模型/代码 + 托管平台 | audio encoder + projector + open-weight LLM；当前仓库主要音频→流式文本，托管平台提供完整 voice agent | 想训练/托管自己的 voice model |
| MiniCPM-o 2.6 | Apache 2.0 权重 | 8B omni；实时 S2S、ASR/TTS、视觉/视频、端侧量化 | 端侧、多模态原型；部署工程仍需自建 |
| GLM-4-Voice | 开放权重 | 9B 端到端中英语音，情绪/语调/语速/方言控制 | 中文研究与本地实验；不是完整生产平台 |
| Qwen2.5-Omni | Apache 2.0 权重 | Thinker–Talker；文本/图像/音频/视频输入，文本+语音输出 | 多模态研究；公开教程的实时首音受硬件/版本影响明显 |
| Silero VAD / faster-whisper / Kokoro | 开源组件 | VAD、STT、TTS 单层组件 | 不是完整 agent；适合拼装本地级联 |

开放层级必须分开写：开源运行时 ≠ 开放模型，开放权重 ≠ 开放训练数据/商用权利，托管平台有模型公开代码也不等于可脱离平台运行。

<div class="cards"><div class="card"><h4>闭源路线的判断</h4><p>原生 S2S 适合追求“在场感”；平台型产品适合电话和业务连接；如果动作可造成退款、改签、医疗或生产变更，模型必须被控制平面包围。</p><p><a href="https://developers.openai.com/api/docs/guides/realtime-conversations">OpenAI</a> · <a href="https://ai.google.dev/gemini-api/docs/live-api">Gemini</a> · <a href="https://developers.deepgram.com/docs/voice-agent">Deepgram</a> · <a href="https://docs.vapi.ai/quickstart/introduction">Vapi</a></p></div><div class="card"><h4>开源路线的判断</h4><p>LiveKit/Pipecat 是运行时，Moshi/Ultravox/Qwen/MiniCPM/GLM 是模型或代码。选择时分别核对许可证、权重、训练数据、推理后端、电话接入和端到端测试，不要把“GitHub 开源”当作整套产品。</p><p><a href="https://docs.livekit.io/agents/">LiveKit</a> · <a href="https://github.com/pipecat-ai/pipecat">Pipecat</a> · <a href="https://github.com/huggingface/speech-to-speech">HF</a> · <a href="https://github.com/kyutai-labs/moshi">Moshi</a></p></div></div>

<details><summary>扩展版图（见 69 个直接链接的产品底稿）</summary><p>商业语音层还包括 AssemblyAI Voice Agent、Speechmatics Flow、Cartesia Sonic/Ink、Twilio ConversationRelay；企业/云托管包括 Azure Voice Live。开源与开放权重还包括 Vocode、Step-Audio 2、Orpheus、CosyVoice、F5-TTS、Kokoro、Whisper/faster-whisper。它们分别属于完整 agent、媒体/编排 runtime、模型或单层组件，不能横向当作同一类产品。</p><p><a href="/notes/voice-agent-landscape">打开产品与平台完整矩阵 →</a></p></details>

## 5. Voice agent 与 coding agent

| 维度 | Voice agent | Coding agent |
|---|---|---|
| 输入 | 连续音频、噪声、口音、重叠说话 | issue、文本、文件、终端输出 |
| 输出 | 不可完全撤回的音频，需要实时取消和截断 | 可审查 patch/命令，通常可等待更久并回滚 |
| 核心状态 | session、播放时钟、generation、身份、业务状态 | git 工作树、依赖、测试、构建产物、长时任务 |
| 工具 | 日历、CRM、支付、电话、EHR；副作用即时发生 | shell、编辑、浏览器、测试；沙箱和权限是中心 |
| 评估 | TTFA、yield/barge-in、WER/实体、工具成功、政策与转接 | patch 正确、测试通过、回归/安全、任务完成时间 |
| 安全 | 临时 token、声纹/录音、误听导致的业务动作 | 文件/网络/密钥权限、审批、分支隔离 |

两者可以共享 LLM、RAG、MCP 和多 agent 编排，但不能把 coding agent 简单包一层 TTS：voice 的难点是时间轴、重叠、回声、播放回滚和人类话权；coding 的难点是长期可审查的工作区状态、工具循环和测试闭环。最可行的交集是“语音控制面 → 文本化计划 → 沙箱执行 → 测试/diff → 语音摘要与风险确认”。

### 设计含义

| 维度 | 设计含义 |
|---|---|
| 输入 | voice 先解决话权；coding 先解决上下文和执行规划 |
| 输出 | voice 采用流式和预取；coding 采用 diff、测试和 review |
| 核心状态 | voice 要保证跨会话业务写入；coding 要保证工作区可复现 |
| 工具 | voice 的副作用需幂等和确认；coding 的副作用需沙箱和权限 |
| 质量 | voice 必须用真实音频评估；coding 用代码仓库和测试重放 |
| 交集 | 语音控制面 → 文本化计划 → agent worker → 测试/审批 → 语音摘要；语音不承载长代码与高密度 diff |

<div class="callout"><b>关键边界</b>：把 coding agent 直接包一层 TTS 会丢掉 endpointing、回声、重叠、播放回滚和话权；把 voice agent 按整段文本响应运行则会产生明显死寂。两者可以共享 LLM、RAG、MCP 和 handoff，但控制器不同。</div>

## 6. 未来路线和选择建议

<div class="cards"><div class="card"><span class="pill" data-tone="gray">2026–2028 / 生产</span><h3>级联 + 音频控制器</h3><p>继续优化语义 endpoint、预取、TTS 可取消、工具幂等和观测。客服、医疗、金融优先可审计而非单纯自然度。</p></div><div class="card"><span class="pill" data-tone="gray">2026–2028 / 体验</span><h3>原生 S2S + 控制平面</h3><p>模型负责持续听说和表达；服务器负责权限、RAG、记忆、审计和高风险动作。</p></div><div class="card"><span class="pill" data-tone="gray">2028–2030 / 开放</span><h3>全双工 codec + 轻量 turn model</h3><p>端侧与机器人推进，瓶颈转向可恢复话权、工具协议、上下文压缩、单卡吞吐和可校准评测。</p></div></div>

### 2026–2028

1. 生产客服/医疗/金融：优先流式级联或半级联，先做真实电话测量、工具幂等、人工接管和审计；再用 native S2S 替换表达层。
2. 消费级陪伴/翻译/AR：优先原生 S2S，服务端只保留授权工具、记忆和安全控制；需要把音频、视觉和设备状态纳入同一 session。
3. 机器人/端侧：优先本地 VAD/AEC/STT/TTS 或轻量全双工模型，云端只处理复杂任务；先测热功耗、断网降级和多人场景。
4. 开发者/编码：语音只做任务入口、状态查询和审批，文本/IDE 承载代码、diff、日志和测试。

### 选择建议

<div class="cards"><div class="card"><b>要上线电话业务</b><p>先选 Vapi/Retell/Bland/Deepgram 或 LiveKit/Pipecat 级联，锁定一个完整流程并测真实电话。</p></div><div class="card"><b>要做自然多模态</b><p>先选 OpenAI Realtime/Gemini Live/Nova/Grok，再把动作工具放到服务端控制面。</p></div><div class="card"><b>要做端侧/机器人</b><p>先测 HF speech-to-speech、Moshi、MiniCPM-o 或 Qwen/GLM 量化版本，优先断网、功耗和多人场景。</p></div></div>

### 为什么排除看似“更新”但已过时的证据

- OpenAI [弃用页](https://developers.openai.com/api/docs/deprecations)已标记 Realtime beta 和 `gpt-4o-realtime-preview` 下线，报告只引用当前 GA 文档。
- Gemini Live 页面把旧 Flash Live Preview 标为 legacy，报告只把它当接口演化的对照。
- “固定小于 500ms”的帖子、单次 demo 和没有录音/p95/版本的测量降为 C 级问题线索。
- 开放权重模型的理论 codec 延迟不等于含网络、工具、取消和合规控制的端到端 SLA。

### 必须纳入验收的指标

- TTFAB/TTFA p50、p95、p99；
- interruption-to-stop、误打断率、backchannel 恢复率；
- endpoint 过早/过晚、噪声/口音/多语分桶；
- 工具选择与参数准确率、过期工具结果、幂等和人工接管；
- 事实性、政策安全、声纹/录音留存和删除；
- 每个有效任务的全栈成本，而不是只报模型单价。

## 7. 关键证据来源

- [OpenAI Realtime conversations](https://developers.openai.com/api/docs/guides/realtime-conversations)（官方，A）
- [Google Gemini Live API](https://ai.google.dev/gemini-api/docs/live-api) 与 [capabilities](https://ai.google.dev/gemini-api/docs/live-api/capabilities)（官方，A）
- [AWS Nova Sonic speech-to-speech](https://docs.aws.amazon.com/nova/latest/userguide/speech.html)（官方，A）
- [xAI Voice API](https://docs.x.ai/developers/rest-api-reference/inference/voice)（官方，A）
- [Deepgram Voice Agent](https://developers.deepgram.com/docs/voice-agent)（官方，A）
- [ElevenLabs Agent WebSocket](https://elevenlabs.io/docs/eleven-agents/api-reference/eleven-agents/websocket)（官方，A）
- [Hume EVI configuration](https://dev.hume.ai/docs/speech-to-speech-evi/configuration/build-a-configuration)（官方，A）
- [Vapi introduction](https://docs.vapi.ai/quickstart/introduction) 与 [tools](https://docs.vapi.ai/tools)（官方，A）
- [LiveKit Agents](https://docs.livekit.io/agents/) 与 [turn detector](https://docs.livekit.io/agents/logic/turns/turn-detector/)（官方，A）
- [Pipecat GitHub](https://github.com/pipecat-ai/pipecat)（开源仓库，A）
- [Hugging Face speech-to-speech](https://github.com/huggingface/speech-to-speech)（开源仓库，A）
- [Ultravox GitHub](https://github.com/fixie-ai/ultravox)（开源仓库/模型，A）
- [Moshi GitHub](https://github.com/kyutai-labs/moshi) 与 [论文](https://arxiv.org/abs/2410.00037)（开源/论文，A）
- [MiniCPM-o 2.6](https://huggingface.co/openbmb/MiniCPM-o-2_6)、[GLM-4-Voice](https://huggingface.co/zai-org/glm-4-voice-9b)、[Qwen2.5-Omni](https://huggingface.co/Qwen/Qwen2.5-Omni-7B)（模型卡，A）
- [Enterprise realtime tutorial](https://arxiv.org/abs/2603.05413)（工程论文，B）
- [Full-Duplex-Bench-v3](https://arxiv.org/abs/2604.04847)（论文/基准，B）
- [τ-Voice](https://arxiv.org/abs/2603.13686)（论文/基准，B）
- [VoiceBench](https://aclanthology.org/2026.tacl-1.18/)（TACL 2026，A）
- [Pipecat benchmarks](https://www.pipecat.ai/benchmarks) 与 [OpenBenchmarks latency](https://github.com/openbenchmarks-labs/voice-agent-latency)（公开测量，B）
- [AWS DoorDash case study](https://aws.amazon.com/solutions/case-studies/doordash-bedrock-case-study/)、[Grab Voice Assistant](https://www.grab.com/inside-grab/stories/grabs-ai-voice-assistant-lets-visually-impaired-users-book-rides-with-ease/)（业务案例，B，供应商自报）
- Reddit/X/YouTube：仅用于发现长尾问题和验收维度；社区证据详见 [`voice-agent-research-future.md`](/notes/voice-agent-future)。

**验证记录**：子报告对直接 URL 做了 HEAD/打开核验：绝大多数返回 200；OpenAI 个别 API 参考页有 403 访问策略，Moshi arXiv 曾有 TLS 临时错误，但 web 阅读器可读取。可达性不替代版本和内容核对。

## 并行研究产物

- [`voice-agent-research-architecture.md`](/notes/voice-agent-architecture)：组件级架构、延迟、工具、记忆、安全与路线。
- [`voice-agent-research-landscape.md`](/notes/voice-agent-landscape)：产品与开源生态矩阵（已完成）。
- [`voice-agent-research-future.md`](/notes/voice-agent-future)：应用、社区反馈、未来推理和验收清单。
- `/.agent/digram/voice-agent-architecture.mmd`：对应的可渲染系统图；图目录 README 同时链接回本报告。

<div class="note-foot">报告由当前工作区的并行研究产物汇总，调查截止 2026-09-27。数字后标 A/B/C/I/P，表示证据层级或推理性质；产品版本、价格和可用区域仍应在部署前重新核对。</div>
