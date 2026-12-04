/**
 * Modular rig contract for the 3D GG Bond Vinyl Toy.
 * Phase 1 uses procedural Three.js geometry; future upgrades can swap in
 * a Blender-exported multi-part .glb (with groups: head, ears, sunglasses,
 * body, arms, cape) using this exact interface.
 */

export interface PigGazeTarget {
  x: number; // -1 (left) to 1 (right)
  y: number; // -1 (down) to 1 (up)
  active: boolean;
}

export interface PigModelAdapterProps {
  isDark: boolean;
  /** External gaze override from desktop ornaments (e.g. Ferris / Java cup) */
  externalGaze: PigGazeTarget;
  /** Incrementing trigger to fire a bounce + sunglasses slip */
  pokeSignal: number;
  /** Incrementing trigger for a celebratory spin/party */
  partySignal: number;
  /** Called when the user clicks the body/head (not a drag) */
  onPoke: () => void;
  /** Called specifically when clicking the sunglasses to toggle Day/Night */
  onSunglassesClick: () => void;
  /** Called when drag lift starts or ends */
  onDragStateChange: (dragging: boolean) => void;
}

export const PIG_QUOTES = [
  '别戳了，这轮 Eval 刚跑到 99% 🧪',
  'Harness 写得好，Agent 通宵不翻车 🛠️',
  'Context 又快塞满了，先压缩一波再聊 📦',
  '工具调用全绿，今天运气拉满！',
  '男神从不硬调 Prompt，只建评测闭环 😎',
  '墨镜一戴，Token 省一半 ⚡',
  '这叫结构化摸鱼，懂吗？',
  '别拎太高，披风要吹翻啦！',
] as const;
