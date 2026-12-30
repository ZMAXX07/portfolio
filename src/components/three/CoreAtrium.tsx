import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { KineticAperture } from './KineticAperture';
import { createAtriumTextures } from './atriumTextures';
import { atriumState } from '../../lib/sceneState';

import { ATRIUM_STATIONS } from '../../data/atrium';

export { ATRIUM_STATIONS };

interface CoreAtriumProps {
  compact?: boolean;
  active: boolean;
}

/**
 * SECTOR 01 — The Core Atrium:
 * Brutalist dark-graphite engineering chamber with procedural PBR basalt floor,
 * instanced perimeter structural ribs, recessed linear ceiling slits, rear portal
 * vista, central monolith plinth + suspended Kinetic Gyro-Core, and 3 calm
 * spatial monolith stations for first-person inspection.
 */
export function CoreAtrium({ compact = false, active }: CoreAtriumProps) {
  const textures = useMemo(() => createAtriumTextures(), []);
  const ribsRef = useRef<THREE.InstancedMesh>(null);
  const beaconRefs = useRef<Record<string, THREE.MeshStandardMaterial | null>>({});

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  // Populate 14 heavy chamfered perimeter wall buttresses in a single draw call
  useEffect(() => {
    const mesh = ribsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    // Left wall (4 ribs)
    for (let z = -7.5; z <= 7.5; z += 5) {
      dummy.position.set(-10.15, 3.6, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.65, 7.2, 0.52);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    // Right wall (4 ribs)
    for (let z = -7.5; z <= 7.5; z += 5) {
      dummy.position.set(10.15, 3.6, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.65, 7.2, 0.52);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    // Rear wall framing ribs (4 ribs)
    for (const x of [-8.2, -3.2, 3.2, 8.2]) {
      dummy.position.set(x, 3.6, -10.15);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.scale.set(0.65, 7.2, 0.58);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    // Front wall framing ribs (2 ribs)
    for (const x of [-6.0, 6.0]) {
      dummy.position.set(x, 3.6, 10.15);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.scale.set(0.65, 7.2, 0.58);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  // Subtle diegetic illumination on station monolith light bars when approached
  useFrame((_state, rawDelta) => {
    if (!active) return;
    const delta = Math.min(rawDelta, 0.05);
    for (const st of ATRIUM_STATIONS) {
      const mat = beaconRefs.current[st.id];
      if (!mat) continue;
      const isNear = atriumState.nearStation === st.id;
      const target = isNear ? 2.2 : 0.48;
      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, target, delta * 5);
    }
  });

  return (
    <group>
      {/* ── Architectural Floor (procedural basalt PBR) ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[21, 21]} />
        <meshStandardMaterial
          map={textures.floorColor}
          roughnessMap={textures.floorRoughness}
          bumpMap={textures.floorBump}
          bumpScale={0.03}
          metalness={0.34}
          roughness={0.78}
        />
      </mesh>

      {/* Subtle recessed calibration rings around the central core */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -1.8]}>
        <ringGeometry args={[2.55, 2.6, 64]} />
        <meshBasicMaterial color="#3A3D43" transparent opacity={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -1.8]}>
        <ringGeometry args={[4.45, 4.49, 64]} />
        <meshBasicMaterial color="#26292E" transparent opacity={0.65} />
      </mesh>

      {/* Restrained floor lead-in strip guiding eye toward the Core & Portal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 3.2]}>
        <planeGeometry args={[0.045, 6.4]} />
        <meshStandardMaterial color="#FF5A1F" emissive="#FF5A1F" emissiveIntensity={0.65} />
      </mesh>

      {/* ── Perimeter Chamber Walls (matte graphite concrete) ── */}
      {/* Rear vista wall */}
      <mesh position={[0, 3.6, -10.5]}>
        <boxGeometry args={[21.5, 7.2, 0.4]} />
        <meshStandardMaterial
          color="#13161B"
          bumpMap={textures.wallBump}
          bumpScale={0.025}
          roughness={0.82}
          metalness={0.22}
        />
      </mesh>
      {/* Front enclosure wall */}
      <mesh position={[0, 3.6, 10.5]}>
        <boxGeometry args={[21.5, 7.2, 0.4]} />
        <meshStandardMaterial color="#111317" roughness={0.86} metalness={0.18} />
      </mesh>
      {/* Left wall */}
      <mesh position={[-10.5, 3.6, 0]}>
        <boxGeometry args={[0.4, 7.2, 21.5]} />
        <meshStandardMaterial
          color="#121519"
          bumpMap={textures.wallBump}
          bumpScale={0.025}
          roughness={0.82}
          metalness={0.22}
        />
      </mesh>
      {/* Right wall */}
      <mesh position={[10.5, 3.6, 0]}>
        <boxGeometry args={[0.4, 7.2, 21.5]} />
        <meshStandardMaterial
          color="#121519"
          bumpMap={textures.wallBump}
          bumpScale={0.025}
          roughness={0.82}
          metalness={0.22}
        />
      </mesh>

      {/* Instanced heavy structural buttress ribs */}
      <instancedMesh ref={ribsRef} args={[undefined, undefined, 14]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1D2026" metalness={0.62} roughness={0.48} />
      </instancedMesh>

      {/* ── Ceiling Slab & Recessed Linear Light Slits ── */}
      <mesh position={[0, 7.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[21.5, 21.5]} />
        <meshStandardMaterial color="#0D0F12" roughness={0.92} metalness={0.15} />
      </mesh>
      {/* Three architectural overhead linear light fixtures */}
      {[-4.2, 0, 4.2].map((x, idx) => (
        <group key={x} position={[x, 7.06, -1.8]}>
          <mesh>
            <boxGeometry args={[0.24, 0.08, 12.2]} />
            <meshStandardMaterial color="#1B1E23" metalness={0.7} roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.045, 0]}>
            <planeGeometry args={[0.11, 11.8]} />
            <meshStandardMaterial
              color="#F1EFEA"
              emissive={idx === 1 ? '#F1EFEA' : '#B9C7BD'}
              emissiveIntensity={idx === 1 ? 1.55 : 0.78}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* ── Monumental Recessed Rear Portal Frame ── */}
      <group position={[0, 0, -10.1]}>
        {/* Outer frame */}
        <mesh position={[-1.95, 2.7, 0.2]}>
          <boxGeometry args={[0.6, 5.4, 0.85]} />
          <meshStandardMaterial color="#23272E" metalness={0.78} roughness={0.34} />
        </mesh>
        <mesh position={[1.95, 2.7, 0.2]}>
          <boxGeometry args={[0.6, 5.4, 0.85]} />
          <meshStandardMaterial color="#23272E" metalness={0.78} roughness={0.34} />
        </mesh>
        <mesh position={[0, 5.45, 0.2]}>
          <boxGeometry args={[4.5, 0.52, 0.85]} />
          <meshStandardMaterial color="#23272E" metalness={0.78} roughness={0.34} />
        </mesh>
        {/* Warm recessed backlight slit inside portal */}
        <mesh position={[0, 2.6, -0.05]}>
          <planeGeometry args={[3.2, 5.1]} />
          <meshStandardMaterial
            color="#0B0C0E"
            metalness={0.92}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, 2.6, -0.02]}>
          <planeGeometry args={[0.04, 4.9]} />
          <meshStandardMaterial
            color="#F1EFEA"
            emissive="#F1EFEA"
            emissiveIntensity={1.65}
            toneMapped={false}
          />
        </mesh>
        {/* Crisp Signal Orange threshold bar */}
        <mesh position={[0, 0.03, 0.28]}>
          <boxGeometry args={[3.3, 0.05, 0.08]} />
          <meshStandardMaterial color="#FF5A1F" emissive="#FF5A1F" emissiveIntensity={1.15} />
        </mesh>
      </group>

      {/* ── Central Monolith Plinth & Suspended Kinetic Gyro-Core ── */}
      <group position={[0, 0, -1.8]}>
        {/* Lower heavy chamfered base */}
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[1.95, 2.15, 0.36, 8]} />
          <meshStandardMaterial color="#181B20" metalness={0.72} roughness={0.42} />
        </mesh>
        {/* Recessed Signal Orange seam ring */}
        <mesh position={[0, 0.37, 0]}>
          <cylinderGeometry args={[1.66, 1.66, 0.028, 8]} />
          <meshStandardMaterial color="#FF5A1F" emissive="#FF5A1F" emissiveIntensity={1.25} />
        </mesh>
        {/* Upper brushed graphite altar pedestal */}
        <mesh position={[0, 0.62, 0]}>
          <cylinderGeometry args={[1.45, 1.68, 0.46, 8]} />
          <meshStandardMaterial color="#23272E" metalness={0.85} roughness={0.3} />
        </mesh>

        {/* Reuse existing Kinetic Gyro-Aperture centerpiece elevated above plinth */}
        <group position={[0, 2.65, 0]}>
          <KineticAperture compact={compact} active={active} />
        </group>
      </group>

      {/* ── Three Quiet Architectural Station Monoliths ── */}
      {ATRIUM_STATIONS.map((station) => (
        <group key={station.id} position={station.position} rotation={[0, station.rotationY, 0]}>
          {/* Base pad */}
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[1.05, 0.16, 0.56]} />
            <meshStandardMaterial color="#181B20" metalness={0.68} roughness={0.46} />
          </mesh>
          {/* Tall dark stele */}
          <mesh position={[0, 1.28, 0]}>
            <boxGeometry args={[0.72, 2.24, 0.22]} />
            <meshStandardMaterial color="#1E2228" metalness={0.8} roughness={0.32} />
          </mesh>
          {/* Recessed vertical datum light strip (responds to proximity) */}
          <mesh position={[0, 1.28, 0.116]}>
            <planeGeometry args={[0.045, 1.56]} />
            <meshStandardMaterial
              ref={(el) => {
                beaconRefs.current[station.id] = el;
              }}
              color={station.accent}
              emissive={station.accent}
              emissiveIntensity={0.48}
            />
          </mesh>
          {/* Subtle base floor outline tick */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.52]}>
            <planeGeometry args={[0.42, 0.035]} />
            <meshStandardMaterial color={station.accent} emissive={station.accent} emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
