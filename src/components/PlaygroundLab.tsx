import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Keyboard, Lock, RotateCcw, Sparkles, Unlock } from 'lucide-react';
import { emitPigAction, emitPigFocus } from '../lib/toybox-bus';

// Toy 1: Tactile Mechanical Keyswitch Soundboard (works regardless of global mute so user can play!)
const KEY_SWITCHES = [
  { key: 'R', label: 'RUST', freq: 261.63, color: '#FF4826', quip: 'Rust 音色！零成本抽象 🦀' },
  { key: 'U', label: 'SAFE', freq: 329.63, color: '#F59E0B', quip: '内存安全拉满，稳稳的！' },
  { key: 'S', label: 'ZERO', freq: 392.0, color: '#10B981', quip: '零拷贝丝滑起飞 ✨' },
  { key: 'T', label: 'FAST', freq: 523.25, color: '#245BFF', quip: '快到飞起！披风稳住' },
  { key: 'J', label: 'JVM', freq: 293.66, color: '#EC4899', quip: 'JVM 预热完成，来杯美式 ☕' },
  { key: 'V', label: 'V-TH', freq: 349.23, color: '#8B5CF6', quip: 'Virtual Threads 百万并发！' },
  { key: 'M', label: 'GC=0', freq: 440.0, color: '#06B6D4', quip: 'GC 停顿 0ms，舒服～' },
  { key: '⚡', label: 'SHIP', freq: 587.33, color: '#FF4826', quip: 'SHIP IT！全员上线 🚀' },
];

let sharedSynthCtx: AudioContext | null = null;

function playSynthKey(freq: number) {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  if (!sharedSynthCtx) {
    sharedSynthCtx = new AudioCtx();
  }
  if (sharedSynthCtx.state === 'suspended') {
    sharedSynthCtx.resume().catch(() => {});
  }
  const ctx = sharedSynthCtx;
  const now = ctx.currentTime;

  // Tactile thock + musical chime
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.99, now + 0.16);

  gain.gain.setValueAtTime(0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.2);
}

// Toy 2: Mini Rust Borrow Checker Interactive Simulator
type BorrowState = {
  immutCount: number;
  hasMut: boolean;
  log: string;
  isError: boolean;
};

export const PlaygroundLab: React.FC = () => {
  const [lastPressed, setLastPressed] = useState<string>('点击任意键帽试听机械手感');
  const [pressCount, setPressCount] = useState(0);

  const [borrow, setBorrow] = useState<BorrowState>({
    immutCount: 0,
    hasMut: false,
    log: 'value = String::from("toybox") — 当前自由可用',
    isError: false,
  });

  const handleKeyPress = (item: (typeof KEY_SWITCHES)[number], index: number) => {
    playSynthKey(item.freq);
    const nextCount = pressCount + 1;
    setPressCount(nextCount);
    setLastPressed(`Pressed [${item.key}] · ${item.label} (${Math.round(item.freq)}Hz)`);

    const isPartyHit = item.key === '⚡' || nextCount % 8 === 0;
    const lookX = -0.5 + (index % 4) * 0.14;
    emitPigFocus({
      source: 'playground-synth',
      lookX,
      lookY: -0.22,
      message: isPartyHit
        ? item.key === '⚡'
          ? item.quip
          : `连击 ${nextCount} 次！GG Bond 360° 伴舞 🕺`
        : item.quip,
      wake: true,
    });
    emitPigAction(isPartyHit ? 'party' : 'poke');
  };

  const addImmut = () => {
    if (borrow.hasMut) {
      setBorrow((prev) => ({
        ...prev,
        log: '❌ 编译拒绝：已存在可变借用 &mut T，不能再创建不可变借用 &T！',
        isError: true,
      }));
      emitPigFocus({
        source: 'playground-borrow',
        lookX: 0.45,
        lookY: -0.2,
        message: '借用检查器摇头：已有 &mut 独占啦 🦀',
        wake: true,
      });
      emitPigAction('poke');
      return;
    }
    const nextImmut = borrow.immutCount + 1;
    setBorrow({
      immutCount: nextImmut,
      hasMut: false,
      log: `✅ 成功借出第 ${nextImmut} 个 &T（多个只读借用可和平共存）`,
      isError: false,
    });
    emitPigFocus({
      source: 'playground-borrow',
      lookX: 0.45,
      lookY: -0.2,
      message: `第 ${nextImmut} 个只读 &T 通过！和平共存 👍`,
      wake: true,
    });
    emitPigAction('poke');
  };

  const addMut = () => {
    if (borrow.hasMut || borrow.immutCount > 0) {
      setBorrow((prev) => ({
        ...prev,
        log: '❌ 编译拒绝：&mut T 要求独占访问权，不能与其他借用同时存在！',
        isError: true,
      }));
      emitPigFocus({
        source: 'playground-borrow',
        lookX: 0.45,
        lookY: -0.2,
        message: '编译报错！&mut 必须全场独占 ⚠️',
        wake: true,
      });
      emitPigAction('poke');
      return;
    }
    setBorrow({
      immutCount: 0,
      hasMut: true,
      log: '✅ 成功获得唯一可变借用 &mut T（独占写入锁已就绪）',
      isError: false,
    });
    emitPigFocus({
      source: 'playground-borrow',
      lookX: 0.45,
      lookY: -0.2,
      message: '拿下唯一 &mut 独占锁！安全感爆棚 🔒',
      wake: true,
    });
    emitPigAction('party');
  };

  const resetBorrow = () => {
    setBorrow({
      immutCount: 0,
      hasMut: false,
      log: '🔄 所有借用已离开作用域（Drop），value 恢复自由',
      isError: false,
    });
    emitPigFocus({
      source: 'playground-borrow',
      lookX: 0.35,
      lookY: -0.1,
      message: '作用域结束 Drop！内存干干净净 ✨',
      wake: true,
    });
    emitPigAction('poke');
  };

  const summonCompanion = () => {
    emitPigFocus({
      source: 'playground-synth',
      lookX: 0,
      lookY: 0,
      message: 'GG Bond 报到！点任意玩具跟我一起玩 🐷✨',
      wake: true,
    });
    emitPigAction('party');
  };

  return (
    <div className="space-y-4">
      {/* Subtle Co-Play Companion Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-secondary)]">
        <span className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-[#10B981] animate-pulse shrink-0" />
          <span>点击下方任意玩具，角落的 GG Bond 会自动现身并同步联动伴玩</span>
        </span>
        <button
          type="button"
          onClick={summonCompanion}
          className="toy-btn px-2.5 py-1 text-[11px] font-mono whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent-red)] shrink-0" />
          <span>呼叫 GG Bond</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Experiment 01: Mechanical Keyswitch Soundboard */}
        <div className="toy-card p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[var(--accent-red)]/12 border border-[var(--accent-red)]/30 flex items-center justify-center text-[var(--accent-red)] shrink-0">
                <Keyboard className="w-4 h-4" />
              </span>
              <div>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">EXP // 01</span>
                <h2 className="font-display font-bold text-xl text-[var(--text-primary)]">
                  机械键帽合成器
                </h2>
              </div>
            </div>
            <span className="min-w-[84px] text-center tabular-nums shrink-0 px-2.5 py-1 rounded-lg font-mono text-xs bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
              HITS: {pressCount}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-3">
            {KEY_SWITCHES.map((item, idx) => (
              <motion.button
                key={item.key}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ y: 3, scale: 0.96 }}
                onClick={() => handleKeyPress(item, idx)}
                className="flex flex-col items-center justify-center py-3.5 px-2 rounded-2xl bg-[var(--bg-surface-muted)] border-[1.5px] border-[var(--border-strong)] shadow-[0_4px_0_var(--border-strong)] active:shadow-none cursor-pointer select-none"
              >
                <span
                  className="font-display font-extrabold text-xl"
                  style={{ color: item.color }}
                >
                  {item.key}
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted)] mt-0.5">
                  {item.label}
                </span>
              </motion.button>
            ))}
          </div>

          <div className="min-h-[42px] flex items-center px-3.5 py-2 rounded-xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] font-mono text-xs text-[var(--text-secondary)] truncate">
            {lastPressed}
          </div>
        </div>

        {/* Experiment 02: Rust Borrow Checker Toy */}
        <div className="toy-card p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[var(--accent-blue)]/12 border border-[var(--accent-blue)]/30 flex items-center justify-center text-[var(--accent-blue)] shrink-0">
                {borrow.hasMut ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              </span>
              <div>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">EXP // 02</span>
                <h2 className="font-display font-bold text-xl text-[var(--text-primary)]">
                  Rust 借用检查器玩具
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={resetBorrow}
              className="toy-btn shrink-0 px-2.5 py-1.5 text-xs font-mono whitespace-nowrap"
              title="释放全部借用"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Drop</span>
            </button>
          </div>

          {/* Visual Slots */}
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] space-y-3">
            <div className="flex items-center justify-between gap-2 font-mono text-xs">
              <span className="text-[var(--text-secondary)] truncate">let mut value = "toybox";</span>
              <span className="font-semibold text-[var(--text-primary)] shrink-0 tabular-nums">
                {borrow.hasMut
                  ? 'EXCLUSIVE (&mut)'
                  : borrow.immutCount > 0
                  ? `SHARED (&T × ${borrow.immutCount})`
                  : 'IDLE'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 min-h-[42px] items-center">
              {borrow.hasMut && (
                <span className="px-3 py-1 rounded-lg bg-[#FF4826] text-white font-mono text-xs font-bold border border-[var(--border-strong)]">
                  &mut value (独占)
                </span>
              )}
              {Array.from({ length: borrow.immutCount }).map((_, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-lg bg-[#245BFF] text-white font-mono text-xs font-bold border border-[var(--border-strong)]"
                >
                  &value #{idx + 1}
                </span>
              ))}
              {!borrow.hasMut && borrow.immutCount === 0 && (
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  [ 暂无活跃借用 — 点击下方按钮尝试借用 ]
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={addImmut}
              className="toy-btn whitespace-nowrap px-3.5 py-2 text-xs font-mono"
            >
              + 借出 &T (只读)
            </button>
            <button
              type="button"
              onClick={addMut}
              className="toy-btn whitespace-nowrap px-3.5 py-2 text-xs font-mono !bg-[var(--accent-red)] !text-white"
            >
              + 借出 &mut T (独占)
            </button>
          </div>

          <div
            className={`min-h-[54px] flex items-center px-3.5 py-2 rounded-xl border font-mono text-xs transition-colors ${
              borrow.isError
                ? 'bg-[#FF4826]/12 border-[#FF4826]/40 text-[#D92D11] dark:text-[#FF7A63]'
                : 'bg-[var(--bg-surface-muted)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            {borrow.log}
          </div>
        </div>
      </div>
    </div>
  );
};
