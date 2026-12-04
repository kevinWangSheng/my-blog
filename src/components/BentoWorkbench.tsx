import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookOpen, Cpu, FlaskConical, Radio } from 'lucide-react';
import { DeskOrnaments } from './DeskOrnaments';
import { withBase } from '../lib/url';

export interface NoteCardSummary {
  slug: string;
  title: string;
  summary: string;
  category: '长文' | '视频精炼' | '工程日志';
  tags: string[];
  publishedAt: string;
  readingTime: string;
}

interface BentoWorkbenchProps {
  notes: NoteCardSummary[];
}

const categoryStyle: Record<NoteCardSummary['category'], string> = {
  长文: 'bg-[#245BFF]/12 text-[#1D4ED8] dark:text-[#00E5FF] border-[#245BFF]/30',
  视频精炼: 'bg-[#FF4826]/12 text-[#E03516] dark:text-[#FF7861] border-[#FF4826]/30',
  工程日志: 'bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FFB830] border-[#F59E0B]/35',
};

const NOW_ITEMS = [
  {
    tag: 'HARNESS',
    text: '搭建长时运行 Agent 的 Harness 与 Eval 闭环实验，观察失败模式与收敛节奏',
  },
  {
    tag: 'NOTES',
    text: '持续整理 Context Engineering、Coding Agent 工作流与评测实践笔记',
  },
];

export const BentoWorkbench: React.FC<BentoWorkbenchProps> = ({ notes }) => {
  return (
    <section
      id="workbench"
      className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-2"
    >
      {/* Section Header */}
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
            02 // BENTO WORKBENCH
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[var(--text-primary)] mt-0.5">
            干货抽屉与桌面杂货
          </h2>
        </div>
        <a
          href={withBase('/notes')}
          className="hidden sm:inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-red)] transition-colors"
        >
          <span>查看全部笔记</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Card 1: Featured Technical Notes Drawer (spans 7 cols on desktop) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-7 toy-card p-5 sm:p-6 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[var(--accent-blue)]/12 border border-[var(--accent-blue)]/30 flex items-center justify-center text-[var(--accent-blue)]">
                <BookOpen className="w-4 h-4" />
              </span>
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  NOTES DRAWER
                </span>
                <h3 className="font-display font-bold text-lg text-[var(--text-primary)] leading-tight">
                  精选技术笔记
                </h3>
              </div>
            </div>
            <a
              href={withBase('/notes')}
              className="toy-btn px-3 py-1.5 text-xs font-mono"
            >
              全部 →
            </a>
          </div>

          <div className="flex flex-col divide-y divide-[var(--border-subtle)]">
            {notes.map((note) => (
              <a
                key={note.slug}
                href={withBase(`/notes/${note.slug}`)}
                className="group py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 hover:translate-x-1 transition-transform duration-150"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${categoryStyle[note.category]}`}
                    >
                      {note.category}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {note.publishedAt} · {note.readingTime}
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-base text-[var(--text-primary)] group-hover:text-[var(--accent-red)] transition-colors line-clamp-1">
                    {note.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-1">
                    {note.summary}
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-red)] mt-1 hidden sm:block" />
              </a>
            ))}
          </div>
        </motion.div>

        {/* Card 2: Interactive Desk Ornaments (spans 5 cols on desktop) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-5 flex"
        >
          <div className="w-full">
            <DeskOrnaments />
          </div>
        </motion.div>

        {/* Card 3: Now (Recently Tinkering) — spans 6 cols */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-6 toy-card p-5 sm:p-6 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#10B981]/12 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
                <Radio className="w-4 h-4" />
              </span>
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  LIVE LOG
                </span>
                <h3 className="font-display font-bold text-lg text-[var(--text-primary)] leading-tight">
                  Now · 最近在折腾
                </h3>
              </div>
            </div>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              2026.12
            </span>
          </div>

          <ul className="space-y-3">
            {NOW_ITEMS.map((item) => (
              <li
                key={item.tag}
                className="flex items-start gap-3 p-2.5 rounded-xl bg-[var(--bg-surface-muted)]/75 border border-[var(--border-subtle)]"
              >
                <span className="shrink-0 mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {item.tag}
                </span>
                <span className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Card 4: Playground Entry Card — spans 6 cols */}
        <motion.a
          href={withBase('/playground')}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-6 toy-card toy-card-interactive group relative p-5 sm:p-6 flex flex-col justify-between overflow-hidden"
        >
          {/* Decorative corner pattern */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-[var(--accent-red)]/10 dark:bg-[#00E5FF]/10 blur-2xl transition-transform duration-300 group-hover:scale-125"
          />

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[var(--accent-red)]/12 border border-[var(--accent-red)]/30 flex items-center justify-center text-[var(--accent-red)]">
                <FlaskConical className="w-4 h-4" />
              </span>
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  PIGGY LAB
                </span>
                <h3 className="font-display font-bold text-lg text-[var(--text-primary)] leading-tight">
                  Playground · 好玩的小实验
                </h3>
              </div>
            </div>
            <span className="w-8 h-8 rounded-full border-[1.5px] border-[var(--border-strong)] flex items-center justify-center bg-[var(--bg-surface)] group-hover:bg-[var(--accent-red)] group-hover:text-white transition-colors">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>

          <p className="text-sm text-[var(--text-secondary)] leading-relaxed my-4 max-w-md">
            专门存放用代码和 AI 折腾出来的小前端玩具与可视化 Demo——机械轴体音效键盘、弹簧物理玩具盒，不追求实用，只追求好玩。
          </p>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
              <Cpu className="w-3.5 h-3.5 text-[var(--accent-blue)]" />
              <span>01. 机械键盘微音效合成器</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
              <span>02. Rust 借用检查可视化玩具</span>
            </span>
          </div>
        </motion.a>
      </div>
    </section>
  );
};
