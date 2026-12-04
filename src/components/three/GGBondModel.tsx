import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { PigModelAdapterProps } from './types';
import { playBoing, playDrop, playPickup } from '../../lib/sound';
import { withBase } from '../../lib/url';

const MODEL_PATH = withBase('/models/ggbond.glb');
const PLINTH_TOP_Y = -0.89;

const damp = THREE.MathUtils.damp;

interface OptionalRigBones {
  head: THREE.Object3D | null;
  leftArm: THREE.Object3D | null;
  rightArm: THREE.Object3D | null;
  leftLeg: THREE.Object3D | null;
  rightLeg: THREE.Object3D | null;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function findBone(root: THREE.Object3D, patterns: RegExp[]): THREE.Object3D | null {
  let found: THREE.Object3D | null = null;
  root.traverse((obj) => {
    if (found) return;
    const isBoneLike = obj.type === 'Bone' || obj.name.length > 0;
    if (!isBoneLike || obj === root) return;
    if (patterns.some((p) => p.test(obj.name))) {
      found = obj;
    }
  });
  return found;
}

export const GGBondModel: React.FC<PigModelAdapterProps> = ({
  isDark,
  externalGaze,
  pokeSignal,
  partySignal,
  onPoke,
  onSunglassesClick,
  onDragStateChange,
}) => {
  const { viewport, gl } = useThree();
  const { scene: gltfScene } = useGLTF(MODEL_PATH);

  // Articulated rig refs
  const rootRef = useRef<THREE.Group>(null);
  const gazeGroupRef = useRef<THREE.Group>(null);
  const sunglassesRef = useRef<THREE.Group>(null);
  const capeRef = useRef<THREE.Group>(null);
  const bonesRef = useRef<OptionalRigBones>({
    head: null,
    leftArm: null,
    rightArm: null,
    leftLeg: null,
    rightLeg: null,
  });

  // Physics & animation state kept in refs for 60fps zero-re-render updates
  const pointerNDC = useRef({ x: 0, y: 0 });
  const pointerDown = useRef(false);
  const isDragging = useRef(false);
  const dragMoved = useRef(false);
  const dragStartPointer = useRef({ x: 0, y: 0 });
  const dragTarget = useRef(new THREE.Vector3(0, 0, 0));
  const pos = useRef(new THREE.Vector3(0, 0, 0));
  const vel = useRef(new THREE.Vector3(0, 0, 0));

  const bounceTimer = useRef(0);
  const sunglassesSlip = useRef(0); // 0 = seated on eyes, 1 = slipped onto snout
  const sunglassesTimer = useRef(0);
  const partySpin = useRef(0);
  const landingSquash = useRef(0);

  // Clone GLB scene & materials per instance so Hero + Mini Companion stay independent
  const { modelScene, clonedPbrMaterials } = useMemo(() => {
    const cloned = gltfScene.clone(true);
    const mats: THREE.MeshStandardMaterial[] = [];

    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        const tuneMat = (mat: THREE.Material): THREE.Material => {
          const next = mat.clone();
          if ((next as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
            const std = next as THREE.MeshStandardMaterial;
            // Soft matte PVC blind-box vinyl look
            std.roughness = 0.82;
            std.metalness = Math.min(std.metalness, 0.12);
            std.envMapIntensity = 0.75;
            if (std.normalScale) {
              std.normalScale.set(0.75, 0.75);
            }
            std.needsUpdate = true;
            mats.push(std);
          }
          return next;
        };

        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(tuneMat);
        } else if (mesh.material) {
          mesh.material = tuneMat(mesh.material);
        }
      }
    });

    return { modelScene: cloned, clonedPbrMaterials: mats };
  }, [gltfScene]);

  // Auto-detect optional bones for future rigged GLB upgrades
  useEffect(() => {
    bonesRef.current = {
      head: findBone(modelScene, [/^mixamorig:?head$/i, /^head$/i, /_head$/i]),
      leftArm: findBone(modelScene, [/^mixamorig:?leftarm$/i, /^leftarm$/i, /^arm[._-]?l$/i, /^upperarm[._-]?l$/i]),
      rightArm: findBone(modelScene, [/^mixamorig:?rightarm$/i, /^rightarm$/i, /^arm[._-]?r$/i, /^upperarm[._-]?r$/i]),
      leftLeg: findBone(modelScene, [/^mixamorig:?leftupleg$/i, /^leftleg$/i, /^leg[._-]?l$/i]),
      rightLeg: findBone(modelScene, [/^mixamorig:?rightupleg$/i, /^rightleg$/i, /^leg[._-]?r$/i]),
    };
  }, [modelScene]);

  // Adapt PVC vinyl envMapIntensity subtly between light studio and dark cyber mode
  useEffect(() => {
    for (const mat of clonedPbrMaterials) {
      mat.envMapIntensity = isDark ? 0.88 : 0.72;
      mat.roughness = isDark ? 0.76 : 0.84;
      mat.needsUpdate = true;
    }
  }, [clonedPbrMaterials, isDark]);

  // Dispose cloned PBR materials on unmount
  useEffect(() => {
    return () => {
      clonedPbrMaterials.forEach((m) => m.dispose());
    };
  }, [clonedPbrMaterials]);

  // Accessory geometries (rounded geek frames + lenses)
  const accessoryGeos = useMemo(() => {
    const rimShape = createRoundedRectShape(0.32, 0.21, 0.055);
    const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.009,
      bevelSegments: 3,
      curveSegments: 12,
    });
    rimGeo.center();

    const lensShape = createRoundedRectShape(0.26, 0.152, 0.04);
    const lensGeo = new THREE.ExtrudeGeometry(lensShape, {
      depth: 0.014,
      bevelEnabled: false,
      curveSegments: 10,
    });
    lensGeo.center();

    return { rimGeo, lensGeo };
  }, []);

  useEffect(() => {
    return () => {
      accessoryGeos.rimGeo.dispose();
      accessoryGeos.lensGeo.dispose();
    };
  }, [accessoryGeos]);

  // Accessory materials (sunglasses + red hero cape)
  const accessoryMaterials = useMemo(() => {
    return {
      capeRed: new THREE.MeshPhysicalMaterial({
        color: '#D62828',
        roughness: 0.48,
        metalness: 0.04,
        clearcoat: 0.12,
        clearcoatRoughness: 0.55,
        side: THREE.DoubleSide,
      }),
      goldBuckle: new THREE.MeshStandardMaterial({
        color: '#FFB703',
        roughness: 0.26,
        metalness: 0.55,
      }),
      frameBlack: new THREE.MeshPhysicalMaterial({
        color: '#14151A',
        roughness: 0.18,
        metalness: 0.18,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      }),
      lensDay: new THREE.MeshPhysicalMaterial({
        color: '#101218',
        roughness: 0.06,
        metalness: 0.35,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
      }),
      lensNight: new THREE.MeshStandardMaterial({
        color: '#0A1924',
        emissive: '#00E5FF',
        emissiveIntensity: 1.45,
        roughness: 0.12,
        metalness: 0.25,
      }),
      neonTrim: new THREE.MeshStandardMaterial({
        color: '#00E5FF',
        emissive: '#00E5FF',
        emissiveIntensity: 2.2,
        roughness: 0.2,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(accessoryMaterials).forEach((m) => m.dispose());
    };
  }, [accessoryMaterials]);

  // Global mouse tracking for smooth gaze even outside the canvas
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerNDC.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerNDC.current.y = THREE.MathUtils.clamp(ny, -1, 1);

      if (pointerDown.current) {
        const dx = e.clientX - dragStartPointer.current.x;
        const dy = e.clientY - dragStartPointer.current.y;
        if (!dragMoved.current && Math.hypot(dx, dy) > 6) {
          dragMoved.current = true;
          isDragging.current = true;
          onDragStateChange(true);
          gl.domElement.style.cursor = 'grabbing';
          playPickup();
        }
        if (isDragging.current) {
          const stageX = THREE.MathUtils.clamp(dx / 150, -1.25, 1.25);
          const stageY = THREE.MathUtils.clamp(-dy / 145 + 0.55, 0.12, 1.35);
          dragTarget.current.set(stageX, stageY, 0.22);
        }
      }
    };

    const handleUp = () => {
      pointerDown.current = false;
      if (isDragging.current) {
        isDragging.current = false;
        onDragStateChange(false);
        gl.domElement.style.cursor = 'grab';
        if (dragMoved.current) {
          sunglassesTimer.current = 0;
        }
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [gl, onDragStateChange]);

  // External poke signal (e.g. from Hero control button or Bento stickers)
  const prevPoke = useRef(pokeSignal);
  useEffect(() => {
    if (pokeSignal !== prevPoke.current) {
      prevPoke.current = pokeSignal;
      triggerBounceAndSlip();
    }
  }, [pokeSignal]);

  // External party signal (random easter egg 360-degree Thomas spin)
  const prevParty = useRef(partySignal);
  useEffect(() => {
    if (partySignal !== prevParty.current) {
      prevParty.current = partySignal;
      partySpin.current = Math.PI * 2;
      triggerBounceAndSlip();
    }
  }, [partySignal]);

  // When switching to dark mode, snap sunglasses neatly into place
  useEffect(() => {
    if (isDark) {
      sunglassesTimer.current = 0;
    }
  }, [isDark]);

  function triggerBounceAndSlip() {
    bounceTimer.current = 0.62;
    sunglassesTimer.current = 2.6;
    playBoing();
  }

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    pointerDown.current = true;
    dragMoved.current = false;
    dragStartPointer.current = { x: e.clientX, y: e.clientY };
    dragTarget.current.set(pos.current.x, Math.max(pos.current.y, 0.45), 0.2);
  };

  const handleBodyClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (dragMoved.current) return;
    triggerBounceAndSlip();
    onPoke();
  };

  const handleSunglassesClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (dragMoved.current) return;
    bounceTimer.current = 0.35;
    onSunglassesClick();
  };

  // Frame loop: breathing, gaze, squash & stretch, drag + gravity, sunglasses slip, cape flutter
  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    // 1. Position physics (drag lift vs gravity drop onto Plinth)
    if (isDragging.current) {
      const prevX = pos.current.x;
      const prevY = pos.current.y;
      pos.current.x = damp(pos.current.x, dragTarget.current.x, 12, dt);
      pos.current.y = damp(pos.current.y, dragTarget.current.y, 12, dt);
      pos.current.z = damp(pos.current.z, dragTarget.current.z, 10, dt);
      vel.current.set(
        (pos.current.x - prevX) / Math.max(dt, 0.001),
        (pos.current.y - prevY) / Math.max(dt, 0.001),
        0
      );
    } else {
      if (pos.current.y > 0.005 || Math.abs(vel.current.y) > 0.05) {
        vel.current.y -= 18 * dt;
        pos.current.y += vel.current.y * dt;
        pos.current.x = damp(pos.current.x, 0, 6, dt);
        pos.current.z = damp(pos.current.z, 0, 6, dt);

        if (pos.current.y <= 0) {
          pos.current.y = 0;
          if (Math.abs(vel.current.y) > 1.2) {
            vel.current.y = -vel.current.y * 0.36;
            landingSquash.current = 0.28;
            playDrop();
          } else {
            vel.current.y = 0;
          }
        }
      } else {
        pos.current.x = damp(pos.current.x, 0, 6, dt);
        pos.current.y = 0;
        pos.current.z = damp(pos.current.z, 0, 6, dt);
        vel.current.multiplyScalar(0.85);
      }
    }

    // 2. Squash & stretch jelly bounce + gentle idle breathing (feet never sink below Plinth)
    const idleBreath = Math.sin(t * 2.1);
    let scaleX = 1 - idleBreath * 0.008;
    let scaleY = 1 + idleBreath * 0.014;
    let scaleZ = 1 - idleBreath * 0.008;
    let hopY = (idleBreath + 1) * 0.014; // 0 .. +0.028 gentle float above plinth

    if (bounceTimer.current > 0) {
      bounceTimer.current = Math.max(0, bounceTimer.current - dt);
      const p = 1 - bounceTimer.current / 0.62;
      const squashWave = Math.sin(p * Math.PI * 3.5) * Math.exp(-p * 3.2) * 0.22;
      scaleY = 1 + squashWave;
      scaleX = 1 - squashWave * 0.55;
      scaleZ = 1 - squashWave * 0.55;
      hopY += Math.sin(p * Math.PI) * 0.28;
    }

    if (landingSquash.current > 0.005) {
      landingSquash.current = damp(landingSquash.current, 0, 12, dt);
      scaleY -= landingSquash.current * 0.65;
      scaleX += landingSquash.current * 0.45;
      scaleZ += landingSquash.current * 0.45;
    }

    if (isDragging.current) {
      scaleY = damp(scaleY, 1.07, 10, dt);
      scaleX = damp(scaleX, 0.95, 10, dt);
      scaleZ = damp(scaleZ, 0.95, 10, dt);
      hopY = 0;
    }

    // Party 360-degree Thomas spin decay
    if (partySpin.current > 0.01) {
      partySpin.current = damp(partySpin.current, 0, 5.5, dt);
    } else {
      partySpin.current = 0;
    }

    if (rootRef.current) {
      const baseScale = viewport.width < 2.6 ? 0.96 : viewport.width < 3.4 ? 1.02 : 1.12;
      rootRef.current.position.set(pos.current.x, PLINTH_TOP_Y + pos.current.y + hopY, pos.current.z);
      rootRef.current.scale.set(scaleX * baseScale, scaleY * baseScale, scaleZ * baseScale);
      const targetTiltZ = isDragging.current ? THREE.MathUtils.clamp(-vel.current.x * 0.06, -0.35, 0.35) : 0;
      rootRef.current.rotation.z = damp(rootRef.current.rotation.z, targetTiltZ, 10, dt);
      rootRef.current.rotation.y = partySpin.current;
    }

    // 3. Gaze tracking (external sticker target overrides pointer smoothly)
    const gazeX = externalGaze.active ? externalGaze.x : pointerNDC.current.x;
    const gazeY = externalGaze.active ? externalGaze.y : pointerNDC.current.y;
    const bones = bonesRef.current;

    if (bones.head) {
      const targetYaw = THREE.MathUtils.clamp(gazeX * 0.48, -0.55, 0.55);
      const targetPitch = THREE.MathUtils.clamp(-gazeY * 0.26, -0.28, 0.32);
      bones.head.rotation.y = damp(bones.head.rotation.y, targetYaw, 6.5, dt);
      bones.head.rotation.x = damp(bones.head.rotation.x, targetPitch, 6.5, dt);
    } else if (gazeGroupRef.current) {
      // For unrigged static GLB, smoothly turn the whole vinyl figure toward gaze
      const targetYaw = THREE.MathUtils.clamp(gazeX * 0.42, -0.48, 0.48);
      const targetPitch = THREE.MathUtils.clamp(-gazeY * 0.16, -0.18, 0.2);
      gazeGroupRef.current.rotation.y = damp(gazeGroupRef.current.rotation.y, targetYaw, 6.5, dt);
      gazeGroupRef.current.rotation.x = damp(gazeGroupRef.current.rotation.x, targetPitch, 6.5, dt);
    }

    // 4. Optional rigged limbs kicking when lifted vs gentle idle sway
    if (bones.leftArm && bones.rightArm) {
      const kickFreq = isDragging.current ? 18 : 2.2;
      const kickAmp = isDragging.current ? 0.52 : 0.06;
      const armSwing = Math.sin(t * kickFreq) * kickAmp;
      bones.leftArm.rotation.z = damp(
        bones.leftArm.rotation.z,
        isDragging.current ? 0.65 + armSwing : armSwing,
        12,
        dt
      );
      bones.rightArm.rotation.z = damp(
        bones.rightArm.rotation.z,
        isDragging.current ? -0.65 + armSwing : -armSwing,
        12,
        dt
      );
    }

    if (bones.leftLeg && bones.rightLeg) {
      const legKick = isDragging.current ? Math.sin(t * 20) * 0.42 : 0;
      bones.leftLeg.rotation.x = damp(bones.leftLeg.rotation.x, legKick, 12, dt);
      bones.rightLeg.rotation.x = damp(bones.rightLeg.rotation.x, -legKick, 12, dt);
    }

    // 5. Sunglasses slip animation (slides down onto snout on poke, revealing big eyes)
    if (sunglassesTimer.current > 0 && !isDragging.current) {
      sunglassesTimer.current = Math.max(0, sunglassesTimer.current - dt);
    }
    const targetSlip = sunglassesTimer.current > 0 ? 1 : 0;
    sunglassesSlip.current = damp(sunglassesSlip.current, targetSlip, 9, dt);

    if (sunglassesRef.current) {
      sunglassesRef.current.position.y = 1.405 - sunglassesSlip.current * 0.175;
      sunglassesRef.current.position.z = 0.455 + sunglassesSlip.current * 0.105;
      sunglassesRef.current.rotation.x = sunglassesSlip.current * 0.28;
    }

    // 6. Superhero cape gravity droop & drag-velocity flutter (always flares away from back)
    if (capeRef.current) {
      const speedFlutter = isDragging.current
        ? 0.46 + Math.min(vel.current.length() * 0.08, 0.45) + Math.sin(t * 14) * 0.1
        : 0.06 + Math.sin(t * 2.6) * 0.04;
      capeRef.current.rotation.x = damp(capeRef.current.rotation.x, speedFlutter, 8, dt);
      capeRef.current.rotation.z = damp(
        capeRef.current.rotation.z,
        THREE.MathUtils.clamp(-vel.current.x * 0.08, -0.32, 0.32),
        8,
        dt
      );
    }
  });

  const initialScale = viewport.width < 2.6 ? 0.96 : viewport.width < 3.4 ? 1.02 : 1.12;

  return (
    <group
      ref={rootRef}
      position={[0, PLINTH_TOP_Y, 0]}
      scale={initialScale}
      onPointerDown={handlePointerDown}
      onClick={handleBodyClick}
      onPointerOver={() => {
        if (!isDragging.current) gl.domElement.style.cursor = 'grab';
      }}
      onPointerOut={() => {
        if (!isDragging.current) gl.domElement.style.cursor = 'auto';
      }}
    >
      <group ref={gazeGroupRef}>
        {/* ==================== HIGH-RES FAT GG BOND PBR GLB ==================== */}
        <primitive object={modelScene} />

        {/* ==================== INDEPENDENT GEEK SUNGLASSES (CLICK TO TOGGLE DARK MODE) ==================== */}
        <group
          ref={sunglassesRef}
          name="sunglasses"
          position={[0, 1.405, 0.455]}
          onClick={handleSunglassesClick}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (!isDragging.current) gl.domElement.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            if (!isDragging.current) gl.domElement.style.cursor = 'grab';
          }}
        >
          {/* Left Rounded Rim */}
          <mesh
            castShadow
            position={[-0.215, 0, 0.012]}
            geometry={accessoryGeos.rimGeo}
            material={accessoryMaterials.frameBlack}
          />
          {/* Right Rounded Rim */}
          <mesh
            castShadow
            position={[0.215, 0, 0.012]}
            geometry={accessoryGeos.rimGeo}
            material={accessoryMaterials.frameBlack}
          />
          {/* Nose Bridge */}
          <mesh position={[0, 0.028, 0.018]} material={accessoryMaterials.frameBlack}>
            <boxGeometry args={[0.14, 0.05, 0.04]} />
          </mesh>
          {/* Left Lens */}
          <mesh
            position={[-0.215, 0, 0.032]}
            geometry={accessoryGeos.lensGeo}
            material={isDark ? accessoryMaterials.lensNight : accessoryMaterials.lensDay}
          />
          {/* Right Lens */}
          <mesh
            position={[0.215, 0, 0.032]}
            geometry={accessoryGeos.lensGeo}
            material={isDark ? accessoryMaterials.lensNight : accessoryMaterials.lensDay}
          />
          {/* Dark Mode Cyber Neon Reflection Bar */}
          {isDark && (
            <>
              <mesh position={[-0.215, 0.032, 0.044]} material={accessoryMaterials.neonTrim}>
                <boxGeometry args={[0.19, 0.02, 0.008]} />
              </mesh>
              <mesh position={[0.215, 0.032, 0.044]} material={accessoryMaterials.neonTrim}>
                <boxGeometry args={[0.19, 0.02, 0.008]} />
              </mesh>
            </>
          )}
          {/* Endpiece Hinges connecting rims smoothly to tucked temple arms */}
          <mesh position={[-0.415, 0.015, -0.012]} rotation={[0, -0.35, 0]} material={accessoryMaterials.frameBlack}>
            <boxGeometry args={[0.11, 0.048, 0.036]} />
          </mesh>
          <mesh position={[0.415, 0.015, -0.012]} rotation={[0, 0.35, 0]} material={accessoryMaterials.frameBlack}>
            <boxGeometry args={[0.11, 0.048, 0.036]} />
          </mesh>
          {/* Temple Arms tucked cleanly against helmet sides */}
          <mesh position={[-0.495, 0.015, -0.19]} rotation={[0, -0.06, 0]} material={accessoryMaterials.frameBlack}>
            <boxGeometry args={[0.038, 0.048, 0.36]} />
          </mesh>
          <mesh position={[0.495, 0.015, -0.19]} rotation={[0, 0.06, 0]} material={accessoryMaterials.frameBlack}>
            <boxGeometry args={[0.038, 0.048, 0.36]} />
          </mesh>
        </group>

        {/* ==================== INDEPENDENT RED HERO CAPE (COLLAR BACK PIVOT) ==================== */}
        <group ref={capeRef} name="cape" position={[0, 0.87, -0.3]}>
          {/* Tapered Flowing Hero Cape — flares cleanly behind chubby back with zero clipping */}
          <mesh
            castShadow
            receiveShadow
            position={[0, -0.39, 0.2]}
            rotation={[0.22, 0, 0]}
            material={accessoryMaterials.capeRed}
          >
            <cylinderGeometry args={[0.24, 0.54, 0.78, 24, 1, true, Math.PI * 0.7, Math.PI * 0.6]} />
          </mesh>
          {/* Gold Clasp Pin at Neck Collar */}
          <mesh castShadow position={[0, 0.01, -0.015]} material={accessoryMaterials.goldBuckle}>
            <sphereGeometry args={[0.048, 16, 16]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

useGLTF.preload(MODEL_PATH);
