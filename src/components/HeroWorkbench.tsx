import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sparkles, Sun, Volume2, VolumeX, ArrowDownRight } from 'lucide-react';
import { GGBondScene } from './three/GGBondScene';
import { PIG_QUOTES, type PigGazeTarget } from './three/types';
import {
  emitHeroVisibility,
  getThemeIsDark,
  onPigAction,
  onPigFocus,
  onThemeChange,
  toggleTheme,
} from '../lib/toybox-bus';
import {
  isSoundEnabled,
  playMechanicalClick,
  playThemeSwitch,
  setSoundEnabled,
} from '../lib/sound';

export const HeroWorkbench: React.FC = () => {
  const [isDark, setIsDark] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [pokeSignal, setPokeSignal] = useState(0);
  const [partySignal, setPartySignal] = useState(0);
  const [isDraggingPig, setIsDraggingPig] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [externalGaze, setExternalGaze] = useState<PigGazeTarget>({ x: 0, y: 0, active: false });

  const bubbleTimeoutRef = useRef<number | null>(null);
  const quoteIndexRef = useRef(0);
  const heroStageRef = useRef<HTMLDivElement | null>(null);

  const showBubble = useCallback((text: string, duration = 2600) => {
    setBubbleText(text);
    if (bubbleTimeoutRef.current) {
      window.clearTimeout(bubbleTimeoutRef.current);
    }
    bubbleTimeoutRef.current = window.setTimeout(() => {
      setBubbleText(null);
    }, duration);
  }, []);

  useEffect(() => {
    setIsDark(getThemeIsDark());
    setSoundOn(isSoundEnabled());

    const offTheme = onThemeChange((dark) => {
      setIsDark(dark);
    });

    const offFocus = onPigFocus((payload) => {
      if (payload.source === 'clear') {
        setExternalGaze({ x: 0, y: 0, active: false });
        return;
      }
      setExternalGaze({
        x: payload.lookX ?? 0,
        y: payload.lookY ?? -0.5,
        active: true,
      });
      if (payload.message) {
        showBubble(payload.message, 2500);
      }
    });

    const offAction = onPigAction((action) => {
      if (action === 'poke') {
        setPokeSignal((n) => n + 1);
      } else if (action === 'party') {
        setPartySignal((n) => n + 1);
      }
    });

    const handleSoundChange = (e: Event) => {
      const enabled = (e as CustomEvent<{ enabled: boolean }>).detail.enabled;
      setSoundOn(enabled);
    };
    window.addEventListener('toybox:sound-change', handleSoundChange);

    return () => {
      offTheme();
      offFocus();
      offAction();
      window.removeEventListener('toybox:sound-change', handleSoundChange);
      if (bubbleTimeoutRef.current) window.clearTimeout(bubbleTimeoutRef.current);
    };
  }, [showBubble]);

  // Broadcast Hero 3D stage visibility so FloatingPigCompanion never runs a second WebGL Canvas simultaneously
  useEffect(() => {
    const el = heroStageRef.current;
    if (!el) return;

    const checkRectVisible = () => {
      const rect = el.getBoundingClientRect();
      return rect.bottom > 60 && rect.top < window.innerHeight;
    };

    const initialVisible = checkRectVisible();
    setIsHeroVisible(initialVisible);
    emitHeroVisibility(initialVisible);

    if (typeof IntersectionObserver === 'undefined') {
      return () => emitHeroVisibility(false);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting && entry.intersectionRatio > 0.05;
        setIsHeroVisible(visible);
        emitHeroVisibility(visible);
      },
      { threshold: [0, 0.05, 0.15] }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      emitHeroVisibility(false);
    };
  }, []);

  const handleThemeToggle = useCallback(() => {
    const nextDark = toggleTheme();
    playThemeSwitch(nextDark);
    showBubble(nextDark ? '暗黑极客模式启动 ⚡ 墨镜充能完毕' : '切回明亮工作台 ☀️ 继续搬砖', 2200);
  }, [showBubble]);

  const handleSoundToggle = useCallback(() => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    showBubble(next ? '机械微音效已开启 🔊 咔哒！' : '已静音 🔇 保持专注', 1800);
  }, [soundOn, showBubble]);

  const handlePoke = useCallback(() => {
    const quote = PIG_QUOTES[quoteIndexRef.current % PIG_QUOTES.length];
    quoteIndexRef.current += 1;
    showBubble(quote, 2600);
  }, [showBubble]);

  const handleRandomEasterEgg = useCallback(() => {
    playMechanicalClick();
    setPartySignal((n) => n + 1);
    const eggs = [
      '触发隐藏动作：360° 潮玩托马斯回旋！✨',
      '发现彩蛋：Rust 借用检查器对你露出了微笑 🦀',
      'GG Bond 能量满格！今天零回滚 🚀',
    ];
    showBubble(eggs[Math.floor(Math.random() * eggs.length)], 2800);
  }, [showBubble]);

  const handleDragStateChange = useCallback(
    (dragging: boolean) => {
      setIsDraggingPig(dragging);
      if (dragging) {
        showBubble('哎呀哎呀！放我下来，披风要吹翻啦！', 2400);
      }
    },
    [showBubble]
  );

  return (
    <section className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 lg:pt-10 lg:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left: Identity & Tactile Workbench Controls */}
        <div className="lg:col-span-5 flex flex-col gap-5 order-2 lg:order-1">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[var(--bg-surface)] border-[1.5px] border-[var(--border-strong)] shadow-[2px_2px_0px_var(--border-strong)] font-mono text-[11px] font-semibold tracking-wider text-[var(--text-secondary)]">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            <span>WORKBENCH // FIG-01</span>
          </div>

          <div className="space-y-3">
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-[1.08] text-[var(--text-primary)]">
              工程师的
              <span className="relative inline-block mx-1.5 px-2.5 py-0.5 rounded-xl bg-[var(--accent-red)] text-white -rotate-1 border-[1.5px] border-[var(--border-strong)] shadow-[3px_3px_0px_var(--border-strong)]">
                潮玩
              </span>
              工作台
            </h1>
            <p className="text-base sm:text-[17px] leading-relaxed text-[var(--text-secondary)] max-w-md">
              日常写 <strong className="text-[var(--text-primary)] font-semibold">Java</strong>，业余折腾{' '}
              <strong className="text-[var(--text-primary)] font-semibold">Rust</strong> 与各种好玩的小玩具。
              这里不放简历，只放经得起回看的技术笔记和能随时把玩的小机关。
            </p>
          </div>

          {/* Physical Toybox Quick Controls */}
          <div className="toy-card p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider">
              <span>DESK CONTROLS</span>
              <span className="inline-grid justify-items-end tabular-nums">
                <span
                  className={`col-start-1 row-start-1 whitespace-nowrap ${isDark ? 'visible' : 'invisible'}`}
                  aria-hidden={!isDark}
                >
                  MODE: GEEK
                </span>
                <span
                  className={`col-start-1 row-start-1 whitespace-nowrap ${!isDark ? 'visible' : 'invisible'}`}
                  aria-hidden={isDark}
                >
                  MODE: STUDIO
                </span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Day / Night Switch — CSS Grid overlap locks exact width across all fonts */}
              <button
                type="button"
                onClick={handleThemeToggle}
                className="toy-btn justify-center whitespace-nowrap px-3.5 py-2 text-xs sm:text-sm"
                aria-pressed={isDark}
              >
                <span className="inline-grid items-center justify-items-center">
                  <span
                    className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      isDark ? 'visible' : 'invisible'
                    }`}
                    aria-hidden={!isDark}
                  >
                    <Moon className="w-4 h-4 shrink-0 text-[#00E5FF]" />
                    <span>暗黑极客</span>
                  </span>
                  <span
                    className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      !isDark ? 'visible' : 'invisible'
                    }`}
                    aria-hidden={isDark}
                  >
                    <Sun className="w-4 h-4 shrink-0 text-[#F59E0B]" />
                    <span>明亮工作台</span>
                  </span>
                </span>
              </button>

              {/* Micro-SFX Switch — CSS Grid overlap locks exact width across all fonts */}
              <button
                type="button"
                onClick={handleSoundToggle}
                className={`toy-btn justify-center whitespace-nowrap px-3.5 py-2 text-xs sm:text-sm ${
                  soundOn ? '!border-[var(--accent-blue)]' : ''
                }`}
                aria-pressed={soundOn}
              >
                <span className="inline-grid items-center justify-items-center">
                  <span
                    className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      soundOn ? 'visible' : 'invisible'
                    }`}
                    aria-hidden={!soundOn}
                  >
                    <Volume2 className="w-4 h-4 shrink-0 text-[var(--accent-blue)]" />
                    <span>音效开</span>
                  </span>
                  <span
                    className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      !soundOn ? 'visible' : 'invisible'
                    }`}
                    aria-hidden={soundOn}
                  >
                    <VolumeX className="w-4 h-4 shrink-0 text-[var(--text-muted)]" />
                    <span>静音</span>
                  </span>
                </span>
              </button>

              {/* Random Easter Egg Trigger */}
              <button
                type="button"
                onClick={handleRandomEasterEgg}
                className="toy-btn whitespace-nowrap px-3.5 py-2 text-xs sm:text-sm !bg-[var(--accent-red)] !text-white"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>随机彩蛋</span>
              </button>
            </div>
          </div>

          {/* Direct link to Notes Drawer */}
          <div className="flex items-center gap-4 pt-1">
            <a
              href="/notes"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-red)] transition-colors group"
            >
              <span>打开干货抽屉（Notes）</span>
              <ArrowDownRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>
            <span className="text-[var(--border-strong)] opacity-30">/</span>
            <a
              href="/playground"
              className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent-blue)] transition-colors"
            >
              去实验田逛逛 →
            </a>
          </div>
        </div>

        {/* Right / Centerpiece: 3D GG Bond Vinyl Toy Stage */}
        <div className="lg:col-span-7 order-1 lg:order-2 relative">
          {/* Comic / Toybox Speech Bubble:
              - Mobile (< sm): floats cleanly above the stage card so it never covers GG Bond's head
              - Desktop (sm+): sits in the empty upper-right space with a left-pointing comic tail */}
          <div className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-[92%] max-w-xs z-50 flex justify-center sm:bottom-auto sm:mb-0 sm:top-14 sm:right-4 sm:left-auto sm:translate-x-0 sm:w-auto sm:max-w-[210px] sm:z-20 sm:justify-end">
            <AnimatePresence mode="wait">
              {bubbleText && (
                <motion.div
                  key={bubbleText}
                  initial={{ opacity: 0, y: 8, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.92, transition: { duration: 0.1 } }}
                  transition={{ type: 'spring', stiffness: 480, damping: 26 }}
                  className="relative px-3.5 py-2 rounded-2xl bg-[var(--bg-elevated)] border-[1.5px] border-[var(--border-strong)] shadow-[3px_3px_0px_var(--border-strong)] text-xs sm:text-[13px] leading-snug font-semibold text-[var(--text-primary)] text-center sm:text-left"
                >
                  {bubbleText}
                  {/* Mobile tail: bottom-center pointing down toward stage */}
                  <span
                    aria-hidden="true"
                    className="sm:hidden absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-[var(--bg-elevated)] border-r-[1.5px] border-b-[1.5px] border-[var(--border-strong)]"
                  />
                  {/* Desktop tail: left edge pointing toward GG Bond's head */}
                  <span
                    aria-hidden="true"
                    className="hidden sm:block absolute -left-1.5 top-4 w-3 h-3 rotate-45 bg-[var(--bg-elevated)] border-l-[1.5px] border-b-[1.5px] border-[var(--border-strong)]"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div
            ref={heroStageRef}
            data-hero-stage="true"
            className="toy-card hero-stage-glow relative h-[380px] sm:h-[440px] lg:h-[470px] w-full overflow-hidden select-none"
          >
            {/* Top Collector-Box Spec Header */}
            <div className="pointer-events-none absolute top-3.5 left-4 right-4 z-10 flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-[var(--bg-surface)]/90 border border-[var(--border-subtle)] font-semibold text-[var(--text-primary)]">
                  GG-BOND // GEEK ED.
                </span>
                <span className="hidden sm:inline">VINYL PVC · MATTE</span>
              </div>
              <span className="inline-grid justify-items-center px-2 py-0.5 rounded-md bg-[var(--bg-surface)]/90 border border-[var(--border-subtle)]">
                <span
                  className={`col-start-1 row-start-1 whitespace-nowrap ${isDraggingPig ? 'visible' : 'invisible'}`}
                  aria-hidden={!isDraggingPig}
                >
                  LIFTED
                </span>
                <span
                  className={`col-start-1 row-start-1 whitespace-nowrap ${!isDraggingPig ? 'visible' : 'invisible'}`}
                  aria-hidden={isDraggingPig}
                >
                  INTERACTIVE 3D
                </span>
              </span>
            </div>

            {/* Live R3F 3D Canvas (unmounted when off-screen so only 1 WebGL Canvas exists at a time) */}
            {isHeroVisible && (
              <GGBondScene
                isDark={isDark}
                externalGaze={externalGaze}
                pokeSignal={pokeSignal}
                partySignal={partySignal}
                onPoke={handlePoke}
                onSunglassesClick={handleThemeToggle}
                onDragStateChange={handleDragStateChange}
              />
            )}

            {/* Bottom Interaction Hints */}
            <div className="pointer-events-none absolute bottom-3 left-4 right-4 z-10 flex flex-wrap items-center justify-center sm:justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
              <div className="flex items-center gap-2 bg-[var(--bg-surface)]/85 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-[var(--border-subtle)]">
                <span>👆 点击弹跳</span>
                <span>·</span>
                <span>🕶️ 点墨镜切暗黑</span>
                <span>·</span>
                <span>✋ 拖起把玩</span>
              </div>
              <span className="hidden sm:inline bg-[var(--bg-surface)]/85 px-2 py-1 rounded-lg border border-[var(--border-subtle)]">
                SERIES 01
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
