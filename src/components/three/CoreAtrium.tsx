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
 * SECTOR 00 — The Core Atrium (Digital Headquarters):
 * Brutalist dark-graphite engineering chamber with procedural PBR basalt floor,
 * instanced perimeter structural ribs, recessed linear ceiling light slits,
 * monumental rear portal vista, octagonal monolith plinth + suspended Kinetic
 * Gyro-Core, floor conduit rails, and 5 distinct interactive sector stations.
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

  // 14 heavy chamfered perimeter wall buttresses in a single draw call
  useEffect(() => {
    const mesh = ribsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    for (let z = -7.5; z <= 7.5; z += 5) {
      dummy.position.set(-10.15, 3.6, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.65, 7.2, 0.52);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    for (let z = -7.5; z <= 7.5; z += 5) {
      dummy.position.set(10.15, 3.6, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.65, 7.2, 0.52);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    for (const x of [-8.2, -3.2, 3.2, 8.2]) {
      dummy.position.set(x, 3.6, -10.15);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.scale.set(0.65, 7.2, 0.58);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    for (const x of [-6.0, 6.0]) {
      dummy.position.set(x, 3.6, 10.15);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.scale.set(0.65, 7.2, 0.58);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  // Precompute floor guide rails connecting the central plinth (0, -1.8) to each station
  const floorRails = useMemo(() => {
    const originX = 0;
    const originZ = -1.8;
    return ATRIUM_STATIONS.map((st) => {
      const dx = st.position[0] - originX;
      const dz = st.position[2] - originZ;
      const length = Math.hypot(dx, dz) - 1.9;
      const angle = Math.atan2(dx, dz);
      const midX = originX + (dx * 0.52);
      const midZ = originZ + (dz * 0.52);
      return { id: st.id, midX, midZ, length: Math.max(0.5, length), angle, accent: st.accent };
    });
  }, []);

  // Smooth diegetic light-bar response when approaching any of the 5 stations
  useFrame((_state, rawDelta) => {
    if (!active) return;
    const delta = Math.min(rawDelta, 0.05);
    for (const st of ATRIUM_STATIONS) {
      const mat = beaconRefs.current[st.id];
      if (!mat) continue;
      const isNear = atriumState.nearStation === st.id;
      const target = isNear ? 2.4 : 0.48;
      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, target, delta * 5.2);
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

      {/* Concentric recessed calibration rings around the central plinth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -1.8]}>
        <ringGeometry args={[2.55, 2.6, 64]} />
        <meshBasicMaterial color="#3A3F48" transparent opacity={0.72} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -1.8]}>
        <ringGeometry args={[4.45, 4.49, 64]} />
        <meshBasicMaterial color="#262B33" transparent opacity={0.68} />
      </mesh>

      {/* Subtle architectural floor conduit rails linking core to all 5 stations */}
      {floorRails.map((rail) => (
        <mesh
          key={rail.id}
          position={[rail.midX, 0.011, rail.midZ]}
          rotation={[-Math.PI / 2, 0, -rail.angle]}
        >
          <planeGeometry args={[0.025, rail.length]} />
          <meshBasicMaterial color={rail.accent} transparent opacity={0.26} />
        </mesh>
      ))}

      {/* Main amber lead-in strip from player spawn toward Core */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 3.2]}>
        <planeGeometry args={[0.042, 6.2]} />
        <meshStandardMaterial color="#D99B26" emissive="#D99B26" emissiveIntensity={0.72} />
      </mesh>

      {/* ── Perimeter Chamber Walls (Gunmetal Blue-Slate) ── */}
      <mesh position={[0, 3.6, -10.5]}>
        <boxGeometry args={[21.5, 7.2, 0.4]} />
        <meshStandardMaterial
          color="#161E27"
          bumpMap={textures.wallBump}
          bumpScale={0.025}
          roughness={0.78}
          metalness={0.28}
        />
      </mesh>
      <mesh position={[0, 3.6, 10.5]}>
        <boxGeometry args={[21.5, 7.2, 0.4]} />
        <meshStandardMaterial color="#131A22" roughness={0.82} metalness={0.22} />
      </mesh>
      <mesh position={[-10.5, 3.6, 0]}>
        <boxGeometry args={[0.4, 7.2, 21.5]} />
        <meshStandardMaterial
          color="#151C24"
          bumpMap={textures.wallBump}
          bumpScale={0.025}
          roughness={0.78}
          metalness={0.28}
        />
      </mesh>
      <mesh position={[10.5, 3.6, 0]}>
        <boxGeometry args={[0.4, 7.2, 21.5]} />
        <meshStandardMaterial
          color="#151C24"
          bumpMap={textures.wallBump}
          bumpScale={0.025}
          roughness={0.78}
          metalness={0.28}
        />
      </mesh>

      {/* Instanced heavy structural buttress ribs */}
      <instancedMesh ref={ribsRef} args={[undefined, undefined, 14]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#232E3A" metalness={0.68} roughness={0.44} />
      </instancedMesh>

      {/* ── Ceiling Slab & Recessed Linear Light Slits ── */}
      <mesh position={[0, 7.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[21.5, 21.5]} />
        <meshStandardMaterial color="#0F151C" roughness={0.9} metalness={0.18} />
      </mesh>
      {[-4.4, 0, 4.4].map((x, idx) => (
        <group key={x} position={[x, 7.06, -1.8]}>
          <mesh>
            <boxGeometry args={[0.24, 0.08, 12.6]} />
            <meshStandardMaterial color="#1D2630" metalness={0.74} roughness={0.38} />
          </mesh>
          <mesh position={[0, -0.045, 0]}>
            <planeGeometry args={[0.11, 12.2]} />
            <meshStandardMaterial
              color="#ECE9E1"
              emissive={idx === 1 ? '#ECE9E1' : '#6E93A6'}
              emissiveIntensity={idx === 1 ? 1.65 : 0.92}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* ── Monumental Recessed Rear Portal Frame ── */}
      <group position={[0, 0, -10.1]}>
        <mesh position={[-1.95, 2.7, 0.2]}>
          <boxGeometry args={[0.6, 5.4, 0.85]} />
          <meshStandardMaterial color="#26323F" metalness={0.8} roughness={0.32} />
        </mesh>
        <mesh position={[1.95, 2.7, 0.2]}>
          <boxGeometry args={[0.6, 5.4, 0.85]} />
          <meshStandardMaterial color="#26323F" metalness={0.8} roughness={0.32} />
        </mesh>
        <mesh position={[0, 5.45, 0.2]}>
          <boxGeometry args={[4.5, 0.52, 0.85]} />
          <meshStandardMaterial color="#26323F" metalness={0.8} roughness={0.32} />
        </mesh>
        <mesh position={[0, 2.6, -0.05]}>
          <planeGeometry args={[3.2, 5.1]} />
          <meshStandardMaterial color="#0E1318" metalness={0.92} roughness={0.22} />
        </mesh>
        <mesh position={[0, 2.6, -0.02]}>
          <planeGeometry args={[0.045, 4.9]} />
          <meshStandardMaterial
            color="#ECE9E1"
            emissive="#ECE9E1"
            emissiveIntensity={1.75}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.03, 0.28]}>
          <boxGeometry args={[3.3, 0.05, 0.08]} />
          <meshStandardMaterial color="#D99B26" emissive="#D99B26" emissiveIntensity={1.25} />
        </mesh>
      </group>

      {/* ── Central Monolith Plinth & Suspended Kinetic Gyro-Core ── */}
      <group position={[0, 0, -1.8]}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[1.95, 2.15, 0.36, 8]} />
          <meshStandardMaterial color="#1B242E" metalness={0.76} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.37, 0]}>
          <cylinderGeometry args={[1.66, 1.66, 0.028, 8]} />
          <meshStandardMaterial color="#D99B26" emissive="#D99B26" emissiveIntensity={1.3} />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <cylinderGeometry args={[1.45, 1.68, 0.46, 8]} />
          <meshStandardMaterial color="#273340" metalness={0.86} roughness={0.28} />
        </mesh>

        <group position={[0, 2.65, 0]}>
          <KineticAperture compact={compact} active={active} />
        </group>
      </group>

      {/* ── Five Architectural Destination Monoliths (SEC-01 to SEC-05) ── */}
      {ATRIUM_STATIONS.map((station) => (
        <group key={station.id} position={station.position} rotation={[0, station.rotationY, 0]}>
          {/* Heavy plinth base */}
          <mesh position={[0, 0.09, 0]}>
            <boxGeometry args={[1.12, 0.18, 0.62]} />
            <meshStandardMaterial color="#181B20" metalness={0.7} roughness={0.46} />
          </mesh>
          {/* Main brushed monolith body */}
          <mesh position={[0, 1.28, 0]}>
            <boxGeometry args={[0.74, 2.22, 0.24]} />
            <meshStandardMaterial color="#1F232A" metalness={0.82} roughness={0.3} />
          </mesh>
          {/* Upper notched cap bar */}
          <mesh position={[0, 2.43, 0.02]}>
            <boxGeometry args={[0.78, 0.08, 0.28]} />
            <meshStandardMaterial color="#2A2F38" metalness={0.85} roughness={0.28} />
          </mesh>
          {/* Vertical proximity light bar */}
          <mesh position={[0, 1.28, 0.125]}>
            <planeGeometry args={[0.048, 1.56]} />
            <meshStandardMaterial
              ref={(el) => {
                beaconRefs.current[station.id] = el;
              }}
              color={station.accent}
              emissive={station.accent}
              emissiveIntensity={0.48}
            />
          </mesh>
          {/* Recessed dark glass screen trim */}
          <mesh position={[0, 1.85, 0.122]}>
            <planeGeometry args={[0.46, 0.28]} />
            <meshStandardMaterial color="#0A0C0F" metalness={0.9} roughness={0.18} />
          </mesh>
          {/* Floor approach threshold strip */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.56]}>
            <planeGeometry args={[0.52, 0.036]} />
            <meshStandardMaterial color={station.accent} emissive={station.accent} emissiveIntensity={0.62} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
