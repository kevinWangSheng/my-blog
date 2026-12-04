import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { emitPigFocus } from '../lib/toybox-bus';
import { playStickerTap } from '../lib/sound';

interface OrnamentItem {
  id: 'ferris' | 'java';
  label: string;
  sub: string;
  lookX: number;
  lookY: number;
  message: string;
  dragMessage: string;
}

const ORNAMENTS: OrnamentItem[] = [
  {
    id: 'ferris',
    label: 'Ferris',
    sub: '沙箱与底层玩具',
    lookX: -0.55,
    lookY: -0.65,
    message: 'Ferris 帮你把关沙箱边界，Agent 别乱跑！🦀',
    dragMessage: '小心夹手！Ferris 正在检查工具调用权限',
  },
  {
    id: 'java',
    label: 'Java Cup',
    sub: '续命热美式',
    lookX: 0.45,
    lookY: -0.65,
    message: '来杯热美式，等这轮 Eval 跑完再看报告 ☕',
    dragMessage: '别晃洒了！长时 Harness 还在后台跑着呢',
  },
];

const FerrisSVG: React.FC = () => (
  <svg viewBox="0 0 88 72" className="w-16 h-14 drop-shadow-[0_3px_0_rgba(24,23,21,0.18)]" fill="none">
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
  <svg viewBox="0 0 88 76" className="w-16 h-14 drop-shadow-[0_3px_0_rgba(24,23,21,0.18)]" fill="none">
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

export const DeskOrnaments: React.FC = () => {
  const matRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<'ferris' | 'java' | null>(null);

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
      <div className="relative flex-1 grid grid-cols-2 gap-3 items-center py-2">
        {ORNAMENTS.map((item) => {
          const isFerris = item.id === 'ferris';
          return (
            <motion.div
              key={item.id}
              drag
              dragConstraints={matRef}
              dragElastic={0.4}
              dragSnapToOrigin
              whileHover={{
                scale: 1.07,
                rotate: isFerris ? -5 : 5,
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
              className="group relative flex flex-col items-center justify-center p-3 rounded-2xl bg-[var(--bg-surface-muted)]/85 border-[1.5px] border-[var(--border-strong)] shadow-[3px_3px_0px_var(--border-strong)] cursor-grab select-none"
            >
              {isFerris ? <FerrisSVG /> : <JavaCupSVG />}
              <span className="mt-1.5 font-display font-bold text-xs text-[var(--text-primary)]">
                {item.label}
              </span>
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                {item.sub}
              </span>
            </motion.div>
          );
        })}
      </div>

      <p className="mt-2 font-mono text-[11px] text-[var(--text-muted)] flex items-center justify-between">
        <span>
          {activeId === 'ferris'
            ? '→ 小猪正在围观 Ferris 巡检沙箱 🦀'
            : activeId === 'java'
            ? '→ 小猪端起热美式等 Eval 结果 ☕'
            : '悬停或拖拽摆件，看上方小猪反应'}
        </span>
      </p>
    </div>
  );
};
