import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GripHorizontal, Minus } from 'lucide-react';
import { PIG_QUOTES, type PigGazeTarget } from './three/types';

const LazyGGBondScene = React.lazy(() =>
  import('./three/GGBondScene').then((mod) => ({ default: mod.GGBondScene }))
);
import {
  getThemeIsDark,
  onHeroVisibility,
  onPigAction,
  onPigFocus,
  onThemeChange,
  toggleTheme,
} from '../lib/toybox-bus';
import { playMechanicalClick, playThemeSwitch } from '../lib/sound';

const DOCK_STORAGE_KEY = 'toybox-pig-dock';
const COLLAPSED_STORAGE_KEY = 'toybox-pig-collapsed';

const EDGE_MARGIN = 16;
const TOP_SAFE_MARGIN = 76;
const READING_WIDGET_CLEARANCE = 92;

interface DockPreference {
  edge: 'left' | 'right';
  /** Normalized vertical position 0 (top) .. 1 (bottom) */
  yRatio: number;
}

const DEFAULT_DOCK: DockPreference = {
  edge: 'right',
  yRatio: 1,
};

function readDockPreference(): DockPreference {
  if (typeof window === 'undefined') return DEFAULT_DOCK;
  try {
    const raw = window.localStorage.getItem(DOCK_STORAGE_KEY);
    if (!raw) return DEFAULT_DOCK;
    const parsed = JSON.parse(raw) as Partial<DockPreference>;
    const edge = parsed.edge === 'left' || parsed.edge === 'right' ? parsed.edge : 'right';
    const yRatio =
      typeof parsed.yRatio === 'number' && Number.isFinite(parsed.yRatio)
        ? Math.min(Math.max(parsed.yRatio, 0), 1)
        : 1;
    return { edge, yRatio };
  } catch {
    return DEFAULT_DOCK;
  }
}

function saveDockPreference(pref: DockPreference): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DOCK_STORAGE_KEY, JSON.stringify(pref));
  } catch {
    // ignore storage errors
  }
}

function readDesktopCollapsedPref(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(COLLAPSED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function saveDesktopCollapsedPref(collapsed: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COLLAPSED_STORAGE_KEY, collapsed ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

function getSafeViewport(): { width: number; height: number } {
  if (typeof window === 'undefined') return { width: 1280, height: 800 };
  const docEl = document.documentElement;
  const vv = window.visualViewport;
  const widthCandidates = [
    window.innerWidth,
    docEl?.clientWidth || window.innerWidth,
    vv?.width || window.innerWidth,
  ].filter((n) => typeof n === 'number' && n > 0);
  const heightCandidates = [
    window.innerHeight,
    docEl?.clientHeight || window.innerHeight,
    vv?.height || window.innerHeight,
  ].filter((n) => typeof n === 'number' && n > 0);
  return {
    width: Math.floor(Math.min(...widthCandidates)),
    height: Math.floor(Math.min(...heightCandidates)),
  };
}

/** Minimal 2D GG Bond avatar used in dormant / collapsed badge state (zero WebGL cost) */
const DormantPigAvatar: React.FC<{ isDark: boolean }> = ({ isDark }) => (
  <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none" aria-hidden="true">
    <circle cx="11" cy="11" r="5" fill="#F7A8B8" stroke="var(--border-strong)" strokeWidth="2" />
    <circle cx="29" cy="11" r="5" fill="#F7A8B8" stroke="var(--border-strong)" strokeWidth="2" />
    <circle cx="20" cy="21" r="12" fill="#F7A8B8" stroke="var(--border-strong)" strokeWidth="2" />
    <rect
      x="9"
      y="14.5"
      width="9.5"
      height="6.5"
      rx="2.5"
      fill="#181715"
      stroke={isDark ? '#00E5FF' : 'none'}
      strokeWidth={isDark ? '1' : '0'}
    />
    <rect
      x="21.5"
      y="14.5"
      width="9.5"
      height="6.5"
      rx="2.5"
      fill="#181715"
      stroke={isDark ? '#00E5FF' : 'none'}
      strokeWidth={isDark ? '1' : '0'}
    />
    <rect x="18.5" y="17" width="3" height="1.8" fill="#181715" />
    <ellipse cx="20" cy="24.5" rx="4.5" ry="3.2" fill="#FF8DA1" stroke="#181715" strokeWidth="1.5" />
    <circle cx="18.4" cy="24.5" r="0.9" fill="#181715" />
    <circle cx="21.6" cy="24.5" r="0.9" fill="#181715" />
  </svg>
);

export const FloatingPigCompanion: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [detached, setDetached] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [hasReadingWidget, setHasReadingWidget] = useState(false);
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });
  const [collapsed, setCollapsed] = useState(false);

  const [dock, setDock] = useState<DockPreference>(DEFAULT_DOCK);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);

  const [pokeSignal, setPokeSignal] = useState(0);
  const [partySignal, setPartySignal] = useState(0);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [externalGaze, setExternalGaze] = useState<PigGazeTarget>({ x: 0, y: 0, active: false });

  const bubbleTimeoutRef = useRef<number | null>(null);
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const quoteIndexRef = useRef(0);
  const heroVisibleRef = useRef(heroVisible);
  const collapsedRef = useRef(collapsed);
  const isReadingModeRef = useRef(isReadingMode);
  const isMobileRef = useRef(viewport.width < 640);
  const heroObserverRef = useRef<IntersectionObserver | null>(null);

  const dragSessionRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
    moved: boolean;
    mode: 'window' | 'badge';
  } | null>(null);

  heroVisibleRef.current = heroVisible;
  collapsedRef.current = collapsed;
  isReadingModeRef.current = isReadingMode;
  isMobileRef.current = viewport.width < 640;

  const isMobile = viewport.width < 640;

  // Dimensions of the companion depending on collapsed vs expanded & desktop vs mobile
  const widgetWidth = collapsed ? 48 : isMobile ? 132 : 160;
  const widgetHeight = collapsed ? 48 : isMobile ? 172 : 206; // includes subtle top grip pill

  const showBubble = useCallback((text: string, duration = 2600) => {
    setBubbleText(text);
    if (bubbleTimeoutRef.current) {
      window.clearTimeout(bubbleTimeoutRef.current);
    }
    bubbleTimeoutRef.current = window.setTimeout(() => {
      setBubbleText(null);
    }, duration);
  }, []);

  // Compute docked coordinates from dock preference + current viewport
  const getDockedCoords = useCallback(
    (pref: DockPreference, w: number, h: number, vp: { width: number; height: number }, readingWidgetPresent: boolean) => {
      const x = pref.edge === 'left' ? EDGE_MARGIN : Math.max(EDGE_MARGIN, vp.width - w - EDGE_MARGIN);
      const bottomMargin =
        readingWidgetPresent && pref.edge === 'right' ? READING_WIDGET_CLEARANCE : EDGE_MARGIN;
      const minY = TOP_SAFE_MARGIN;
      const maxY = Math.max(minY, vp.height - h - bottomMargin);
      const y = minY + pref.yRatio * (maxY - minY);
      return { x, y, minY, maxY };
    },
    []
  );

  // Sync route context (Hero presence, reading mode, theme, collapse state)
  const syncPageState = useCallback(() => {
    if (typeof window === 'undefined') return;

    if (anchorRef.current && !anchorRef.current.isConnected) {
      setDetached(true);
      return;
    }

    const reading = document.body.classList.contains('reading-mode');
    const readingWidget = Boolean(document.getElementById('reading-pig-widget'));
    const safeVp = getSafeViewport();
    const mobile = safeVp.width < 640;

    setIsReadingMode(reading);
    setHasReadingWidget(readingWidget);
    setIsDark(getThemeIsDark());
    setViewport(safeVp);

    // Reading mode & mobile narrow viewports auto-collapse to keep content unobstructed
    if (reading || mobile) {
      setCollapsed(true);
    } else {
      setCollapsed(readDesktopCollapsedPref());
    }

    // Re-attach Hero IntersectionObserver if this route has the Hero 3D stage
    if (heroObserverRef.current) {
      heroObserverRef.current.disconnect();
      heroObserverRef.current = null;
    }

    const heroEl = document.querySelector('[data-hero-stage]');
    if (!heroEl) {
      setHeroVisible(false);
    } else {
      const rect = heroEl.getBoundingClientRect();
      const initiallyVisible = rect.bottom > 60 && rect.top < window.innerHeight;
      setHeroVisible(initiallyVisible);

      if (typeof IntersectionObserver !== 'undefined') {
        const obs = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (!entry) return;
            setHeroVisible(entry.isIntersecting && entry.intersectionRatio > 0.05);
          },
          { threshold: [0, 0.05, 0.15] }
        );
        obs.observe(heroEl);
        heroObserverRef.current = obs;
      }
    }
  }, []);

  useEffect(() => {
    if (detached) return;

    setMounted(true);
    setDock(readDockPreference());
    syncPageState();

    const handleResize = () => {
      setViewport(getSafeViewport());
    };

    const handleAfterSwap = () => {
      setIsDark(getThemeIsDark());
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.visualViewport?.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('astro:after-swap', handleAfterSwap);
    document.addEventListener('astro:page-load', syncPageState);

    const offHero = onHeroVisibility((visible) => {
      setHeroVisible(visible);
    });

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

      if (payload.wake && !heroVisibleRef.current && collapsedRef.current) {
        collapsedRef.current = false;
        setCollapsed(false);
        if (!isReadingModeRef.current && !isMobileRef.current) {
          saveDesktopCollapsedPref(false);
        }
      }

      if (!heroVisibleRef.current && (!collapsedRef.current || payload.wake) && payload.message) {
        showBubble(payload.message, 2500);
      }
    });

    const offAction = onPigAction((action) => {
      if (heroVisibleRef.current || collapsedRef.current) return;
      if (action === 'poke') {
        setPokeSignal((n) => n + 1);
      } else if (action === 'party') {
        setPartySignal((n) => n + 1);
      }
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
      document.removeEventListener('astro:after-swap', handleAfterSwap);
      document.removeEventListener('astro:page-load', syncPageState);
      offHero();
      offTheme();
      offFocus();
      offAction();
      if (heroObserverRef.current) {
        heroObserverRef.current.disconnect();
      }
      if (bubbleTimeoutRef.current) {
        window.clearTimeout(bubbleTimeoutRef.current);
      }
    };
  }, [detached, showBubble, syncPageState]);

  const handleThemeToggle = useCallback(() => {
    const nextDark = toggleTheme();
    playThemeSwitch(nextDark);
    showBubble(nextDark ? '暗黑极客模式启动 ⚡' : '切回明亮工作台 ☀️', 2200);
  }, [showBubble]);

  const handlePoke = useCallback(() => {
    const quote = PIG_QUOTES[quoteIndexRef.current % PIG_QUOTES.length];
    quoteIndexRef.current += 1;
    showBubble(quote, 2600);
  }, [showBubble]);

  const handleDragPigStateChange = useCallback(
    (dragging: boolean) => {
      if (dragging) {
        showBubble('哎呀！披风要吹翻啦！', 2200);
      }
    },
    [showBubble]
  );

  const handleCollapse = useCallback(() => {
    playMechanicalClick();
    setCollapsed(true);
    setBubbleText(null);
    if (!isReadingMode && !isMobile) {
      saveDesktopCollapsedPref(true);
    }
  }, [isReadingMode, isMobile]);

  const handleExpand = useCallback(() => {
    playMechanicalClick();
    setCollapsed(false);
    if (!isReadingMode && !isMobile) {
      saveDesktopCollapsedPref(false);
    }
    showBubble('GG Bond 上线陪你摸鱼 ✨', 2000);
  }, [isReadingMode, isMobile, showBubble]);

  // Pointer drag-to-dock handlers (mouse + touch)
  const dockedCoords = getDockedCoords(dock, widgetWidth, widgetHeight, viewport, hasReadingWidget);
  const currentX = dragPos ? dragPos.x : dockedCoords.x;
  const currentY = dragPos ? dragPos.y : dockedCoords.y;

  const startDrag = useCallback(
    (e: React.PointerEvent<HTMLElement>, mode: 'window' | 'badge') => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragSessionRef.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startX: currentX,
        startY: currentY,
        moved: false,
        mode,
      };
    },
    [currentX, currentY]
  );

  const moveDrag = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const session = dragSessionRef.current;
      if (!session || session.pointerId !== e.pointerId) return;
      const dx = e.clientX - session.startClientX;
      const dy = e.clientY - session.startClientY;
      if (!session.moved && Math.hypot(dx, dy) > 6) {
        session.moved = true;
      }
      if (!session.moved) return;

      const nextX = clamp(session.startX + dx, EDGE_MARGIN, viewport.width - widgetWidth - EDGE_MARGIN);
      const nextY = clamp(session.startY + dy, TOP_SAFE_MARGIN, viewport.height - widgetHeight - EDGE_MARGIN);
      setDragPos({ x: nextX, y: nextY });
    },
    [viewport.height, viewport.width, widgetHeight, widgetWidth]
  );

  const endDrag = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const session = dragSessionRef.current;
      if (!session || session.pointerId !== e.pointerId) return;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      dragSessionRef.current = null;

      if (!session.moved) {
        if (session.mode === 'badge') {
          handleExpand();
        }
        return;
      }

      const finalX = dragPos ? dragPos.x : currentX;
      const finalY = dragPos ? dragPos.y : currentY;
      const centerX = finalX + widgetWidth / 2;
      const snappedEdge: 'left' | 'right' = centerX < viewport.width / 2 ? 'left' : 'right';

      const bottomMargin =
        hasReadingWidget && snappedEdge === 'right' ? READING_WIDGET_CLEARANCE : EDGE_MARGIN;
      const minY = TOP_SAFE_MARGIN;
      const maxY = Math.max(minY, viewport.height - widgetHeight - bottomMargin);
      const yRatio = maxY > minY ? clamp((finalY - minY) / (maxY - minY), 0, 1) : 1;

      const nextDock: DockPreference = { edge: snappedEdge, yRatio };
      setDock(nextDock);
      saveDockPreference(nextDock);
      setDragPos(null);
    },
    [
      currentX,
      currentY,
      dragPos,
      handleExpand,
      hasReadingWidget,
      viewport.height,
      viewport.width,
      widgetHeight,
      widgetWidth,
    ]
  );

  if (!mounted || detached) return null;

  // Hide completely (and unmount WebGL Canvas) whenever the Hero 3D stage is visible or on reading pages
  const isVisible = !heroVisible && !isReadingMode;

  // Quadrant calculation for speech bubble auto-flip
  const effectiveEdge: 'left' | 'right' =
    currentX + widgetWidth / 2 < viewport.width / 2 ? 'left' : 'right';
  const bubbleBelow = currentY < viewport.height * 0.32;

  return (
    <>
      <span ref={anchorRef} className="hidden" aria-hidden="true" />
      <AnimatePresence>
      {isVisible && (
        <motion.div
          key="floating-pig-companion"
          initial={{ opacity: 0, scale: 0.84 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.82 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          data-floating-pig="true"
          data-collapsed={collapsed ? 'true' : 'false'}
          style={{
            position: 'fixed',
            left: `${currentX}px`,
            top: `${currentY}px`,
            width: `${widgetWidth}px`,
            height: `${widgetHeight}px`,
            transition: dragPos
              ? 'none'
              : 'left 260ms cubic-bezier(0.22, 1, 0.36, 1), top 260ms cubic-bezier(0.22, 1, 0.36, 1), width 200ms ease, height 200ms ease',
          }}
          className="pointer-events-none z-40 select-none"
        >
          {/* Adaptive Speech Bubble (auto-flips direction by docked quadrant) */}
          <AnimatePresence mode="wait">
            {!collapsed && bubbleText && (
              <motion.div
                key={bubbleText}
                initial={{ opacity: 0, y: bubbleBelow ? -6 : 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: bubbleBelow ? -4 : 4, scale: 0.92, transition: { duration: 0.1 } }}
                transition={{ type: 'spring', stiffness: 460, damping: 26 }}
                className={`pointer-events-none absolute z-30 w-max max-w-[min(220px,calc(100vw-32px))] px-3 py-1.5 rounded-2xl bg-[var(--bg-elevated)] border-[1.5px] border-[var(--border-strong)] shadow-[3px_3px_0px_var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] leading-snug ${
                  bubbleBelow ? 'top-full mt-2' : 'bottom-full mb-2'
                } ${effectiveEdge === 'left' ? 'left-0' : 'right-0'}`}
              >
                {bubbleText}
                <span
                  aria-hidden="true"
                  className={`absolute w-2.5 h-2.5 rotate-45 bg-[var(--bg-elevated)] border-[var(--border-strong)] ${
                    bubbleBelow
                      ? '-top-[6px] border-l-[1.5px] border-t-[1.5px]'
                      : '-bottom-[6px] border-r-[1.5px] border-b-[1.5px]'
                  } ${effectiveEdge === 'left' ? 'left-5' : 'right-5'}`}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {collapsed ? (
            /* Dormant / Collapsed Minimal Circular Badge (NO WebGL Canvas mounted) */
            <button
              type="button"
              onPointerDown={(e) => startDrag(e, 'badge')}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              aria-label="唤醒迷你 GG Bond 桌宠（可拖拽停靠）"
              title="点击唤醒桌宠 · 拖拽可停靠边缘"
              style={{ touchAction: 'none' }}
              className="pointer-events-auto group relative w-12 h-12 rounded-full bg-[var(--bg-surface)] border-[1.5px] border-[var(--border-strong)] shadow-[3px_3px_0px_var(--border-strong)] flex items-center justify-center cursor-grab active:cursor-grabbing transition-transform duration-150 hover:-translate-y-0.5"
            >
              <DormantPigAvatar isDark={isDark} />
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 px-1 py-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-strong)] font-mono text-[8px] font-bold leading-none text-[var(--text-muted)]"
              >
                zZ
              </span>
            </button>
          ) : (
            /* Expanded Borderless Transparent Mini Companion */
            <div className="relative w-full h-full flex flex-col items-center">
              {/* Compact Floating Control Pill: Drag-to-dock handle + Collapse/Sleep button */}
              <div className="pointer-events-auto flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[var(--bg-surface)]/85 backdrop-blur-md border border-[var(--border-strong)]/70 shadow-[2px_2px_0px_var(--border-strong)] opacity-75 hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="拖拽停靠桌宠位置"
                  title="拖拽移动到任意边缘停靠"
                  onPointerDown={(e) => startDrag(e, 'window')}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  style={{ touchAction: 'none' }}
                  className="flex items-center gap-1 px-1 py-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-grab active:cursor-grabbing"
                >
                  <GripHorizontal className="w-3.5 h-3.5" />
                  <span className="font-mono text-[9px] font-semibold tracking-wider">DRAG</span>
                </div>
                <span className="w-px h-3 bg-[var(--border-subtle)]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={handleCollapse}
                  aria-label="收起迷你桌宠进入休眠"
                  title="收起为角标徽章"
                  className="p-0.5 rounded-full text-[var(--text-muted)] hover:text-[var(--accent-red)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Borderless Transparent 3D Viewport */}
              <div
                className="pointer-events-auto relative w-full flex-1"
                style={{
                  width: isMobile ? '132px' : '160px',
                  height: isMobile ? '148px' : '180px',
                }}
              >
                <Suspense fallback={null}>
                  <LazyGGBondScene
                    compact
                    isDark={isDark}
                    externalGaze={externalGaze}
                    pokeSignal={pokeSignal}
                    partySignal={partySignal}
                    onPoke={handlePoke}
                    onSunglassesClick={handleThemeToggle}
                    onDragStateChange={handleDragPigStateChange}
                  />
                </Suspense>
              </div>
            </div>
          )}
        </motion.div>
      )}
      </AnimatePresence>
    </>
  );
};
