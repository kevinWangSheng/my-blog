import React, { Component, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { GGBondModel } from './GGBondModel';
import type { PigModelAdapterProps } from './types';

export interface GGBondSceneProps extends PigModelAdapterProps {
  /** Compact mode for floating mini companion: hides plinth, zooms camera closer, caps DPR at [1, 1.5] */
  compact?: boolean;
}

interface ErrorBoundaryProps {
  compact?: boolean;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.compact) {
        return (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-[#F7A8B8] border-2 border-[var(--border-strong)] flex items-center justify-center text-2xl shadow-[3px_3px_0px_var(--border-strong)]">
              🐷
            </div>
          </div>
        );
      }
      return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3">
          <div className="w-24 h-24 rounded-full bg-[#F7A8B8] border-2 border-[var(--border-strong)] flex items-center justify-center text-3xl shadow-[4px_4px_0px_var(--border-strong)]">
            🐷
          </div>
          <p className="font-mono text-xs text-[var(--text-secondary)]">
            3D 潮玩展台降级为 2D 模式（当前环境不支持 WebGL）
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export const GGBondScene: React.FC<GGBondSceneProps> = ({ compact = false, ...modelProps }) => {
  const { isDark } = modelProps;

  return (
    <WebGLErrorBoundary compact={compact}>
      <Canvas
        shadows
        dpr={compact ? [1, 1.5] : [1, 2]}
        camera={compact ? { position: [0, 0.08, 3.65], fov: 35 } : { position: [0, 0.28, 4.55], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', touchAction: 'none' }}
      >
        <Suspense fallback={null}>
          {/* 3-Point Studio Lighting Rig (Key + Fill + Rim) tuned for matte PVC vinyl */}
          <ambientLight intensity={isDark ? 0.36 : 0.56} />
          {/* Key Light */}
          <directionalLight
            position={[3.2, 5.2, 4.6]}
            intensity={isDark ? 1.25 : 1.45}
            color={isDark ? '#E6F8FF' : '#FFF8EE'}
            castShadow
            shadow-mapSize={compact ? [512, 512] : [1024, 1024]}
            shadow-bias={-0.0004}
          />
          {/* Soft Front-Left Fill Light */}
          <directionalLight
            position={[-3.8, 2.2, 3.2]}
            intensity={isDark ? 0.55 : 0.52}
            color={isDark ? '#9CEEFF' : '#EBF3FF'}
          />
          {/* Back Rim Light for vinyl silhouette separation */}
          <directionalLight
            position={[-3.2, 3.0, -3.5]}
            intensity={isDark ? 1.35 : 0.65}
            color={isDark ? '#FF4D6D' : '#FFF0DC'}
          />

          {/* Procedural Studio Softbox Environment (100% offline-safe, re-bakes on theme switch) */}
          <Environment key={isDark ? 'dark' : 'light'} resolution={compact ? 128 : 256} frames={1}>
            <Lightformer
              form="rect"
              intensity={isDark ? 1.45 : 2.15}
              color={isDark ? '#C2F4FF' : '#FFFDF8'}
              position={[0, 5, 2]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[8, 4, 1]}
            />
            <Lightformer
              form="circle"
              intensity={isDark ? 2.1 : 1.4}
              color={isDark ? '#00E5FF' : '#FFE4CC'}
              position={[-5, 2, 3]}
              rotation={[0, Math.PI / 3, 0]}
              scale={4}
            />
            <Lightformer
              form="circle"
              intensity={isDark ? 1.85 : 1.3}
              color={isDark ? '#FF5588' : '#DCEBFF'}
              position={[5, 2, -1]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={4}
            />
          </Environment>

          {/* Centerpiece Fat GG Bond Vinyl Figure */}
          <GGBondModel {...modelProps} />

          {/* Minimal Vinyl Toy Display Plinth (hidden in compact mini-companion mode) */}
          {!compact && (
            <group position={[0, -0.96, 0]}>
              <mesh receiveShadow>
                <cylinderGeometry args={[1.18, 1.26, 0.14, 48]} />
                <meshStandardMaterial
                  color={isDark ? '#1B202C' : '#EAE4D8'}
                  roughness={0.55}
                  metalness={isDark ? 0.25 : 0.05}
                />
              </mesh>
              {/* Dark Mode Cyber Ambient Ring under the figure */}
              <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.02, 1.12, 48]} />
                <meshStandardMaterial
                  color={isDark ? '#00E5FF' : '#FF4826'}
                  emissive={isDark ? '#00E5FF' : '#FF4826'}
                  emissiveIntensity={isDark ? 2.1 : 0.18}
                  roughness={0.3}
                />
              </mesh>
              {isDark && <pointLight position={[0, 0.35, 0]} intensity={2.2} distance={3.5} color="#00E5FF" />}
            </group>
          )}

          {/* Soft Studio Contact Shadow resting on Plinth top (Y = -0.89) */}
          <ContactShadows
            position={[0, -0.885, 0]}
            opacity={isDark ? (compact ? 0.45 : 0.58) : compact ? 0.3 : 0.4}
            scale={compact ? 3.0 : 4.4}
            blur={2.1}
            far={2.4}
            resolution={compact ? 256 : 512}
            color={isDark ? '#001520' : '#3A3228'}
          />
        </Suspense>
      </Canvas>
    </WebGLErrorBoundary>
  );
};
