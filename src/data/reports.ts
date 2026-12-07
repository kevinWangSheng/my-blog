// 由 /Volumes/sd710/report 迁移而来的成品研究报告索引。
// href 相对站点 base；HTML 报告位于 public/reports/，文字版位于 src/content/reports/。
export interface ReportItem { title: string; href: string; date: string; kind: '交互 HTML' | '文字版' }
export interface ReportGroup { group: string; items: ReportItem[] }

export const reportGroups: ReportGroup[] = [
  {
    "group": "Agent 系统与基础设施",
    "items": [
      {
        "title": "Code Mode 深度解析 — Claude Code 与新一代 Coding Agent 的执行范式",
        "href": "/reports/code-mode-explained/",
        "date": "2026-11-28",
        "kind": "交互 HTML"
      },
      {
        "title": "底层系统组件全景 2026-11",
        "href": "/reports/agent-infra/systems-infra-landscape-2026-11/",
        "date": "2026-11-23",
        "kind": "文字版"
      },
      {
        "title": "Agent Infra 生态全景 · 2026",
        "href": "/reports/agent-ecosystem/agent-ecosystem-map.html",
        "date": "2026-11-10",
        "kind": "交互 HTML"
      },
      {
        "title": "用可拒绝的闸守住整套系统",
        "href": "/reports/agent-system-control/",
        "date": "2026-11-05",
        "kind": "交互 HTML"
      },
      {
        "title": "Codex 讲解 · 从全局到细节",
        "href": "/reports/codex-architecture/",
        "date": "2026-10-20",
        "kind": "交互 HTML"
      },
      {
        "title": "Voice agent 深度调研 · 2026-09",
        "href": "/reports/voice-agent/voice-agent-deep-research.html",
        "date": "2026-09-27",
        "kind": "交互 HTML"
      },
      {
        "title": "Agent Infra 调研报告",
        "href": "/reports/agent-infra/REPORT/",
        "date": "2026-09-16",
        "kind": "文字版"
      },
      {
        "title": "Multi-Agent 2026 全景与实验",
        "href": "/reports/multi-agent/multi-agent-2026.html",
        "date": "2026-09-14",
        "kind": "交互 HTML"
      },
      {
        "title": "Agent 体系依赖图",
        "href": "/reports/agent-field-map/",
        "date": "2026-09-04",
        "kind": "交互 HTML"
      },
      {
        "title": "Agent 记忆技术图谱",
        "href": "/reports/agent-memory/visual/agent-memory.html",
        "date": "2026-08-31",
        "kind": "交互 HTML"
      },
      {
        "title": "Agent Self-Improvement — 2026 研究地图",
        "href": "/reports/agent-self-improvement/visual/agent-self-improvement.html",
        "date": "2026-08-30",
        "kind": "交互 HTML"
      },
      {
        "title": "Agent Self-Improvement 主报告（文字版）",
        "href": "/reports/agent-self-improvement/agent-self-improvement-report/",
        "date": "2026-08-30",
        "kind": "文字版"
      },
      {
        "title": "Agent Self-Improvement，五岁也能懂",
        "href": "/reports/agent-self-improvement/visual/agent-self-improvement-eli5.html",
        "date": "2026-08-27",
        "kind": "交互 HTML"
      }
    ]
  },
  {
    "group": "工程实践与软件工厂",
    "items": [
      {
        "title": "个人软件工厂 · 搭建路径报告（理论篇）",
        "href": "/reports/practice/software-factory/path-report.html",
        "date": "2026-12-06",
        "kind": "交互 HTML"
      },
      {
        "title": "AI 10x 开发者调研",
        "href": "/reports/ai-10x-developers/README/",
        "date": "2026-12-06",
        "kind": "文字版"
      },
      {
        "title": "AI Software Engineering · 活体系总图与材料入口库（8 份全景交互版）",
        "href": "/reports/software-engineering/",
        "date": "2026-11-28",
        "kind": "交互 HTML"
      },
      {
        "title": "软件工厂全景 2026",
        "href": "/reports/software-engineering/software-factory/software-factory.local.html",
        "date": "2026-11-02",
        "kind": "交互 HTML"
      },
      {
        "title": "Agentic Software Delivery · 完整研究档案",
        "href": "/reports/agentic-software-delivery-research/agentic-software-delivery-research.html",
        "date": "2026-10-06",
        "kind": "交互 HTML"
      },
      {
        "title": "Agent 协作开发地图",
        "href": "/reports/agent-dev-workflow/agent-dev-workflow-map.html",
        "date": "2026-09-04",
        "kind": "交互 HTML"
      },
      {
        "title": "Agent Skill 评测调研",
        "href": "/reports/skill-eval-research/skill-evaluation-report/",
        "date": "2026-08-26",
        "kind": "文字版"
      }
    ]
  },
  {
    "group": "上下文与 Prompt",
    "items": [
      {
        "title": "Context Engineering 2026 实况",
        "href": "/reports/context-engineering/context-engineering-2026.html",
        "date": "2026-09-19",
        "kind": "交互 HTML"
      },
      {
        "title": "写给模型的说明书",
        "href": "/reports/prompt-engineering-2026/prompt-engineering-2026.html",
        "date": "2026-09-11",
        "kind": "交互 HTML"
      }
    ]
  },
  {
    "group": "模型观察",
    "items": [
      {
        "title": "Claude Fable 5.1 与 GPT-6 Astra 使用报告",
        "href": "/reports/model-usage-guide/fable-astra-usage.html",
        "date": "2026-09-09",
        "kind": "交互 HTML"
      },
      {
        "title": "Fable 5.1 首日观察",
        "href": "/reports/fable-5-1/visual/fable-5-1.html",
        "date": "2026-09-02",
        "kind": "交互 HTML"
      }
    ]
  },
  {
    "group": "演讲与视频精读",
    "items": [
      {
        "title": "图文解读：12 Rules for a Software Factory That Doesn't Ship Slop — Dex Horthy",
        "href": "/reports/software-engineering/dex-horthy-anti-slop/software-factory-anti-slop.html",
        "date": "2026-12-06",
        "kind": "交互 HTML"
      },
      {
        "title": "Matt Pocock：AI 编程完整工作流 · 图文解读",
        "href": "/reports/ai-10x-developers/matt-pocock-ai-coding-workflow/matt-pocock-ai-coding-workflow.html",
        "date": "2026-12-06",
        "kind": "交互 HTML"
      },
      {
        "title": "图文解读｜Andrew Dai：谷歌 AI 的 14 年、Gemini 翻身之战与视觉推理",
        "href": "/reports/ai-labs-history/andrew-dai-google-gemini-history/andrew-dai-google-14-years.html",
        "date": "2026-12-06",
        "kind": "交互 HTML"
      },
      {
        "title": "Autocomplete for Actions：从 UI 到数据库的 System One 实战 — Scott Roberts (Workday)",
        "href": "/reports/agent/trends-and-talks/2026-11-28-scott-roberts-autocomplete-for-actions/autocomplete-for-actions-system-one.html",
        "date": "2026-11-29",
        "kind": "交互 HTML"
      },
      {
        "title": "Anthropic 2026 软件工程全景实录 · Katelyn Lesse 深度访谈图解",
        "href": "/reports/software-engineering/katelyn-lesse-anthropic/",
        "date": "2026-11-28",
        "kind": "交互 HTML"
      },
      {
        "title": "Pi Agent 架构演进图（可视化连线版 · v0.1 → v1.6）",
        "href": "/reports/agent/trends-and-talks/2026-11-24-pi-agent-architecture-evolution.html",
        "date": "2026-11-25",
        "kind": "交互 HTML"
      },
      {
        "title": "Steve Yegge（Gas Town / Wheelhouse）：逃离软件工厂的垃圾山（完整保真版）",
        "href": "/reports/software-engineering/steve-yegge-trash-mountain/",
        "date": "2026-11-24",
        "kind": "交互 HTML"
      },
      {
        "title": "Dex Horthy（Factory）：12 条防 Slop 软件工厂实践与 Anti-Slop 宣言（完整保真版）",
        "href": "/reports/software-engineering/dex-horthy-anti-slop/",
        "date": "2026-11-24",
        "kind": "交互 HTML"
      },
      {
        "title": "Armin Ronacher（Earendil / Pi）：先建工坊，再谈软件工厂（完整保真版）",
        "href": "/reports/software-engineering/armin-ronacher-workshop/",
        "date": "2026-11-24",
        "kind": "交互 HTML"
      },
      {
        "title": "The Future of Agents：从任务型工具到常驻智能体（Persistent Agents）",
        "href": "/reports/agent/trends-and-talks/2026-11-21-harrison-chase-the-future-of-agents.html",
        "date": "2026-11-24",
        "kind": "交互 HTML"
      },
      {
        "title": "Lauren Tan (@poteto) 深度研究：米其林厨房、倒置信任金字塔与千级 PR 自治研发体系",
        "href": "/reports/software-engineering/lauren-tan-poteto/",
        "date": "2026-11-20",
        "kind": "交互 HTML"
      },
      {
        "title": "深度解析：如何用 AI Agent 写出不烂的代码 — Pi 创始人访谈全梳理",
        "href": "/reports/software-engineering/youtube-zbtegd8duzm/",
        "date": "2026-11-19",
        "kind": "交互 HTML"
      },
      {
        "title": "脱离回路之后：Claude Code 新实践补全",
        "href": "/reports/software-engineering/youtube-vlfcjwuv4es/",
        "date": "2026-11-13",
        "kind": "交互 HTML"
      },
      {
        "title": "Harness 如何把模型能力变成结果｜YC Paper Club 逐章解读",
        "href": "/reports/agent-self-improvement/yc-paper-club-self-improving-harnesses/harness-paper-club.html",
        "date": "2026-09-07",
        "kind": "交互 HTML"
      },
      {
        "title": "Frontier Development 现场手册",
        "href": "/reports/software-engineering/clare-liguori-ai-native-dev-team/visual/frontier-development-field-guide.html",
        "date": "2026-09-01",
        "kind": "交互 HTML"
      }
    ]
  }
];
