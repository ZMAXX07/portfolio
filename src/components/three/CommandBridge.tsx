import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { createCarrierTextures } from './carrierTextures';
import { PlanetVista } from './PlanetVista';
import { BridgeMachinery } from './BridgeMachinery';
import { PilotHelmetDisplay } from './PilotHelmetDisplay';
import { carrierState, type HoverTarget } from '../../lib/sceneState';
import { CARRIER_LOCATIONS } from '../../data/carrier';

interface CommandBridgeProps {
  compact?: boolean;
  active: boolean;
  interactive?: boolean;
  onNavigate?: (href: string) => void;
  onHover?: (target: HoverTarget | null) => void;
}

/** Custom GLSL volumetric light beam sloping from canopy or holo-emitter */
const BEAM_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BEAM_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float vFade = smoothstep(0.0, 0.15, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
    float hFade = smoothstep(0.0, 0.45, vUv.x) * smoothstep(1.0, 0.55, vUv.x);
    gl_FragColor = vec4(uColor, vFade * hFade * uOpacity);
  }
`;

/** Builds an ergonomic swept workstation console body using ExtrudeGeometry */
function makeConsoleDeskGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.42, 0);
  s.lineTo(0.42, 0);
  s.lineTo(0.48, 0.16);
  s.lineTo(0.28, 0.72);
  s.lineTo(0.44, 0.88);
  s.lineTo(-0.22, 0.94);
  s.lineTo(-0.42, 0.76);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 1.92,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  geo.center();
  // Rotate so the sculpted side profile faces inward properly
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Sculpted sci-fi bridge operator chair (NO gaming chair!) */
function BridgeSeat({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Weighted octagonal deck base */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.4, 0.08, 8]} />
        <meshStandardMaterial color="#18222F" metalness={0.85} roughness={0.35} />
      </mesh>
      {/* Hydraulic pedestal piston */}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.065, 0.08, 0.36, 12]} />
        <meshStandardMaterial color="#3A4C62" metalness={0.92} roughness={0.22} />
      </mesh>
      {/* Seat pan */}
      <mesh position={[0, 0.44, 0.02]} castShadow>
        <boxGeometry args={[0.52, 0.09, 0.48]} />
        <meshStandardMaterial color="#1B2531" metalness={0.25} roughness={0.68} />
      </mesh>
      {/* Contoured backrest */}
      <mesh position={[0, 0.78, 0.24]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[0.48, 0.62, 0.09]} />
        <meshStandardMaterial color="#1E2936" metalness={0.3} roughness={0.65} />
      </mesh>
      {/* Slim headrest bar */}
      <mesh position={[0, 1.15, 0.29]} rotation={[0.1, 0, 0]}>
        <boxGeometry args={[0.28, 0.14, 0.07]} />
        <meshStandardMaterial color="#161F2A" metalness={0.35} roughness={0.62} />
      </mesh>
      {/* Twin armrests */}
      {[-0.29, 0.29].map((x) => (
        <mesh key={x} position={[x, 0.62, 0.04]}>
          <boxGeometry args={[0.06, 0.06, 0.38]} />
          <meshStandardMaterial color="#263445" metalness={0.78} roughness={0.38} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * AAA Spacecraft Command Bridge Rebuild:
 * Real-time MeshReflectorMaterial steel deck, beveled ExtrudeGeometry console
 * banks, 6 sculpted operator seats, hydraulic canopy struts, live animated
 * ice-blue holographic screens, volumetric god-ray light shafts, starboard
 * holographic globe, port tactical table, and 2K sunlit/night planet vista.
 */
export function CommandBridge({
  compact = false,
  active,
  interactive = false,
  onNavigate,
  onHover,
}: CommandBridgeProps) {
  const tex = useMemo(() => createCarrierTextures(), []);
  const deskGeo = useMemo(() => makeConsoleDeskGeometry(), []);
  const globeOuterRef = useRef<THREE.Group>(null);
  const globeArcRef = useRef<THREE.Mesh>(null);
  const portRingRef = useRef<THREE.Mesh>(null);
  const locGlowRefs = useRef<Record<string, THREE.MeshStandardMaterial | null>>({});
  const hoveredIdRef = useRef<string | null>(null);

  const makeStationHandlers = (id: string, target: HoverTarget) => ({
    onPointerOver: (e: { stopPropagation: () => void }) => {
      if (!interactive) return;
      e.stopPropagation();
      hoveredIdRef.current = id;
      onHover?.(target);
    },
    onPointerOut: (e: { stopPropagation: () => void }) => {
      if (!interactive) return;
      e.stopPropagation();
      if (hoveredIdRef.current === id) hoveredIdRef.current = null;
      onHover?.(null);
    },
    onClick: (e: { stopPropagation: () => void }) => {
      if (!interactive || carrierState.isDragging) return;
      e.stopPropagation();
      onNavigate?.(target.href);
    },
  });

  // Real CC0 Poly Haven 1K PBR Metal Plate Maps (optimized WebP)
  const deckPBR = useTexture({
    map: '/textures/metal_plate_diff.webp',
    normalMap: '/textures/metal_plate_nor.webp',
    roughnessMap: '/textures/metal_plate_rough.webp',
  });
  const hullPBR = useTexture({
    map: '/textures/blue_metal_diff.webp',
    normalMap: '/textures/blue_metal_nor.webp',
    roughnessMap: '/textures/blue_metal_rough.webp',
  });

  useEffect(() => {
    Object.values(deckPBR).forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(6, 6);
      t.anisotropy = 4;
      t.needsUpdate = true;
    });
    deckPBR.map.colorSpace = THREE.SRGBColorSpace;

    Object.values(hullPBR).forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(3, 2);
      t.anisotropy = 4;
      t.needsUpdate = true;
    });
    hullPBR.map.colorSpace = THREE.SRGBColorSpace;
  }, [deckPBR, hullPBR]);

  const canopyBeamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: BEAM_VERT,
        fragmentShader: BEAM_FRAG,
        uniforms: {
          uColor: { value: new THREE.Color('#8AC7EC') },
          uOpacity: { value: 0.085 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    []
  );

  const holoBeamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: BEAM_VERT,
        fragmentShader: BEAM_FRAG,
        uniforms: {
          uColor: { value: new THREE.Color('#6AB8E0') },
          uOpacity: { value: 0.22 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      tex.dispose();
      deskGeo.dispose();
      canopyBeamMat.dispose();
      holoBeamMat.dispose();
    };
  }, [tex, deskGeo, canopyBeamMat, holoBeamMat]);

  useFrame((state, rawDelta) => {
    if (!active) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    // Update live animated bridge displays (throttled internally to ~12 fps)
    tex.screenOrbital.update(t);
    tex.screenMissions.update(t);
    tex.screenSystems.update(t);

    if (globeOuterRef.current) globeOuterRef.current.rotation.y = t * 0.2;
    if (globeArcRef.current) globeArcRef.current.rotation.z = -t * 0.34;
    if (portRingRef.current) portRingRef.current.rotation.z = t * 0.26;

    for (const loc of CARRIER_LOCATIONS) {
      const mat = locGlowRefs.current[loc.id];
      if (!mat) continue;
      const hit =
        carrierState.nearLocation === loc.id ||
        carrierState.focusLocation === loc.id ||
        hoveredIdRef.current === loc.id;
      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, hit ? 2.6 : 1.15, delta * 5);
    }
  });

  const consoleBanks = useMemo(
    () => [
      { pos: [-5.5, 0, -5.5] as [number, number, number], rotY: 0.62, ctrl: tex.screenOrbital },
      { pos: [-6.35, 0, -2.4] as [number, number, number], rotY: 1.18, ctrl: tex.screenMissions },
      { pos: [-5.85, 0, 1.1] as [number, number, number], rotY: 1.52, ctrl: tex.screenSystems },
      { pos: [5.5, 0, -5.5] as [number, number, number], rotY: -0.62, ctrl: tex.screenSystems },
      { pos: [6.35, 0, -2.4] as [number, number, number], rotY: -1.18, ctrl: tex.screenOrbital },
      { pos: [5.85, 0, 1.1] as [number, number, number], rotY: -1.52, ctrl: tex.screenMissions },
    ],
    [tex]
  );

  return (
    <group>
      {/* ── Exterior Space, Nebula, Orbital Ring, Planet & Cruisers ── */}
      <PlanetVista
        planetDay={tex.planetDay}
        planetNight={tex.planetNight}
        planetClouds={tex.planetClouds}
        active={active}
      />

      {/* ── Industrial Machinery, Guardrails, Decals, 7 Mission Pins & Sliding Blast Doors ── */}
      <BridgeMachinery
        active={active}
        interactive={interactive}
        onNavigate={onNavigate}
        onHover={onHover}
      />

      {/* ── Real CC0 Khronos SciFiHelmet Artifact Display (Starboard Command Flank — LOC-01 PROFILE) ── */}
      <group
        {...makeStationHandlers('quarters', {
          label: 'PLAYER QUARTERS',
          code: 'LOC-05',
          href: '#about',
        })}
      >
        <PilotHelmetDisplay position={[3.4, 0, -1.1]} rotationY={-0.46} active={active} />
      </group>

      {/* ── Real-Time Reflective Brushed-Steel Bridge Deck (Poly Haven metal_plate PBR) ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
        <planeGeometry args={[20, 22]} />
        {compact ? (
          <meshStandardMaterial
            map={deckPBR.map}
            normalMap={deckPBR.normalMap}
            normalScale={new THREE.Vector2(0.55, 0.55)}
            roughnessMap={deckPBR.roughnessMap}
            color="#3B4959"
            metalness={0.82}
            roughness={0.52}
          />
        ) : (
          <MeshReflectorMaterial
            mirror={0.44}
            blur={[260, 80]}
            resolution={512}
            mixBlur={0.9}
            mixStrength={1.25}
            roughness={0.62}
            metalness={0.78}
            depthScale={0.32}
            minDepthThreshold={0.5}
            maxDepthThreshold={1.4}
            color="#344252"
            map={deckPBR.map}
            normalMap={deckPBR.normalMap}
            normalScale={new THREE.Vector2(0.45, 0.45)}
            roughnessMap={deckPBR.roughnessMap}
          />
        )}
      </mesh>

      {/* Recessed perforated steel central walkway grate + HDR amber safety curbs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 2.0]} receiveShadow>
        <planeGeometry args={[1.72, 11.4]} />
        <meshStandardMaterial
          map={tex.grateColor}
          bumpMap={tex.grateBump}
          bumpScale={0.06}
          metalness={0.86}
          roughness={0.36}
        />
      </mesh>
      {[-1.08, 1.08].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.016, 2.0]}>
          <planeGeometry args={[0.048, 11.4]} />
          <meshBasicMaterial color={[2.2, 1.18, 0.28]} toneMapped={false} />
        </mesh>
      ))}

      {/* Raised forward panoramic observation apron */}
      <mesh position={[0, 0.14, -8.3]} receiveShadow castShadow>
        <boxGeometry args={[17.2, 0.28, 3.2]} />
        <meshStandardMaterial
          map={tex.hullColor}
          roughnessMap={tex.hullRoughness}
          bumpMap={tex.hullBump}
          metalness={0.84}
          roughness={0.34}
        />
      </mesh>
      <mesh position={[0, 0.29, -6.7]}>
        <boxGeometry args={[15.5, 0.03, 0.05]} />
        <meshBasicMaterial color={[0.65, 1.45, 2.0]} toneMapped={false} />
      </mesh>

      {/* Subtle volumetric light shafts slanting through canopy onto bridge deck */}
      {[-2.2, 2.2].map((x) => (
        <mesh
          key={x}
          position={[x, 2.8, -5.2]}
          rotation={[0.72, x < 0 ? 0.12 : -0.12, 0]}
          material={canopyBeamMat}
        >
          <planeGeometry args={[4.4, 9.6]} />
        </mesh>
      ))}

      {/* Subtle tinted canopy glass reflection pane */}
      <mesh position={[0, 3.1, -9.45]}>
        <planeGeometry args={[15.4, 4.6]} />
        <meshPhysicalMaterial
          color="#1D364A"
          transparent
          opacity={0.075}
          metalness={0.1}
          roughness={0.08}
          reflectivity={0.9}
          depthWrite={false}
        />
      </mesh>

      {/* Forward panoramic low sculpted console rail */}
      <mesh position={[0, 0.72, -9.15]} castShadow receiveShadow>
        <boxGeometry args={[15.0, 0.88, 0.72]} />
        <meshStandardMaterial
          map={tex.hullColor}
          roughnessMap={tex.hullRoughness}
          bumpMap={tex.hullBump}
          metalness={0.84}
          roughness={0.32}
        />
      </mesh>
      {[-3.2, 0, 3.2].map((x, idx) => {
        const s = idx === 1 ? tex.screenOrbital : idx === 0 ? tex.screenMissions : tex.screenSystems;
        return (
          <mesh key={x} position={[x, 1.18, -8.92]} rotation={[-0.68, 0, 0]}>
            <planeGeometry args={[2.15, 0.56]} />
            <meshBasicMaterial map={s.texture} color={[1.18, 1.28, 1.38]} toneMapped={false} />
          </mesh>
        );
      })}

      {/* ── Layered Multi-Faceted Canopy Bulkheads & Hydraulic Struts ── */}
      <mesh position={[0, 5.45, -9.3]} rotation={[0.24, 0, 0]} castShadow>
        <boxGeometry args={[18.2, 0.94, 1.65]} />
        <meshStandardMaterial color="#0F1620" bumpMap={tex.hullBump} metalness={0.86} roughness={0.34} />
      </mesh>
      <mesh position={[0, 4.96, -8.78]}>
        <boxGeometry args={[13.2, 0.05, 0.1]} />
        <meshBasicMaterial color={[0.85, 1.55, 2.05]} toneMapped={false} />
      </mesh>

      {/* Twin Heavy I-Beam Angled Mullions + Parallel Hydraulic Piston Struts */}
      {[-5.2, 5.2].map((x) => {
        const sign = x < 0 ? -1 : 1;
        return (
          <group key={x} position={[x, 3.0, -9.32]} rotation={[0.14, 0, sign * 0.34]}>
            <mesh castShadow>
              <boxGeometry args={[0.52, 5.7, 0.78]} />
              <meshStandardMaterial color="#151F2B" metalness={0.88} roughness={0.3} />
            </mesh>
            {/* Outer flange ribs */}
            <mesh position={[sign * 0.28, 0, 0.22]}>
              <boxGeometry args={[0.1, 5.6, 0.26]} />
              <meshStandardMaterial color="#233142" metalness={0.9} roughness={0.28} />
            </mesh>
            {/* Hydraulic damping cylinder along mullion flank */}
            <mesh position={[-sign * 0.34, -0.4, 0.32]}>
              <cylinderGeometry args={[0.075, 0.075, 3.8, 12]} />
              <meshStandardMaterial color="#3A4C60" metalness={0.94} roughness={0.2} />
            </mesh>
            <mesh position={[-sign * 0.34, 0.9, 0.32]}>
              <cylinderGeometry args={[0.045, 0.045, 1.8, 10]} />
              <meshStandardMaterial color="#9BB0C4" metalness={0.96} roughness={0.14} />
            </mesh>
            {/* HDR Amber edge guide strip */}
            <mesh position={[-sign * 0.27, 0, 0.4]}>
              <boxGeometry args={[0.036, 4.4, 0.04]} />
              <meshBasicMaterial color={[2.3, 1.2, 0.26]} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {/* Outer armored wing bulkheads + recessed conduit piping */}
      {[-8.4, 8.4].map((x) => {
        const sign = x < 0 ? 1 : -1;
        return (
          <group key={x} position={[x, 2.9, -4.4]} rotation={[0, sign * 0.38, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.92, 6.5, 12.6]} />
              <meshStandardMaterial
                map={hullPBR.map}
                normalMap={hullPBR.normalMap}
                normalScale={new THREE.Vector2(0.65, 0.65)}
                roughnessMap={hullPBR.roughnessMap}
                color="#4E647B"
                metalness={0.78}
                roughness={0.56}
              />
            </mesh>
            {/* Twin horizontal wall conduit pipes */}
            {[1.65, 2.0].map((py) => (
              <mesh
                key={py}
                position={[sign * 0.54, py - 2.6, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.055, 0.055, 11.4, 8]} />
                <meshStandardMaterial color="#34465A" metalness={0.92} roughness={0.26} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Overhead curved structural ribs, vent ducts & cool linear fixtures */}
      {[-5.8, -2.0, 2.2, 6.2].map((z, idx) => (
        <group key={z} position={[0, 5.85, z]}>
          <mesh castShadow>
            <boxGeometry args={[18, 0.64, 0.72]} />
            <meshStandardMaterial color="#101721" metalness={0.86} roughness={0.34} />
          </mesh>
          {/* Side chamfered haunch beams */}
          <mesh position={[-7.1, -1.0, 0]} rotation={[0, 0, 0.68]}>
            <boxGeometry args={[3.5, 0.54, 0.64]} />
            <meshStandardMaterial color="#141D28" metalness={0.85} roughness={0.36} />
          </mesh>
          <mesh position={[7.1, -1.0, 0]} rotation={[0, 0, -0.68]}>
            <boxGeometry args={[3.5, 0.54, 0.64]} />
            <meshStandardMaterial color="#141D28" metalness={0.85} roughness={0.36} />
          </mesh>
          {/* HDR recessed overhead light strips */}
          <mesh position={[0, -0.34, 0]}>
            <boxGeometry args={[5.4, 0.04, 0.14]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? [0.85, 1.55, 2.1] : [1.85, 2.0, 2.15]}
              toneMapped={false}
            />
          </mesh>
          {/* Subtle amber flank maintenance strips */}
          {[-6.1, 6.1].map((ax) => (
            <mesh key={ax} position={[ax, -0.78, 0.34]}>
              <boxGeometry args={[0.92, 0.04, 0.04]} />
              <meshBasicMaterial color={[2.1, 1.12, 0.25]} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}

      <mesh position={[0, 6.38, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 21]} />
        <meshStandardMaterial color="#080C12" roughness={0.94} metalness={0.18} />
      </mesh>

      {/* Rear armored airlock bulkhead (360° enclosure) */}
      <group position={[0, 0, 9.2]}>
        <mesh position={[-4.5, 3.0, 0]}>
          <boxGeometry args={[7.4, 6.4, 0.85]} />
          <meshStandardMaterial
            map={tex.hullColor}
            bumpMap={tex.hullBump}
            metalness={0.82}
            roughness={0.4}
          />
        </mesh>
        <mesh position={[4.5, 3.0, 0]}>
          <boxGeometry args={[7.4, 6.4, 0.85]} />
          <meshStandardMaterial
            map={tex.hullColor}
            bumpMap={tex.hullBump}
            metalness={0.82}
            roughness={0.4}
          />
        </mesh>
        <mesh position={[0, 4.9, 0]}>
          <boxGeometry args={[3.2, 2.6, 0.85]} />
          <meshStandardMaterial color="#101822" metalness={0.84} roughness={0.38} />
        </mesh>
        <mesh position={[0, 1.9, 0.24]}>
          <boxGeometry args={[2.3, 3.8, 0.2]} />
          <meshStandardMaterial color="#090E15" metalness={0.88} roughness={0.28} />
        </mesh>
        {[-1.16, 1.16].map((ax) => (
          <mesh key={ax} position={[ax, 1.9, -0.1]}>
            <boxGeometry args={[0.045, 3.4, 0.06]} />
            <meshBasicMaterial color={[2.1, 1.1, 0.24]} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* ── Central Commander's Raised Tactical Dais (LOC-04 SERVICE RECORD) ── */}
      <group
        position={[0, 0, -1.6]}
        {...makeStationHandlers('bridge', {
          label: 'SERVICE RECORD',
          code: 'LOC-05B',
          href: '#experience',
        })}
      >
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.08, 2.34, 0.24, 8]} />
          <meshStandardMaterial color="#161F2A" metalness={0.84} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[1.98, 1.98, 0.032, 8]} />
          <meshStandardMaterial
            ref={(el) => {
              locGlowRefs.current.bridge = el;
            }}
            color="#F08C2E"
            emissive="#F08C2E"
            emissiveIntensity={1.15}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.34, 0]} receiveShadow>
          <cylinderGeometry args={[1.82, 1.94, 0.16, 8]} />
          <meshStandardMaterial color="#111822" metalness={0.86} roughness={0.28} />
        </mesh>
        {/* Sculpted forward tactical parapet console */}
        <mesh position={[0, 0.88, -1.32]} rotation={[0.16, 0, 0]} castShadow>
          <boxGeometry args={[1.92, 0.68, 0.44]} />
          <meshStandardMaterial color="#121B26" metalness={0.86} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.24, -1.24]} rotation={[-0.78, 0, 0]}>
          <planeGeometry args={[1.65, 0.56]} />
          <meshBasicMaterial map={tex.screenOrbital.texture} color={[1.2, 1.32, 1.42]} toneMapped={false} />
        </mesh>
      </group>

      {/* ── Starboard Holographic Orbital Globe Pedestal (LOC-03 ARMORY) ── */}
      <group
        position={[4.5, 0, -4.1]}
        {...makeStationHandlers('armory', {
          label: 'TECHNOLOGY ARMORY',
          code: 'LOC-04',
          href: '#capabilities',
        })}
      >
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.18, 1.42, 0.36, 12]} />
          <meshStandardMaterial color="#161F2B" metalness={0.86} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.64, 0]} castShadow>
          <cylinderGeometry args={[0.88, 1.06, 0.56, 12]} />
          <meshStandardMaterial color="#111822" metalness={0.88} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.94, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 0.036, 28]} />
          <meshStandardMaterial
            ref={(el) => {
              locGlowRefs.current.armory = el;
            }}
            color="#6AB8E0"
            emissive="#6AB8E0"
            emissiveIntensity={1.25}
            toneMapped={false}
          />
        </mesh>
        {/* Subtle volumetric emitter projection cone */}
        <mesh position={[0, 1.62, 0]} material={holoBeamMat}>
          <cylinderGeometry args={[1.15, 0.52, 1.35, 24, 1, true]} />
        </mesh>
        <group ref={globeOuterRef} position={[0, 2.08, 0]}>
          <mesh>
            <sphereGeometry args={[0.98, compact ? 16 : 26, compact ? 12 : 18]} />
            <meshBasicMaterial color={[0.6, 1.3, 1.85]} wireframe transparent opacity={0.58} toneMapped={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.84, 24, 18]} />
            <meshBasicMaterial
              color="#3C90C4"
              transparent
              opacity={0.16}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh rotation={[Math.PI * 0.46, 0, 0]}>
            <torusGeometry args={[1.2, 0.016, 8, 64]} />
            <meshBasicMaterial color={[0.75, 1.55, 2.1]} toneMapped={false} />
          </mesh>
          <mesh ref={globeArcRef} rotation={[Math.PI * 0.25, 0.4, 0]}>
            <torusGeometry args={[1.32, 0.018, 8, 64, Math.PI * 0.8]} />
            <meshBasicMaterial color={[2.3, 1.2, 0.28]} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* ── Port Mission Operations Holographic Table (LOC-02 MISSIONS) ── */}
      <group
        position={[-4.5, 0, -4.1]}
        {...makeStationHandlers('missions', {
          label: 'MISSION HANGAR',
          code: 'LOC-03',
          href: '#work',
        })}
      >
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.28, 1.5, 0.84, 6]} />
          <meshStandardMaterial color="#141D28" metalness={0.86} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.86, 0]}>
          <cylinderGeometry args={[1.34, 1.34, 0.04, 6]} />
          <meshStandardMaterial
            ref={(el) => {
              locGlowRefs.current.missions = el;
            }}
            color="#F08C2E"
            emissive="#F08C2E"
            emissiveIntensity={1.15}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.89, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.18, 6]} />
          <meshBasicMaterial map={tex.screenMissions.texture} color={[1.18, 1.3, 1.4]} toneMapped={false} />
        </mesh>
        <mesh ref={portRingRef} position={[0, 1.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.64, 0.014, 8, 48, Math.PI * 1.4]} />
          <meshBasicMaterial color={[0.7, 1.5, 2.1]} toneMapped={false} />
        </mesh>
      </group>

      {/* ── 6 Sculpted Beveled Console Banks + Operator Chairs ── */}
      {consoleBanks.map((bank, idx) => (
        <group key={idx} position={bank.pos} rotation={[0, bank.rotY, 0]}>
          <mesh geometry={deskGeo} position={[0, 0.47, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={tex.hullColor}
              roughnessMap={tex.hullRoughness}
              metalness={0.86}
              roughness={0.3}
            />
          </mesh>
          {/* Live animated curved-angle display */}
          <mesh position={[0, 1.04, -0.02]} rotation={[-0.38, 0, 0]}>
            <planeGeometry args={[1.76, 0.54]} />
            <meshBasicMaterial map={bank.ctrl.texture} color={[1.18, 1.28, 1.4]} toneMapped={false} />
          </mesh>
          {/* Amber armrest trim */}
          <mesh position={[0, 0.86, 0.36]}>
            <boxGeometry args={[1.76, 0.028, 0.04]} />
            <meshBasicMaterial color={[2.2, 1.15, 0.25]} toneMapped={false} />
          </mesh>
          {/* Sculpted bridge operator chair cleanly tucked behind each desk */}
          <BridgeSeat position={[0, 0, 0.96]} rotationY={0} />
        </group>
      ))}
    </group>
  );
}
