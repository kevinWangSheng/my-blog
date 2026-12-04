import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { emitPigFocus } from '../lib/toybox-bus';
import { playStickerTap } from '../lib/sound';

type OrnamentId =
  | 'ferris'
  | 'java'
  | 'gopher'
  | 'python'
  | 'typescript'
  | 'terminal'
  | 'postgres'
  | 'docker'
  | 'git';

interface OrnamentItem {
  id: OrnamentId;
  label: string;
  sub: string;
  Art: React.FC;
  /** Hover tilt in degrees */
  rot: number;
  lookX: number;
  lookY: number;
  message: string;
  dragMessage: string;
  /** Footer line shown while this ornament is active */
  status: string;
}

const ART_CLASS = 'w-14 h-12 drop-shadow-[0_3px_0_rgba(24,23,21,0.18)]';

const FerrisSVG: React.FC = () => (
  <svg viewBox="0 0 88 72" className={ART_CLASS} fill="none">
    {/* Claws */}
    <path d="M16 32 C6 22, 6 12, 18 14 C22 15, 24 22, 22 27" fill="#F05A28" stroke="#1C1B18" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M72 32 C82 22, 82 12, 70 14 C66 15, 64 22, 66 27" fill="#F05A28" stroke="#1C1B18" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    {/* Legs */}
    <path d="M22 48 L12 58 M30 52 L24 63 M66 48 L76 58 M58 52 L64 63" stroke="#1C1B18" strokeWidth="3.2" strokeLinecap="round" />
    {/* Shell Body */}
    <path
      d="M18 40 C18 22, 32 16, 44 16 C56 16, 70 22, 70 40 C70 52, 58 56, 44 56 C30 56, 18 52, 18 40 Z"
      fill="#F05A28"
      stroke="#1C1B18"
      strokeWidth="2.8"
    />
    {/* Gloss Highlight */}
    <ellipse cx="36" cy="25" rx="9" ry="3.5" fill="#FF8C61" opacity="0.7" />
    {/* Cute Eyes */}
    <circle cx="35" cy="36" r="4.2" fill="#1C1B18" />
    <circle cx="53" cy="36" r="4.2" fill="#1C1B18" />
    <circle cx="36.4" cy="34.6" r="1.4" fill="#FFFFFF" />
    <circle cx="54.4" cy="34.6" r="1.4" fill="#FFFFFF" />
    {/* Happy Smile */}
    <path d="M39 44 Q44 48.5 49 44" stroke="#1C1B18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
  </svg>
);

const JavaCupSVG: React.FC = () => (
  <svg viewBox="0 0 88 76" className={ART_CLASS} fill="none">
    {/* Steam */}
    <path d="M34 18 Q30 12 35 6" stroke="#FF4826" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M44 16 Q48 10 43 4" stroke="#FF4826" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M54 18 Q50 12 55 7" stroke="#245BFF" strokeWidth="2.6" strokeLinecap="round" />
    {/* Handle */}
    <path d="M62 32 C74 32, 74 49, 61 50" stroke="#1C1B18" strokeWidth="3.2" strokeLinecap="round" fill="none" />
    {/* Cup Body */}
    <path
      d="M22 26 H62 L58 54 C57 59 52 62 42 62 C32 62 27 59 26 54 L22 26 Z"
      fill="#FFFDF8"
      stroke="#1C1B18"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Coffee Rim */}
    <ellipse cx="42" cy="26" rx="20" ry="4.5" fill="#6F4E37" stroke="#1C1B18" strokeWidth="2.5" />
    {/* Cute Kawaii Face on Mug */}
    <circle cx="35.5" cy="42" r="2.4" fill="#1C1B18" />
    <circle cx="48.5" cy="42" r="2.4" fill="#1C1B18" />
    <path d="M39.5 46 Q42 49 44.5 46" stroke="#1C1B18" strokeWidth="2.2" strokeLinecap="round" />
    {/* Saucer */}
    <ellipse cx="42" cy="64" rx="25" ry="4" fill="#E5DFD2" stroke="#1C1B18" strokeWidth="2.4" />
  </svg>
);

const GopherSVG: React.FC = () => (
  <svg viewBox="0 0 88 72" className={ART_CLASS} fill="none">
    {/* Ears */}
    <circle cx="25" cy="19" r="6" fill="#6AD7E5" stroke="#1C1B18" strokeWidth="2.8" />
    <circle cx="63" cy="19" r="6" fill="#6AD7E5" stroke="#1C1B18" strokeWidth="2.8" />
    {/* Body */}
    <path
      d="M22 64 C17 38, 22 12, 44 12 C66 12, 71 38, 66 64 C58 68, 30 68, 22 64 Z"
      fill="#6AD7E5"
      stroke="#1C1B18"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Paws */}
    <ellipse cx="20" cy="47" rx="4.5" ry="3.5" fill="#F6D2A2" stroke="#1C1B18" strokeWidth="2.4" />
    <ellipse cx="68" cy="47" rx="4.5" ry="3.5" fill="#F6D2A2" stroke="#1C1B18" strokeWidth="2.4" />
    {/* Big Eyes */}
    <circle cx="34" cy="29" r="8.5" fill="#FFFFFF" stroke="#1C1B18" strokeWidth="2.6" />
    <circle cx="54" cy="29" r="8.5" fill="#FFFFFF" stroke="#1C1B18" strokeWidth="2.6" />
    <circle cx="36.5" cy="30" r="3.4" fill="#1C1B18" />
    <circle cx="51.5" cy="30" r="3.4" fill="#1C1B18" />
    <circle cx="37.6" cy="28.8" r="1.1" fill="#FFFFFF" />
    <circle cx="52.6" cy="28.8" r="1.1" fill="#FFFFFF" />
    {/* Teeth */}
    <rect x="41" y="44" width="6" height="7.5" rx="1.6" fill="#FFFFFF" stroke="#1C1B18" strokeWidth="2" />
    {/* Snout */}
    <ellipse cx="44" cy="42" rx="8.5" ry="5" fill="#F6D2A2" stroke="#1C1B18" strokeWidth="2.4" />
    <ellipse cx="44" cy="39" rx="3.6" ry="2.4" fill="#1C1B18" />
  </svg>
);

const PythonSVG: React.FC = () => (
  <svg viewBox="0 0 88 72" className={ART_CLASS} fill="none">
    {/* Tail Tip */}
    <path d="M66 56 Q80 54 77 43" stroke="#1C1B18" strokeWidth="8.5" strokeLinecap="round" />
    <path d="M66 56 Q80 54 77 43" stroke="#FFD43B" strokeWidth="3.6" strokeLinecap="round" />
    {/* Bottom Coil */}
    <ellipse cx="44" cy="57" rx="27" ry="9.5" fill="#FFD43B" stroke="#1C1B18" strokeWidth="2.8" />
    {/* Neck */}
    <rect x="36" y="28" width="16" height="22" fill="#3776AB" stroke="#1C1B18" strokeWidth="2.8" />
    {/* Top Coil */}
    <ellipse cx="44" cy="48" rx="19" ry="7.5" fill="#3776AB" stroke="#1C1B18" strokeWidth="2.8" />
    {/* Head */}
    <rect x="28" y="9" width="32" height="25" rx="12.5" fill="#3776AB" stroke="#1C1B18" strokeWidth="2.8" />
    <ellipse cx="38" cy="15" rx="6" ry="2.4" fill="#6BA4D6" opacity="0.7" />
    {/* Face */}
    <circle cx="37.5" cy="21" r="2.6" fill="#1C1B18" />
    <circle cx="50.5" cy="21" r="2.6" fill="#1C1B18" />
    <circle cx="38.3" cy="20.2" r="0.9" fill="#FFFFFF" />
    <circle cx="51.3" cy="20.2" r="0.9" fill="#FFFFFF" />
    <path d="M40.5 26 Q44 29.5 47.5 26" stroke="#1C1B18" strokeWidth="2.2" strokeLinecap="round" />
    {/* Tongue */}
    <path d="M44 34 V39 M44 39 L41.5 42 M44 39 L46.5 42" stroke="#FF4826" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

const TsKeycapSVG: React.FC = () => (
  <svg viewBox="0 0 88 72" className={ART_CLASS} fill="none">
    {/* Keycap Skirt */}
    <rect x="15" y="14" width="58" height="52" rx="11" fill="#235A97" stroke="#1C1B18" strokeWidth="2.8" />
    {/* Keycap Top */}
    <rect x="20" y="9" width="48" height="46" rx="9" fill="#3178C6" stroke="#1C1B18" strokeWidth="2.8" />
    <rect x="26" y="14" width="18" height="4.5" rx="2.25" fill="#7FB2EA" opacity="0.7" />
    {/* Face */}
    <circle cx="36" cy="27" r="2.4" fill="#1C1B18" />
    <circle cx="52" cy="27" r="2.4" fill="#1C1B18" />
    <path d="M41 30.5 Q44 33.5 47 30.5" stroke="#1C1B18" strokeWidth="2.2" strokeLinecap="round" />
    {/* Legend */}
    <text
      x="44"
      y="50"
      textAnchor="middle"
      fontFamily="ui-sans-serif, system-ui, sans-serif"
      fontWeight="800"
      fontSize="15"
      fill="#FFFFFF"
    >
      TS
    </text>
  </svg>
);

const TerminalSVG: React.FC = () => (
  <svg viewBox="0 0 88 72" className={ART_CLASS} fill="none">
    {/* Window */}
    <rect x="11" y="10" width="66" height="52" rx="9" fill="#2B2A26" stroke="#1C1B18" strokeWidth="2.8" />
    {/* Title Bar */}
    <path d="M11 24 V19 C11 14 15 10 20 10 H68 C73 10 77 14 77 19 V24 Z" fill="#FFFDF8" stroke="#1C1B18" strokeWidth="2.8" strokeLinejoin="round" />
    <circle cx="21" cy="17" r="2.4" fill="#FF4826" />
    <circle cx="29" cy="17" r="2.4" fill="#FFD43B" />
    <circle cx="37" cy="17" r="2.4" fill="#10B981" />
    {/* Prompt */}
    <path d="M22 34 L31 41 L22 48" stroke="#34D399" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="37" y="45" width="14" height="3.6" rx="1.8" fill="#FFFDF8" />
    {/* Log Lines */}
    <path d="M57 35 H68 M57 42 H64" stroke="#8A867B" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

const PostgresSVG: React.FC = () => (
  <svg viewBox="0 0 88 72" className={ART_CLASS} fill="none">
    {/* Ears */}
    <path d="M24 20 C12 18, 8 34, 18 40 C22 42, 26 38, 27 34" fill="#5B8DBF" stroke="#1C1B18" strokeWidth="2.8" strokeLinejoin="round" />
    <path d="M64 20 C76 18, 80 34, 70 40 C66 42, 62 38, 61 34" fill="#5B8DBF" stroke="#1C1B18" strokeWidth="2.8" strokeLinejoin="round" />
    {/* Head */}
    <path
      d="M24 30 C24 16, 34 10, 44 10 C54 10, 64 16, 64 30 C64 40, 58 46, 52 47 L36 47 C30 46, 24 40, 24 30 Z"
      fill="#336791"
      stroke="#1C1B18"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Trunk */}
    <path d="M38 44 C38 54, 40 60, 46 63 C50 65, 54 62, 52 59 C48 58, 46 54, 47 45" fill="#336791" stroke="#1C1B18" strokeWidth="2.8" strokeLinejoin="round" />
    <ellipse cx="36" cy="16" rx="6" ry="2.4" fill="#6FA0D0" opacity="0.7" />
    {/* Face */}
    <circle cx="36" cy="30" r="2.8" fill="#1C1B18" />
    <circle cx="52" cy="30" r="2.8" fill="#1C1B18" />
    <circle cx="36.9" cy="29.1" r="1" fill="#FFFFFF" />
    <circle cx="52.9" cy="29.1" r="1" fill="#FFFFFF" />
    <ellipse cx="31" cy="37" rx="3" ry="1.8" fill="#F28DA4" opacity="0.8" />
    <ellipse cx="57" cy="37" rx="3" ry="1.8" fill="#F28DA4" opacity="0.8" />
    {/* Tusk */}
    <path d="M36 46 Q33 52 36 54" stroke="#1C1B18" strokeWidth="2.2" fill="#FFFDF8" strokeLinecap="round" />
  </svg>
);

const DockerSVG: React.FC = () => (
  <svg viewBox="0 0 88 72" className={ART_CLASS} fill="none">
    {/* Containers */}
    <rect x="24" y="22" width="10" height="9" rx="1.5" fill="#FFFDF8" stroke="#1C1B18" strokeWidth="2.2" />
    <rect x="36" y="22" width="10" height="9" rx="1.5" fill="#FFFDF8" stroke="#1C1B18" strokeWidth="2.2" />
    <rect x="48" y="22" width="10" height="9" rx="1.5" fill="#FFFDF8" stroke="#1C1B18" strokeWidth="2.2" />
    <rect x="36" y="11" width="10" height="9" rx="1.5" fill="#FFFDF8" stroke="#1C1B18" strokeWidth="2.2" />
    {/* Whale Body */}
    <path
      d="M10 34 H70 C72 30, 76 28, 80 30 C78 33, 76 35, 74 36 C72 52, 58 62, 38 62 C22 62, 12 52, 10 34 Z"
      fill="#1D63ED"
      stroke="#1C1B18"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Belly */}
    <path d="M18 50 C26 58, 46 60, 60 52" stroke="#7FB0FF" strokeWidth="2.4" strokeLinecap="round" />
    {/* Face */}
    <circle cx="24" cy="43" r="2.8" fill="#1C1B18" />
    <circle cx="24.9" cy="42.1" r="1" fill="#FFFFFF" />
    <path d="M18 49 Q22 52 26 49" stroke="#1C1B18" strokeWidth="2.2" strokeLinecap="round" />
    {/* Spout */}
    <path d="M66 26 Q64 20 68 16 M70 26 Q72 20 76 18" stroke="#245BFF" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

const GitSVG: React.FC = () => (
  <svg viewBox="0 0 88 72" className={ART_CLASS} fill="none">
    {/* Diamond Tile */}
    <rect x="21" y="13" width="46" height="46" rx="8" transform="rotate(45 44 36)" fill="#F05032" stroke="#1C1B18" strokeWidth="2.8" />
    <ellipse cx="36" cy="19" rx="5" ry="2" fill="#FF8C70" opacity="0.7" transform="rotate(-45 36 19)" />
    {/* Branch Lines */}
    <path d="M36 22 V50" stroke="#FFFDF8" strokeWidth="4" strokeLinecap="round" />
    <path d="M36 30 C36 36, 52 34, 52 42" stroke="#FFFDF8" strokeWidth="4" strokeLinecap="round" />
    {/* Commits */}
    <circle cx="36" cy="50" r="4.6" fill="#FFFDF8" stroke="#1C1B18" strokeWidth="2.2" />
    <circle cx="52" cy="44" r="4.6" fill="#FFFDF8" stroke="#1C1B18" strokeWidth="2.2" />
    <circle cx="36" cy="22" r="4.6" fill="#FFFDF8" stroke="#1C1B18" strokeWidth="2.2" />
    {/* Tiny Face on commit */}
    <circle cx="50.6" cy="43.4" r="0.9" fill="#1C1B18" />
    <circle cx="53.4" cy="43.4" r="0.9" fill="#1C1B18" />
  </svg>
);

const ORNAMENTS: OrnamentItem[] = [
  {
    id: 'ferris',
    label: 'Ferris',
    sub: '沙箱与底层玩具',
    Art: FerrisSVG,
    rot: -5,
    lookX: -0.6,
    lookY: -0.45,
    message: 'Ferris 帮你把关沙箱边界，Agent 别乱跑！🦀',
    dragMessage: '小心夹手！Ferris 正在检查工具调用权限',
    status: '→ 小猪正在围观 Ferris 巡检沙箱 🦀',
  },
  {
    id: 'java',
    label: 'Java Cup',
    sub: '续命热美式',
    Art: JavaCupSVG,
    rot: 5,
    lookX: 0,
    lookY: -0.45,
    message: '来杯热美式，等这轮 Eval 跑完再看报告 ☕',
    dragMessage: '别晃洒了！长时 Harness 还在后台跑着呢',
    status: '→ 小猪端起热美式等 Eval 结果 ☕',
  },
  {
    id: 'gopher',
    label: 'Gopher',
    sub: '并发小跑腿',
    Art: GopherSVG,
    rot: -4,
    lookX: 0.6,
    lookY: -0.45,
    message: 'Gopher 开了一排 goroutine，帮你并行派子 Agent 🐹',
    dragMessage: '别拽！channel 里还有任务没收完',
    status: '→ 小猪在数 Gopher 开了几个 goroutine 🐹',
  },
  {
    id: 'python',
    label: 'Python',
    sub: 'Eval 脚本担当',
    Art: PythonSVG,
    rot: 4,
    lookX: -0.6,
    lookY: -0.7,
    message: 'Python 三行脚本先把 Eval 跑起来，再谈优雅 🐍',
    dragMessage: '轻点拖！缩进乱了整份脚本就跑不动了',
    status: '→ 小猪盯着 Python 跑评测脚本 🐍',
  },
  {
    id: 'typescript',
    label: 'TS Keycap',
    sub: '类型护栏',
    Art: TsKeycapSVG,
    rot: -5,
    lookX: 0,
    lookY: -0.7,
    message: 'TypeScript 先把工具入参的类型兜住，少一半返工 ⌨️',
    dragMessage: '别抠键帽！tsc 还在检查呢',
    status: '→ 小猪在等 tsc 把红线清零 ⌨️',
  },
  {
    id: 'terminal',
    label: 'Terminal',
    sub: 'Agent 的工位',
    Art: TerminalSVG,
    rot: 5,
    lookX: 0.6,
    lookY: -0.7,
    message: '终端才是 Agent 的工位，活儿都从这儿派出去 >_',
    dragMessage: '别挪窗口！后台还挂着长任务',
    status: '→ 小猪趴在终端前看日志滚动 >_',
  },
  {
    id: 'postgres',
    label: 'Postgres',
    sub: '记忆与状态仓',
    Art: PostgresSVG,
    rot: -4,
    lookX: -0.6,
    lookY: -0.95,
    message: 'Slonik 把 Agent 的记忆和任务状态都记进 Postgres 了 🐘',
    dragMessage: '慢点拖！事务还没 COMMIT 呢',
    status: '→ 小猪在翻 Postgres 里的任务记录 🐘',
  },
  {
    id: 'docker',
    label: 'Docker',
    sub: '一次性沙箱',
    Art: DockerSVG,
    rot: 5,
    lookX: 0,
    lookY: -0.95,
    message: '每个 Agent 一只集装箱，跑完就扔，宿主机干干净净 🐳',
    dragMessage: '别晃！集装箱要掉海里了',
    status: '→ 小猪在看鲸鱼驮着沙箱出海 🐳',
  },
  {
    id: 'git',
    label: 'Git',
    sub: 'worktree 分身',
    Art: GitSVG,
    rot: -5,
    lookX: 0.6,
    lookY: -0.95,
    message: '一个任务一棵 worktree，Agent 改坏了也能一键回滚 🌿',
    dragMessage: '别拽！分支要 rebase 冲突了',
    status: '→ 小猪在数 Git 又长出几条分支 🌿',
  },
];

export const DeskOrnaments: React.FC = () => {
  const matRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<OrnamentId | null>(null);

  return (
    <div
      ref={matRef}
      className="toy-card relative p-5 flex flex-col justify-between overflow-hidden min-h-[250px]"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            DESK TOYS
          </span>
          <h3 className="font-display font-bold text-lg text-[var(--text-primary)] leading-tight">
            桌面小摆件
          </h3>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
          可拖拽 · 联动小猪
        </span>
      </div>

      {/* Draggable Vinyl Sticker Mat */}
      <div className="relative flex-1 grid grid-cols-3 gap-2.5 items-stretch py-2">
        {ORNAMENTS.map((item) => {
          const { Art } = item;
          return (
            <motion.div
              key={item.id}
              drag
              dragConstraints={matRef}
              dragElastic={0.4}
              dragSnapToOrigin
              whileHover={{
                scale: 1.07,
                rotate: item.rot,
                transition: { type: 'spring', stiffness: 420, damping: 16 },
              }}
              whileTap={{ scale: 0.96, cursor: 'grabbing' }}
              onHoverStart={() => {
                setActiveId(item.id);
                playStickerTap();
                emitPigFocus({
                  source: item.id,
                  lookX: item.lookX,
                  lookY: item.lookY,
                  message: item.message,
                });
              }}
              onHoverEnd={() => {
                setActiveId((cur) => (cur === item.id ? null : cur));
                emitPigFocus({ source: 'clear' });
              }}
              onDragStart={() => {
                playStickerTap();
                emitPigFocus({
                  source: item.id,
                  lookX: item.lookX,
                  lookY: item.lookY,
                  message: item.dragMessage,
                });
              }}
              className="group relative flex flex-col items-center justify-center text-center px-1.5 py-2.5 rounded-2xl bg-[var(--bg-surface-muted)]/85 border-[1.5px] border-[var(--border-strong)] shadow-[3px_3px_0px_var(--border-strong)] cursor-grab select-none"
            >
              <Art />
              <span className="mt-1.5 font-display font-bold text-xs text-[var(--text-primary)]">
                {item.label}
              </span>
              <span className="font-mono text-[10px] leading-tight text-[var(--text-muted)]">
                {item.sub}
              </span>
            </motion.div>
          );
        })}
      </div>

      <p className="mt-2 font-mono text-[11px] text-[var(--text-muted)] flex items-center justify-between">
        <span>
          {ORNAMENTS.find((o) => o.id === activeId)?.status ?? '悬停或拖拽摆件，看上方小猪反应'}
        </span>
      </p>
    </div>
  );
};
