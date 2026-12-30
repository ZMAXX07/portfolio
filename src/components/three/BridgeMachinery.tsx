import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { carrierState, type HoverTarget } from '../../lib/sceneState';
import { PROJECTS } from '../../data/projects';

/** Generates crisp industrial bulkhead decal texture (e.g. "DECK 01 // BRIDGE") */
function makeDecalTexture(top: string, sub: string, accent = '#F08C2E'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 128);

  // Subtle dark slate backing bar
  ctx.fillStyle = 'rgba(10, 15, 22, 0.85)';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = 'rgba(106, 184, 224, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 504, 120);

  // Left accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(16, 20, 14, 88);

  ctx.fillStyle = '#EEF2F6';
  ctx.font = '700 44px sans-serif';
  ctx.fillText(top, 46, 68);

  ctx.fillStyle = '#6AB8E0';
  ctx.font = '500 22px monospace';
  ctx.fillText(sub, 48, 102);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Floor stencil decal ring beneath the Commander's Dais */
function makeFloorStencil(): THREE.CanvasTexture {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, s, s);

  ctx.strokeStyle = 'rgba(240, 140, 46, 0.42)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(s / 2, s / 2, 232, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(106, 184, 224, 0.35)';
  ctx.setLineDash([12, 14]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(s / 2, s / 2, 204, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Degree compass ticks
  ctx.strokeStyle = 'rgba(238, 242, 246, 0.32)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r0 = i % 3 === 0 ? 212 : 220;
    const r1 = 230;
    ctx.beginPath();
    ctx.moveTo(s / 2 + Math.cos(a) * r0, s / 2 + Math.sin(a) * r0);
    ctx.lineTo(s / 2 + Math.cos(a) * r1, s / 2 + Math.sin(a) * r1);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(238, 242, 246, 0.5)';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CMD DECK // PLAYER 01', s / 2, s - 34);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

interface BridgeMachineryProps {
  active: boolean;
  interactive?: boolean;
  onNavigate?: (href: string) => void;
  onHover?: (target: HoverTarget | null) => void;
}

/**
 * Star Citizen / Dead Space Remake / Halo Infinite inspired architectural detailing:
 * - Human-scale observation deck handrails & stanchion posts
 * - Instanced overhead cooling duct louvers & ceiling cable trays
 * - Crisp stenciled bulkhead signage decals & deck compass ring
 * - Grounding armored floor cable conduits feeding the dais & tactical tables
 * - Reactive sliding rear blast doors opening smoothly when approached
 * - 7 luminous vertical mission pins above the Port Tactical Table
 */
export function BridgeMachinery({
  active,
  interactive = false,
  onNavigate,
  onHover,
}: BridgeMachineryProps) {
  const ventRef = useRef<THREE.InstancedMesh>(null);
  const stanchionRef = useRef<THREE.InstancedMesh>(null);
  const leftDoorRef = useRef<THREE.Mesh>(null);
  const rightDoorRef = useRef<THREE.Mesh>(null);
  const shutterRef = useRef<THREE.Group>(null);
  const missionPinsRef = useRef<THREE.Group>(null);

  const decals = useMemo(
    () => ({
      navDeck: makeDecalTexture('BRIDGE 01', 'MAIN COMMAND DECK', '#F08C2E'),
      opsBay: makeDecalTexture('MISSION OPS', '07 ACTIVE DOSSIERS', '#F08C2E'),
      armory: makeDecalTexture('TECH ARMORY', 'SYSTEM CAPABILITIES', '#6AB8E0'),
      airlock: makeDecalTexture('AIRLOCK A-01', 'COMMUNICATION DECK', '#F08C2E'),
      floorRing: makeFloorStencil(),
    }),
    []
  );

  // Populate instanced overhead ceiling duct slats (single draw call)
  useEffect(() => {
    const mesh = ventRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const side of [-3.1, 3.1]) {
      for (let i = 0; i < 16; i++) {
        dummy.position.set(side, 5.96, -5.0 + i * 0.68);
        dummy.rotation.set(0.28, 0, 0);
        dummy.scale.set(1.3, 0.04, 0.24);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  // Populate human-scale handrail stanchion posts along observation deck apron
  useEffect(() => {
    const mesh = stanchionRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const x of [-6.8, -5.2, -3.6, -2.0, 2.0, 3.6, 5.2, 6.8]) {
      dummy.position.set(x, 0.72, -6.78);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.045, 0.9, 0.045);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      decals.navDeck.dispose();
      decals.opsBay.dispose();
      decals.armory.dispose();
      decals.airlock.dispose();
      decals.floorRing.dispose();
    };
  }, [decals]);

  // 7 distinct mission pin coordinates arranged on the Port Holographic Map
  const missionPins = useMemo(
    () => [
      { x: -0.52, z: -0.24, h: 0.44, c: [2.2, 1.15, 0.28] as [number, number, number] },
      { x: -0.18, z: -0.5, h: 0.6, c: [0.7, 1.55, 2.1] as [number, number, number] },
      { x: 0.34, z: -0.4, h: 0.52, c: [0.7, 1.55, 2.1] as [number, number, number] },
      { x: 0.6, z: 0.06, h: 0.38, c: [2.2, 1.15, 0.28] as [number, number, number] },
      { x: 0.22, z: 0.42, h: 0.3, c: [0.6, 1.25, 1.75] as [number, number, number] },
      { x: -0.34, z: 0.36, h: 0.32, c: [0.6, 1.25, 1.75] as [number, number, number] },
      { x: -0.02, z: 0.02, h: 0.72, c: [2.4, 1.3, 0.32] as [number, number, number] },
    ],
    []
  );

  useFrame((state, rawDelta) => {
    if (!active) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    // Subtle mechanical cooling shutter breath
    if (shutterRef.current) {
      shutterRef.current.rotation.x = Math.sin(t * 0.45) * 0.04;
    }

    // Gentle pulse/drift on 7 holographic mission pins above port table
    if (missionPinsRef.current) {
      missionPinsRef.current.rotation.y = t * 0.14;
    }

    // Reactive sliding rear blast doors when player walks toward the airlock (z > 4.2)
    const openDoors = carrierState.z > 4.6 ? 0.92 : 0;
    if (leftDoorRef.current && rightDoorRef.current) {
      leftDoorRef.current.position.x = THREE.MathUtils.lerp(
        leftDoorRef.current.position.x,
        -0.58 - openDoors,
        delta * 3.5
      );
      rightDoorRef.current.position.x = THREE.MathUtils.lerp(
        rightDoorRef.current.position.x,
        0.58 + openDoors,
        delta * 3.5
      );
    }
  });

  return (
    <group>
      {/* ── Human-Scale Observation Deck Guardrails (Normandy SR-2 / UNSC scale cue) ── */}
      <instancedMesh ref={stanchionRef} args={[undefined, undefined, 8]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#38495C" metalness={0.9} roughness={0.28} />
      </instancedMesh>
      {/* Port & starboard top horizontal handrails (open central stair/gap) */}
      {[-4.4, 4.4].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.18, -6.78]}>
            <boxGeometry args={[5.0, 0.055, 0.055]} />
            <meshStandardMaterial color="#51657A" metalness={0.92} roughness={0.22} />
          </mesh>
          <mesh position={[x, 0.82, -6.78]}>
            <boxGeometry args={[5.0, 0.025, 0.025]} />
            <meshStandardMaterial color="#344658" metalness={0.9} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* ── Instanced Overhead Industrial Cooling Louvers ── */}
      <group ref={shutterRef}>
        <instancedMesh ref={ventRef} args={[undefined, undefined, 32]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#1A2431" metalness={0.82} roughness={0.38} />
        </instancedMesh>
      </group>

      {/* Dual overhead steel cable trays */}
      {[-3.1, 3.1].map((x) => (
        <mesh key={x} position={[x, 6.1, 0]}>
          <boxGeometry args={[1.45, 0.14, 14.8]} />
          <meshStandardMaterial color="#0F1721" metalness={0.84} roughness={0.42} />
        </mesh>
      ))}

      {/* ── Grounded Floor Cable Conduits Linking Dais to Port/Starboard Tables ── */}
      {[-1, 1].map((sign) => (
        <mesh
          key={sign}
          position={[sign * 2.45, 0.03, -2.95]}
          rotation={[0, sign * 0.56, 0]}
          receiveShadow
        >
          <boxGeometry args={[3.4, 0.06, 0.28]} />
          <meshStandardMaterial color="#1B2634" metalness={0.86} roughness={0.36} />
        </mesh>
      ))}

      {/* ── Painted Floor Deck Compass Stencil Ring ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -1.6]}>
        <planeGeometry args={[5.4, 5.4]} />
        <meshBasicMaterial map={decals.floorRing} transparent opacity={0.88} depthWrite={false} />
      </mesh>

      {/* ── Wall-Mounted Architectural Signage Decals ── */}
      <mesh position={[-7.65, 3.45, -3.5]} rotation={[0, Math.PI / 2 - 0.38, 0]}>
        <planeGeometry args={[2.2, 0.55]} />
        <meshBasicMaterial map={decals.opsBay} transparent />
      </mesh>
      <mesh position={[7.65, 3.45, -3.5]} rotation={[0, -Math.PI / 2 + 0.38, 0]}>
        <planeGeometry args={[2.2, 0.55]} />
        <meshBasicMaterial map={decals.armory} transparent />
      </mesh>
      <mesh position={[0, 4.35, -8.52]}>
        <planeGeometry args={[2.4, 0.58]} />
        <meshBasicMaterial map={decals.navDeck} transparent />
      </mesh>
      <mesh position={[0, 4.25, 8.76]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.3, 0.56]} />
        <meshBasicMaterial map={decals.airlock} transparent />
      </mesh>

      {/* ── 7 Clickable Luminous Vertical Mission Pins Above Port Tactical Table ── */}
      <group ref={missionPinsRef} position={[-4.5, 0.92, -4.1]}>
        {missionPins.map((pin, idx) => {
          const project = PROJECTS[idx];
          const target: HoverTarget | null = project
            ? {
                label: project.title,
                code: `MSN-${project.index}`,
                href: `/work/${project.slug}`,
              }
            : null;
          return (
            <group
              key={idx}
              position={[pin.x, 0, pin.z]}
              onPointerOver={
                interactive && target
                  ? (e) => {
                      e.stopPropagation();
                      onHover?.(target);
                    }
                  : undefined
              }
              onPointerOut={interactive ? () => onHover?.(null) : undefined}
              onClick={
                interactive && target
                  ? (e) => {
                      e.stopPropagation();
                      if (!carrierState.isDragging) onNavigate?.(target.href);
                    }
                  : undefined
              }
            >
              <mesh position={[0, pin.h / 2, 0]}>
                <cylinderGeometry args={[0.022, 0.022, pin.h, 6]} />
                <meshBasicMaterial color={pin.c} toneMapped={false} transparent opacity={0.85} />
              </mesh>
              <mesh position={[0, pin.h, 0]}>
                <octahedronGeometry args={[0.072, 0]} />
                <meshBasicMaterial color={pin.c} toneMapped={false} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* ── Reactive Sliding Rear Blast Doors (Clickable → Communications Deck) ── */}
      <group
        position={[0, 0, 9.05]}
        onPointerOver={
          interactive
            ? (e) => {
                e.stopPropagation();
                onHover?.({ label: 'COMMUNICATIONS DECK', code: 'LOC-06', href: '#contact' });
              }
            : undefined
        }
        onPointerOut={interactive ? () => onHover?.(null) : undefined}
        onClick={
          interactive
            ? (e) => {
                e.stopPropagation();
                if (!carrierState.isDragging) onNavigate?.('#contact');
              }
            : undefined
        }
      >
        {/* Recessed corridor depth behind blast doors */}
        <mesh position={[0, 1.9, 1.8]}>
          <boxGeometry args={[2.8, 3.8, 3.2]} />
          <meshStandardMaterial color="#0A1017" side={THREE.BackSide} roughness={0.8} metalness={0.35} />
        </mesh>
        <mesh position={[0, 3.65, 1.5]}>
          <boxGeometry args={[1.6, 0.05, 0.14]} />
          <meshBasicMaterial color={[2.1, 1.1, 0.24]} toneMapped={false} />
        </mesh>

        {/* Left sliding armored leaf */}
        <mesh ref={leftDoorRef} position={[-0.58, 1.9, 0]} castShadow>
          <boxGeometry args={[1.14, 3.76, 0.22]} />
          <meshStandardMaterial color="#18222F" metalness={0.86} roughness={0.34} />
        </mesh>
        {/* Right sliding armored leaf */}
        <mesh ref={rightDoorRef} position={[0.58, 1.9, 0]} castShadow>
          <boxGeometry args={[1.14, 3.76, 0.22]} />
          <meshStandardMaterial color="#18222F" metalness={0.86} roughness={0.34} />
        </mesh>
      </group>
    </group>
  );
}
