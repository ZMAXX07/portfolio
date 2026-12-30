import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createCarrierTextures } from './carrierTextures';
import { PlanetVista } from './PlanetVista';
import { carrierState } from '../../lib/sceneState';
import { CARRIER_LOCATIONS } from '../../data/carrier';

interface CommandBridgeProps {
  compact?: boolean;
  active: boolean;
}

/**
 * THE COMMAND CARRIER — Multi-faceted AAA Spacecraft Command Bridge.
 * Completely replaces the old architectural concrete atrium:
 * panoramic trapezoidal canopy, sunlit orbital planet vista, escort cruisers,
 * stepped brushed-steel deck with amber seam lights, curved port & starboard
 * holographic consoles, central Commander's platform, and starboard orbital globe.
 */
export function CommandBridge({ compact = false, active }: CommandBridgeProps) {
  const tex = useMemo(() => createCarrierTextures(), []);
  const globeRef = useRef<THREE.Group>(null);
  const holoRingRef = useRef<THREE.Mesh>(null);
  const portTableRingRef = useRef<THREE.Mesh>(null);
  const locGlowRefs = useRef<Record<string, THREE.MeshStandardMaterial | null>>({});

  useEffect(() => {
    return () => tex.dispose();
  }, [tex]);

  useFrame((state, rawDelta) => {
    if (!active) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    if (globeRef.current) {
      globeRef.current.rotation.y = t * 0.22;
    }
    if (holoRingRef.current) {
      holoRingRef.current.rotation.z = -t * 0.35;
    }
    if (portTableRingRef.current) {
      portTableRingRef.current.rotation.z = t * 0.28;
    }

    for (const loc of CARRIER_LOCATIONS) {
      const mat = locGlowRefs.current[loc.id];
      if (!mat) continue;
      const isActive = carrierState.nearLocation === loc.id || carrierState.focusLocation === loc.id;
      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, isActive ? 2.2 : 0.72, delta * 5);
    }
  });

  // Curved console station placements (port & starboard banks)
  const consoleBanks = useMemo(
    () => [
      { pos: [-5.6, 0, -5.6] as [number, number, number], rotY: 0.62, screen: tex.screenOrbital, id: 'quarters' },
      { pos: [-6.4, 0, -2.5] as [number, number, number], rotY: 1.18, screen: tex.screenMissions, id: 'missions' },
      { pos: [-5.9, 0, 1.0] as [number, number, number], rotY: 1.52, screen: tex.screenSystems, id: 'comms' },
      { pos: [5.6, 0, -5.6] as [number, number, number], rotY: -0.62, screen: tex.screenSystems, id: 'record' },
      { pos: [6.4, 0, -2.5] as [number, number, number], rotY: -1.18, screen: tex.screenOrbital, id: 'armory' },
      { pos: [5.9, 0, 1.0] as [number, number, number], rotY: -1.52, screen: tex.screenMissions, id: 'comms' },
    ],
    [tex]
  );

  return (
    <group>
      {/* ── Exterior Space & Planet Horizon ── */}
      <PlanetVista planetDay={tex.planetDay} planetNight={tex.planetNight} active={active} />

      {/* ── Metallic Spacecraft Bridge Deck ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]}>
        <planeGeometry args={[20, 22]} />
        <meshStandardMaterial
          map={tex.floorColor}
          roughnessMap={tex.floorRoughness}
          bumpMap={tex.floorBump}
          bumpScale={0.035}
          metalness={0.72}
          roughness={0.55}
        />
      </mesh>

      {/* Central recessed walkway guide strips (warm amber flanking ice-blue center rail) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.12, 0.014, 1.8]}>
        <planeGeometry args={[0.045, 11.4]} />
        <meshStandardMaterial color="#F08C2E" emissive="#F08C2E" emissiveIntensity={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.12, 0.014, 1.8]}>
        <planeGeometry args={[0.045, 11.4]} />
        <meshStandardMaterial color="#F08C2E" emissive="#F08C2E" emissiveIntensity={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 1.8]}>
        <planeGeometry args={[1.65, 11.2]} />
        <meshStandardMaterial color="#0A1017" metalness={0.85} roughness={0.42} />
      </mesh>

      {/* Raised forward observation apron along canopy base */}
      <mesh position={[0, 0.14, -8.3]}>
        <boxGeometry args={[17, 0.28, 3.2]} />
        <meshStandardMaterial color="#161E29" metalness={0.78} roughness={0.36} />
      </mesh>
      <mesh position={[0, 0.29, -6.7]}>
        <boxGeometry args={[15.5, 0.025, 0.06]} />
        <meshStandardMaterial color="#6AB8E0" emissive="#6AB8E0" emissiveIntensity={0.95} />
      </mesh>

      {/* Forward panoramic low control rail beneath window */}
      <mesh position={[0, 0.72, -9.2]}>
        <boxGeometry args={[14.8, 0.88, 0.68]} />
        <meshStandardMaterial
          color="#131B25"
          bumpMap={tex.hullBump}
          bumpScale={0.02}
          metalness={0.78}
          roughness={0.34}
        />
      </mesh>
      {/* Subtle twin forward rail displays */}
      {[-3.2, 0, 3.2].map((x, idx) => (
        <mesh key={x} position={[x, 1.18, -8.98]} rotation={[-0.68, 0, 0]}>
          <planeGeometry args={[2.1, 0.56]} />
          <meshStandardMaterial
            map={idx === 1 ? tex.screenOrbital : idx === 0 ? tex.screenMissions : tex.screenSystems}
            emissive="#6AB8E0"
            emissiveMap={idx === 1 ? tex.screenOrbital : idx === 0 ? tex.screenMissions : tex.screenSystems}
            emissiveIntensity={0.95}
          />
        </mesh>
      ))}

      {/* ── Massive Multi-Faceted Panoramic Canopy Struts & Overhead Hull ── */}
      {/* Upper canopy lintel beam */}
      <mesh position={[0, 5.45, -9.3]} rotation={[0.24, 0, 0]}>
        <boxGeometry args={[18, 0.9, 1.5]} />
        <meshStandardMaterial color="#101720" metalness={0.82} roughness={0.36} />
      </mesh>
      <mesh position={[0, 4.98, -8.8]}>
        <boxGeometry args={[13.2, 0.05, 0.12]} />
        <meshStandardMaterial color="#6AB8E0" emissive="#6AB8E0" emissiveIntensity={0.75} />
      </mesh>

      {/* Heavy angled diagonal window mullions framing the planet cleanly */}
      {[-5.2, 5.2].map((x) => (
        <group key={x} position={[x, 3.0, -9.35]} rotation={[0.14, 0, x < 0 ? -0.34 : 0.34]}>
          <mesh>
            <boxGeometry args={[0.46, 5.6, 0.72]} />
            <meshStandardMaterial color="#151D27" metalness={0.85} roughness={0.32} />
          </mesh>
          <mesh position={[x < 0 ? 0.24 : -0.24, 0, 0.28]}>
            <boxGeometry args={[0.04, 4.6, 0.05]} />
            <meshStandardMaterial color="#F08C2E" emissive="#F08C2E" emissiveIntensity={0.75} />
          </mesh>
        </group>
      ))}

      {/* Heavy outer angled wing bulkheads closing the left/right horizon */}
      {[-8.4, 8.4].map((x) => (
        <mesh key={x} position={[x, 2.9, -4.6]} rotation={[0, x < 0 ? 0.38 : -0.38, 0]}>
          <boxGeometry args={[0.9, 6.4, 12.2]} />
          <meshStandardMaterial
            color="#0F151D"
            bumpMap={tex.hullBump}
            bumpScale={0.03}
            metalness={0.78}
            roughness={0.42}
          />
        </mesh>
      ))}

      {/* Overhead curved structural canopy arches */}
      {[-5.8, -2.0, 2.2, 6.2].map((z, idx) => (
        <group key={z} position={[0, 5.85, z]}>
          <mesh>
            <boxGeometry args={[17.8, 0.62, 0.68]} />
            <meshStandardMaterial color="#111821" metalness={0.84} roughness={0.36} />
          </mesh>
          {/* Side angled rib haunches */}
          <mesh position={[-7.2, -1.0, 0]} rotation={[0, 0, 0.68]}>
            <boxGeometry args={[3.4, 0.52, 0.62]} />
            <meshStandardMaterial color="#141C26" metalness={0.82} roughness={0.38} />
          </mesh>
          <mesh position={[7.2, -1.0, 0]} rotation={[0, 0, -0.68]}>
            <boxGeometry args={[3.4, 0.52, 0.62]} />
            <meshStandardMaterial color="#141C26" metalness={0.82} roughness={0.38} />
          </mesh>
          {/* Restrained overhead cool light strips */}
          <mesh position={[0, -0.33, 0]}>
            <boxGeometry args={[5.4, 0.04, 0.14]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#6AB8E0' : '#DCEBF7'}
              emissive={idx % 2 === 0 ? '#6AB8E0' : '#DCEBF7'}
              emissiveIntensity={idx % 2 === 0 ? 0.95 : 1.15}
              toneMapped={false}
            />
          </mesh>
          {/* Subtle amber side maintenance accent bars */}
          <mesh position={[-6.1, -0.78, 0.32]}>
            <boxGeometry args={[0.9, 0.04, 0.05]} />
            <meshStandardMaterial color="#F08C2E" emissive="#F08C2E" emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[6.1, -0.78, 0.32]}>
            <boxGeometry args={[0.9, 0.04, 0.05]} />
            <meshStandardMaterial color="#F08C2E" emissive="#F08C2E" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}

      {/* Solid dark roof cap above arches */}
      <mesh position={[0, 6.35, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 21]} />
        <meshStandardMaterial color="#090D12" roughness={0.92} metalness={0.2} />
      </mesh>

      {/* Rear airlock bulkhead framing (encloses 360° camera look) */}
      <group position={[0, 0, 9.2]}>
        <mesh position={[-4.5, 3.0, 0]}>
          <boxGeometry args={[7.4, 6.4, 0.8]} />
          <meshStandardMaterial color="#101720" bumpMap={tex.hullBump} metalness={0.78} roughness={0.44} />
        </mesh>
        <mesh position={[4.5, 3.0, 0]}>
          <boxGeometry args={[7.4, 6.4, 0.8]} />
          <meshStandardMaterial color="#101720" bumpMap={tex.hullBump} metalness={0.78} roughness={0.44} />
        </mesh>
        <mesh position={[0, 4.9, 0]}>
          <boxGeometry args={[3.2, 2.6, 0.8]} />
          <meshStandardMaterial color="#101720" metalness={0.78} roughness={0.44} />
        </mesh>
        {/* Airlock door recess */}
        <mesh position={[0, 1.9, 0.25]}>
          <boxGeometry args={[2.3, 3.8, 0.2]} />
          <meshStandardMaterial color="#090E14" metalness={0.86} roughness={0.3} />
        </mesh>
        <mesh position={[-1.16, 1.9, -0.1]}>
          <boxGeometry args={[0.05, 3.4, 0.06]} />
          <meshStandardMaterial color="#F08C2E" emissive="#F08C2E" emissiveIntensity={0.85} />
        </mesh>
        <mesh position={[1.16, 1.9, -0.1]}>
          <boxGeometry args={[0.05, 3.4, 0.06]} />
          <meshStandardMaterial color="#F08C2E" emissive="#F08C2E" emissiveIntensity={0.85} />
        </mesh>
      </group>

      {/* ── Central Commander's Tactical Dais (LOC-00) ── */}
      <group position={[0, 0, -1.6]}>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[2.0, 2.25, 0.28, 8]} />
          <meshStandardMaterial color="#151D27" metalness={0.8} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0.29, 0]}>
          <cylinderGeometry args={[1.92, 1.92, 0.03, 8]} />
          <meshStandardMaterial
            ref={(el) => {
              locGlowRefs.current.bridge = el;
            }}
            color="#F08C2E"
            emissive="#F08C2E"
            emissiveIntensity={0.72}
          />
        </mesh>
        {/* Forward compact angled tactical console on dais edge */}
        <mesh position={[0, 0.85, -1.35]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[1.85, 0.65, 0.42]} />
          <meshStandardMaterial color="#101720" metalness={0.82} roughness={0.32} />
        </mesh>
        <mesh position={[0, 1.18, -1.26]} rotation={[-0.78, 0, 0]}>
          <planeGeometry args={[1.55, 0.56]} />
          <meshStandardMaterial
            map={tex.screenOrbital}
            emissive="#6AB8E0"
            emissiveMap={tex.screenOrbital}
            emissiveIntensity={1.05}
          />
        </mesh>
      </group>

      {/* ── Starboard Holographic Orbital Globe Pedestal (LOC-03 TECH ARMORY) ── */}
      <group position={[4.5, 0, -4.1]}>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[1.15, 1.38, 0.44, 8]} />
          <meshStandardMaterial color="#161E29" metalness={0.82} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.68, 0]}>
          <cylinderGeometry args={[0.88, 1.02, 0.52, 8]} />
          <meshStandardMaterial color="#111822" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.95, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 0.03, 24]} />
          <meshStandardMaterial
            ref={(el) => {
              locGlowRefs.current.armory = el;
            }}
            color="#6AB8E0"
            emissive="#6AB8E0"
            emissiveIntensity={0.85}
          />
        </mesh>

        {/* Rotating Translucent Wireframe Orbital Hologlobe */}
        <group ref={globeRef} position={[0, 2.05, 0]}>
          <mesh>
            <sphereGeometry args={[0.96, compact ? 16 : 24, compact ? 12 : 18]} />
            <meshBasicMaterial color="#6AB8E0" wireframe transparent opacity={0.48} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.82, 24, 18]} />
            <meshBasicMaterial
              color="#3C8EBC"
              transparent
              opacity={0.14}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          {/* Equatorial orbit arcs */}
          <mesh rotation={[Math.PI * 0.46, 0, 0]}>
            <torusGeometry args={[1.18, 0.015, 8, 64]} />
            <meshBasicMaterial color="#6AB8E0" transparent opacity={0.75} />
          </mesh>
          <mesh ref={holoRingRef} rotation={[Math.PI * 0.25, 0.4, 0]}>
            <torusGeometry args={[1.28, 0.016, 8, 64, Math.PI * 0.8]} />
            <meshBasicMaterial color="#F08C2E" />
          </mesh>
        </group>
      </group>

      {/* ── Port Mission Operations Holographic Table (LOC-02 MISSIONS) ── */}
      <group position={[-4.5, 0, -4.1]}>
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[2.1, 0.88, 1.3]} />
          <meshStandardMaterial color="#141C26" metalness={0.82} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[2.22, 0.04, 1.4]} />
          <meshStandardMaterial
            ref={(el) => {
              locGlowRefs.current.missions = el;
            }}
            color="#F08C2E"
            emissive="#F08C2E"
            emissiveIntensity={0.78}
          />
        </mesh>
        <mesh position={[0, 0.93, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.95, 1.15]} />
          <meshStandardMaterial
            map={tex.screenMissions}
            emissive="#6AB8E0"
            emissiveMap={tex.screenMissions}
            emissiveIntensity={1.1}
          />
        </mesh>
        {/* Subtle floating holographic mission ring above table */}
        <mesh ref={portTableRingRef} position={[0, 1.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.58, 0.012, 8, 48, Math.PI * 1.4]} />
          <meshBasicMaterial color="#6AB8E0" transparent opacity={0.75} />
        </mesh>
      </group>

      {/* ── Curved Port & Starboard Console Banks (6 Ergonomic Stations) ── */}
      {consoleBanks.map((bank, idx) => (
        <group key={idx} position={bank.pos} rotation={[0, bank.rotY, 0]}>
          {/* Desk pedestal */}
          <mesh position={[0, 0.44, 0]}>
            <boxGeometry args={[1.95, 0.88, 0.72]} />
            <meshStandardMaterial color="#121A24" metalness={0.82} roughness={0.35} />
          </mesh>
          {/* Sloped upper monitor hood */}
          <mesh position={[0, 1.06, -0.14]} rotation={[-0.36, 0, 0]}>
            <boxGeometry args={[1.88, 0.62, 0.14]} />
            <meshStandardMaterial color="#192330" metalness={0.84} roughness={0.3} />
          </mesh>
          {/* Procedural ice-blue operational screen */}
          <mesh position={[0, 1.06, -0.06]} rotation={[-0.36, 0, 0]}>
            <planeGeometry args={[1.7, 0.5]} />
            <meshStandardMaterial
              map={bank.screen}
              emissive="#6AB8E0"
              emissiveMap={bank.screen}
              emissiveIntensity={0.92}
            />
          </mesh>
          {/* Warm amber desk lip strip */}
          <mesh position={[0, 0.89, 0.34]}>
            <boxGeometry args={[1.75, 0.03, 0.04]} />
            <meshStandardMaterial color="#F08C2E" emissive="#F08C2E" emissiveIntensity={0.65} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
