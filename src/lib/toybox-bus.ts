/**
 * Lightweight browser event bus connecting Astro Islands
 * (e.g., Bento desktop stickers <-> 3D GG Bond Pig, theme switches, easter eggs).
 */

export interface PigFocusPayload {
  source: 'ferris' | 'java' | 'gopher' | 'python' | 'typescript' | 'terminal' | 'postgres' | 'docker' | 'git' | 'easter-egg' | 'playground-synth' | 'playground-borrow' | 'clear';
  /** Normalized gaze target (-1..1 for x, -1..1 for y) */
  lookX?: number;
  lookY?: number;
  message?: string;
  /** When true, wakes/expands a collapsed FloatingPigCompanion to play along */
  wake?: boolean;
}

export function emitPigFocus(payload: PigFocusPayload): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<PigFocusPayload>('toybox:pig-focus', { detail: payload }));
}

export function onPigFocus(handler: (payload: PigFocusPayload) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const listener = (e: Event) => {
    handler((e as CustomEvent<PigFocusPayload>).detail);
  };
  window.addEventListener('toybox:pig-focus', listener);
  return () => window.removeEventListener('toybox:pig-focus', listener);
}

export function emitPigAction(action: 'poke' | 'party' | 'reset'): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('toybox:pig-action', { detail: { action } }));
}

export function onPigAction(handler: (action: 'poke' | 'party' | 'reset') => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const listener = (e: Event) => {
    handler((e as CustomEvent<{ action: 'poke' | 'party' | 'reset' }>).detail.action);
  };
  window.addEventListener('toybox:pig-action', listener);
  return () => window.removeEventListener('toybox:pig-action', listener);
}

export function getThemeIsDark(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

export function toggleTheme(): boolean {
  if (typeof document === 'undefined') return false;
  const nextDark = !document.documentElement.classList.contains('dark');
  document.documentElement.classList.toggle('dark', nextDark);
  try {
    window.localStorage.setItem('toybox-theme', nextDark ? 'dark' : 'light');
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent('toybox:theme-change', { detail: { isDark: nextDark } }));
  return nextDark;
}

export function onThemeChange(handler: (isDark: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const listener = (e: Event) => {
    handler((e as CustomEvent<{ isDark: boolean }>).detail.isDark);
  };
  window.addEventListener('toybox:theme-change', listener);
  return () => window.removeEventListener('toybox:theme-change', listener);
}

let lastHeroVisible = false;

export function emitHeroVisibility(visible: boolean): void {
  lastHeroVisible = visible;
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<{ visible: boolean }>('toybox:hero-visibility', { detail: { visible } })
  );
}

export function getHeroVisibility(): boolean {
  return lastHeroVisible;
}

export function onHeroVisibility(handler: (visible: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const listener = (e: Event) => {
    handler((e as CustomEvent<{ visible: boolean }>).detail.visible);
  };
  window.addEventListener('toybox:hero-visibility', listener);
  return () => window.removeEventListener('toybox:hero-visibility', listener);
}
