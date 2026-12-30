import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState } from '../../lib/sceneState';

interface KineticApertureProps {
  compact?: boolean;
  active: boolean;
}

/**
 * Procedural Kinetic Gyro-Aperture:
 * - Outer anodized titanium structural ring + 24 instanced drafting ticks
 * - Middle brushed warm-steel gimbal ring
 * - Single razor-thin Signal Orange calibration datum arc
 * - Muted sage equatorial wireframe orbit
 * - Faceted obsidian core (octahedron + fine wireframe shell)
 */
export function KineticAperture({ compact = false, active }: KineticApertureProps) {
  const rootRef = useRef<THREE.Group>(null);
  const outerRef = useRef<THREE.Group>(null);
  const midRef = useRef<THREE.Group>(null);
  const sageRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Group>(null);
  const ticksRef = useRef<THREE.InstancedMesh>(null);

  const tickDummy = useMemo(() => new THREE.Object3D(), []);
  const tickCount = 24;

  // Populate 24 radial drafting ticks in a single InstancedMesh draw call
  useEffect(() => {
    const mesh = ticksRef.current;
    if (!mesh) return;
    const radius = 2.08;
    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      const isMajor = i % 6 === 0;
      tickDummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      tickDummy.rotation.set(0, 0, angle);
      tickDummy.scale.set(isMajor ? 0.2 : 0.1, isMajor ? 0.032 : 0.018, 0.045);
      tickDummy.updateMatrix();
      mesh.setMatrixAt(i, tickDummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [tickDummy]);

  useFrame((state, rawDelta) => {
    if (!active || !rootRef.current || !outerRef.current || !midRef.current || !coreRef.current || !sageRef.current) {
      return;
    }

    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const p = scrollState.heroProgress; // 0 → 1 as hero scrolls away

    // Pointer drift + scroll tilt on root assembly
    const targetRotY = scrollState.pointerX * 0.32 + p * 0.85;
    const targetRotX = -scrollState.pointerY * 0.22 + p * 0.38;
    rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, delta * 3.2);
    rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, delta * 3.2);

    // Subtle breathing glide
    rootRef.current.position.y = Math.sin(t * 0.55) * 0.06 - p * 0.25;

    // Outer aperture expands slightly as visitor scrolls out of hero
    const outerScale = 1 + p * 0.22;
    outerRef.current.scale.setScalar(outerScale);
    outerRef.current.rotation.z = t * 0.06 + p * 0.55;

    // Middle gimbal counter-rotates smoothly
    midRef.current.rotation.x = 0.82 + Math.sin(t * 0.32) * 0.08 + p * 0.45;
    midRef.current.rotation.y = -t * 0.14;
    midRef.current.scale.setScalar(1 + p * 0.14);

    // Fine sage orbital ring
    sageRef.current.rotation.x = Math.PI * 0.38;
    sageRef.current.rotation.y = t * 0.09 - p * 0.35;

    // Inner obsidian prism slowly precesses
    coreRef.current.rotation.y = t * 0.24 + p * 0.9;
    coreRef.current.rotation.x = Math.sin(t * 0.28) * 0.25;
  });

  const baseScale = compact ? 0.72 : 0.94;
  const segments = compact ? 56 : 96;

  return (
    <group ref={rootRef} scale={baseScale}>
      {/* Outer anodized titanium ring + instanced radial ticks */}
      <group ref={outerRef}>
        <mesh>
          <torusGeometry args={[1.9, 0.058, 20, segments]} />
          <meshStandardMaterial color="#2D3138" metalness={0.92} roughness={0.28} />
        </mesh>

        {/* Fine inner lip bevel */}
        <mesh>
          <torusGeometry args={[1.76, 0.012, 12, segments]} />
          <meshStandardMaterial color="#6D727B" metalness={0.88} roughness={0.22} />
        </mesh>

        {/* 24 precision drafting ticks (single draw call) */}
        <instancedMesh ref={ticksRef} args={[undefined, undefined, tickCount]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#8E9096" metalness={0.82} roughness={0.34} />
        </instancedMesh>
      </group>

      {/* Middle brushed warm-steel gimbal + single Signal Orange datum arc */}
      <group ref={midRef} rotation={[0.82, 0.3, 0]}>
        <mesh>
          <torusGeometry args={[1.42, 0.048, 18, segments]} />
          <meshStandardMaterial color="#85837F" metalness={0.9} roughness={0.26} />
        </mesh>

        {/* Restrained Signal Orange calibration arc (~108°) */}
        <mesh rotation={[0, 0, Math.PI * 0.15]}>
          <torusGeometry args={[1.485, 0.022, 12, 48, Math.PI * 0.6]} />
          <meshStandardMaterial
            color="#FF5A1F"
            emissive="#FF5A1F"
            emissiveIntensity={0.55}
            metalness={0.35}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Fine muted-sage orbital ring (omitted on compact mobile tier) */}
      {!compact && (
        <mesh ref={sageRef}>
          <torusGeometry args={[1.66, 0.008, 8, 96]} />
          <meshBasicMaterial color="#8FA395" transparent opacity={0.45} />
        </mesh>
      )}

      {/* Inner faceted obsidian core */}
      <group ref={coreRef}>
        <mesh>
          <octahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial
            color="#171A1F"
            metalness={0.82}
            roughness={0.18}
            flatShading
          />
        </mesh>
        {/* Crisp edge wireframe cage */}
        <mesh scale={1.03}>
          <octahedronGeometry args={[0.72, 0]} />
          <meshBasicMaterial color="#C8C4BC" wireframe transparent opacity={0.28} />
        </mesh>
        {/* Tiny inner orange registration core */}
        <mesh>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial
            color="#FF5A1F"
            emissive="#FF5A1F"
            emissiveIntensity={0.9}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}
