import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CarrierVFXProps {
  reducedMotion?: boolean;
  compact?: boolean;
}

/**
 * Exact Three.js world-local coordinates mapped from Blender SM_USV01_CarrierHull
 * via export_yup=True: (bx, by, bz) -> (bx, bz, -by).
 * Bow points +Z, aft engine bells exhaust toward -Z.
 */
const MAIN_ENGINES: Array<{ pos: [number, number, number]; coreZ: number; radius: number; length: number }> = [
  { pos: [-15.5, 3.2, -62.2], coreZ: -58.4, radius: 2.85, length: 34.0 },
  { pos: [15.5, 3.2, -62.2], coreZ: -58.4, radius: 2.85, length: 34.0 },
  { pos: [-13.5, -4.6, -64.2], coreZ: -60.4, radius: 2.85, length: 34.0 },
  { pos: [13.5, -4.6, -64.2], coreZ: -60.4, radius: 2.85, length: 34.0 },
];

const AUX_ENGINES: Array<{ pos: [number, number, number]; coreZ: number; radius: number; length: number }> = [
  { pos: [-3.6, 0.1, -60.8], coreZ: -58.2, radius: 1.55, length: 19.0 },
  { pos: [3.6, 0.1, -60.8], coreZ: -58.2, radius: 1.55, length: 19.0 },
];

const MAST_STROBES: Array<[number, number, number]> = [
  [-3.2, 20.55, 3.5],
  [3.2, 20.55, 3.5],
];

const BOW_BEACONS: Array<{ pos: [number, number, number]; color: string }> = [
  { pos: [-3.5, 1.35, 62.6], color: '#FF4655' }, // Port aviation crimson
  { pos: [3.5, 1.35, 62.6], color: '#58E4EB' },  // Starboard aviation cyan-teal
];

const DOCK_COLLARS: Array<[number, number, number]> = [
  [-19.55, 0.2, 19.0],
  [19.55, 0.2, 19.0],
];

const RCS_PORTS: Array<{ pos: [number, number, number]; dir: [number, number, number]; phase: number }> = [
  { pos: [-7.0, 1.15, 48.0], dir: [-1, 0.25, 0], phase: 0.0 },
  { pos: [7.0, 1.15, 48.0], dir: [1, 0.25, 0], phase: 3.1 },
  { pos: [-7.0, -1.15, 44.0], dir: [-1, -0.35, 0], phase: 5.4 },
  { pos: [7.0, -1.15, 44.0], dir: [1, -0.35, 0], phase: 8.2 },
];

// Micro-scale cabin window strips along upper hull flanks & ventral keel (sells 1.5km next-gen scale!)
const MICRO_WINDOW_POSITIONS: Array<[number, number, number]> = [];
for (const side of [-1, 1]) {
  for (let i = 0; i < 12; i++) {
    MICRO_WINDOW_POSITIONS.push([side * 15.1, 2.25, -26 + i * 5.2]);
  }
  for (let i = 0; i < 7; i++) {
    MICRO_WINDOW_POSITIONS.push([side * 12.6, 5.25, -18 + i * 6.0]);
  }
}

// Volumetric fusion plume vertex shader (tapered cylinder running along -Z with UV.y = 0 at nozzle -> 1 at tail)
const PLUME_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPosition.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

// Volumetric plasma plume shader with Mach shock diamonds, smooth noise flicker & Fresnel feathering
const PLUME_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uIntensity;
  uniform vec3 uCoreColor;
  uniform vec3 uOuterColor;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    // vUv.y = 0 at nozzle exit -> 1 at plume tip
    float y = clamp(vUv.y, 0.0, 1.0);

    // Smooth Fresnel edge falloff so cone edges never look hard or polygonal
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(abs(dot(N, V)), 2.05);

    // Fast scrolling plasma turbulence
    float flow = y * 5.0 - uTime * 9.5 + uPhase;
    float turb = 0.72 + 0.28 * noise(vec2(vUv.x * 8.0, flow)) + 0.14 * noise(vec2(vUv.x * 18.0, flow * 2.1));

    // Mach shock diamonds (crisp standing wave compression nodes near nozzle)
    float diamondWave = pow(max(0.0, cos((y * 22.0 - uTime * 3.5 + uPhase) * 1.15)), 4.0);
    float diamondMask = smoothstep(0.02, 0.14, y) * (1.0 - smoothstep(0.28, 0.86, y));
    float diamonds = diamondWave * diamondMask * 1.15;

    // Axial fade: hot immediately leaving nozzle, silky dissolve toward tail
    float axial = smoothstep(0.0, 0.05, y) * pow(1.0 - y, 1.65);

    // High-energy subtle flicker
    float pulse = 0.92 + 0.08 * sin(uTime * 19.0 + uPhase * 3.7) * cos(uTime * 11.3 + uPhase);

    vec3 col = mix(uCoreColor * 1.65, uOuterColor * 1.05, smoothstep(0.08, 0.72, y));
    col += uCoreColor * diamonds * 0.95;

    float alpha = fresnel * axial * turb * pulse * uIntensity;
    // Output HDR color > 1.0 near nozzle & Mach diamonds to trigger restrained selective bloom
    gl_FragColor = vec4(col * (0.85 + 0.95 * (1.0 - y) + diamonds * 0.65) * pulse, clamp(alpha, 0.0, 1.0));
  }
`;

// Soft Gaussian radial glow sprite texture (shared across strobes, beacons, lens flare & puffs)
function createGlowTexture(size = 128, horizontalStreak = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;

  ctx.clearRect(0, 0, size, size);
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.16, 'rgba(255, 255, 255, 0.82)');
  grad.addColorStop(0.42, 'rgba(255, 255, 255, 0.22)');
  grad.addColorStop(0.75, 'rgba(255, 255, 255, 0.04)');
  grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  if (horizontalStreak) {
    // Crisp cinema anamorphic horizontal streak
    const streak = ctx.createLinearGradient(0, half, size, half);
    streak.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
    streak.addColorStop(0.32, 'rgba(180, 225, 255, 0.35)');
    streak.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
    streak.addColorStop(0.68, 'rgba(180, 225, 255, 0.35)');
    streak.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = streak;
    ctx.fillRect(0, half - size * 0.035, size, size * 0.07);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Film-grade exterior spaceship VFX mounted inside the USV-01 carrier transform:
 * - Volumetric fusion engine plumes with Mach shock diamonds & flickering sapphire spill light
 * - Exhaust wake plasma wisps drifting aft
 * - Dorsal heat-sink radiator thermal glow
 * - Aviation mast anti-collision double-flash strobes & bow port/starboard nav beacons
 * - Chasing side-hangar launch bay approach lights & docking collar ticks
 * - Intermittent cold-gas RCS attitude puffs
 * - Subtle passing orbital dust streaks & distant anamorphic sun flare
 */
export function CarrierVFX({ reducedMotion = false, compact = false }: CarrierVFXProps) {
  const strobeRefs = useRef<Array<THREE.Sprite | null>>([]);
  const strobeLightRefs = useRef<Array<THREE.PointLight | null>>([]);
  const engineLightRef = useRef<THREE.PointLight>(null);
  const hangarPipRefs = useRef<Array<THREE.Mesh | null>>([]);
  const radiatorMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const rcsRefs = useRef<Array<THREE.Mesh | null>>([]);
  const wakeRef = useRef<THREE.Points>(null);
  const dustRef = useRef<THREE.Points>(null);
  const flareRef = useRef<THREE.Sprite>(null);
  const relayRef = useRef<THREE.Group>(null);
  const lidarRef = useRef<THREE.Mesh>(null);
  const droneARef = useRef<THREE.Group>(null);
  const droneBRef = useRef<THREE.Group>(null);
  const magRingRefs = useRef<Array<THREE.Mesh | null>>([]);
  const shieldRef = useRef<THREE.Mesh>(null);

  const glowTex = useMemo(() => createGlowTexture(128, false), []);
  const flareTex = useMemo(() => createGlowTexture(256, true), []);

  // Build shared tapered plume geometry (open cylinder aligned along -Z, vUv.y=0 at nozzle)
  const { outerGeo, innerGeo, rcsGeo } = useMemo(() => {
    const outer = new THREE.CylinderGeometry(0.95, 0.24, 1.0, 24, 18, true);
    outer.rotateX(Math.PI / 2); // Align axis along Z: +0.5 -> -0.5
    outer.translate(0, 0, -0.5); // Nozzle at z=0, exhaust extends toward z=-1
    // Ensure UV.y = 0 at nozzle (z=0), 1 at tip (z=-1)
    const oUv = outer.attributes.uv;
    for (let i = 0; i < oUv.count; i++) {
      oUv.setY(i, 1.0 - oUv.getY(i));
    }

    const inner = new THREE.CylinderGeometry(0.62, 0.08, 0.62, 20, 14, true);
    inner.rotateX(Math.PI / 2);
    inner.translate(0, 0, -0.31);
    const iUv = inner.attributes.uv;
    for (let i = 0; i < iUv.count; i++) {
      iUv.setY(i, 1.0 - iUv.getY(i));
    }

    const rcs = new THREE.ConeGeometry(0.55, 6.2, 12, 1, true);
    rcs.rotateX(Math.PI / 2);
    rcs.translate(0, 0, 3.1);

    return { outerGeo: outer, innerGeo: inner, rcsGeo: rcs };
  }, []);

  // Unique ShaderMaterial uniforms per engine so shock diamonds pulse organically out of sync
  const plumeMaterials = useMemo(() => {
    const all = [...MAIN_ENGINES, ...AUX_ENGINES];
    return all.map((_, idx) => {
      const outer = new THREE.ShaderMaterial({
        vertexShader: PLUME_VERT,
        fragmentShader: PLUME_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: idx * 2.13 },
          uIntensity: { value: idx < 4 ? 0.72 : 0.56 },
          uCoreColor: { value: new THREE.Color('#78D5FF') },
          uOuterColor: { value: new THREE.Color('#1B5FD1') },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const inner = new THREE.ShaderMaterial({
        vertexShader: PLUME_VERT,
        fragmentShader: PLUME_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: idx * 2.13 + 0.7 },
          uIntensity: { value: idx < 4 ? 0.96 : 0.76 },
          uCoreColor: { value: new THREE.Color('#FFFFFF') },
          uOuterColor: { value: new THREE.Color('#66C7FF') },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      return { outer, inner };
    });
  }, []);

  // Exhaust wake plasma particles drifting aft from all 4 main engines
  const wakeData = useMemo(() => {
    const count = compact ? 52 : 120;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count);
    const engIdx = new Uint8Array(count);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const ei = i % MAIN_ENGINES.length;
      const eng = MAIN_ENGINES[ei];
      engIdx[i] = ei;
      seeds[i] = Math.random();
      vel[i] = 18 + Math.random() * 26;
      const r = Math.random() * eng.radius * 0.72;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = eng.pos[0] + Math.cos(a) * r;
      pos[i * 3 + 1] = eng.pos[1] + Math.sin(a) * r;
      pos[i * 3 + 2] = eng.pos[2] - Math.random() * 52;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geo, vel, engIdx, seeds, count };
  }, [compact]);

  // Subtle passing orbital dust streaks rushing aft (-Z) to communicate massive carrier speed
  const dustData = useMemo(() => {
    const count = compact ? 45 : 110;
    const pos = new Float32Array(count * 3);
    const speed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 145;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 75;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 200;
      speed[i] = 14 + Math.random() * 22;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geo, speed, count };
  }, [compact]);

  // Side hangar runway chase light positions (8 pips per bay)
  const hangarPips = useMemo(() => {
    const arr: Array<{ pos: [number, number, number]; order: number; side: number }> = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const z = -26 + i * 5.2; // Stern -> bow chase order
        arr.push({ pos: [side * 22.8, 0.08, z], order: i, side });
      }
    }
    return arr;
  }, []);

  useEffect(() => {
    return () => {
      glowTex.dispose();
      flareTex.dispose();
      outerGeo.dispose();
      innerGeo.dispose();
      rcsGeo.dispose();
      wakeData.geo.dispose();
      dustData.geo.dispose();
      plumeMaterials.forEach(({ outer, inner }) => {
        outer.dispose();
        inner.dispose();
      });
    };
  }, [glowTex, flareTex, outerGeo, innerGeo, rcsGeo, wakeData.geo, dustData.geo, plumeMaterials]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = reducedMotion ? 1.25 : state.clock.getElapsedTime();

    // Update engine plume shaders
    for (let i = 0; i < plumeMaterials.length; i++) {
      plumeMaterials[i].outer.uniforms.uTime.value = t;
      plumeMaterials[i].inner.uniforms.uTime.value = t;
    }

    // Subtle sapphire engine bounce light flicker onto aft engine clamps & radiator fins
    if (engineLightRef.current) {
      const flicker = reducedMotion ? 1.0 : 0.9 + 0.1 * Math.sin(t * 17.5) * Math.cos(t * 9.3);
      engineLightRef.current.intensity = 420 * flicker;
    }

    // Aviation double-flash anti-collision strobe on twin masts (flash-flash-pause cycle = 2.6s)
    const cycle = t % 2.6;
    const flash =
      reducedMotion
        ? 0.65
        : (cycle > 0.0 && cycle < 0.09) || (cycle > 0.22 && cycle < 0.31)
          ? 1.0
          : 0.08;
    for (let i = 0; i < MAST_STROBES.length; i++) {
      const sp = strobeRefs.current[i];
      if (sp) {
        const s = 1.4 + flash * 5.8;
        sp.scale.set(s, s, 1);
        (sp.material as THREE.SpriteMaterial).opacity = 0.2 + flash * 0.8;
      }
      const pl = strobeLightRefs.current[i];
      if (pl) {
        pl.intensity = flash * 38;
      }
    }

    // Chasing hangar bay approach pips
    const chasePos = reducedMotion ? 3.5 : (t * 4.2) % 10;
    for (let i = 0; i < hangarPipRefs.current.length; i++) {
      const mesh = hangarPipRefs.current[i];
      if (!mesh) continue;
      const dist = Math.abs(hangarPips[i].order - chasePos);
      const glow = Math.max(0, 1 - dist / 1.8);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.22 + glow * 0.78;
    }

    // Subtle breathing thermal glow inside dorsal heat-sink radiator bay
    if (radiatorMatRef.current) {
      radiatorMatRef.current.emissiveIntensity = reducedMotion
        ? 1.15
        : 1.05 + 0.35 * Math.sin(t * 0.65);
    }

    // Intermittent cold-gas RCS attitude puffs (brief realistic bursts every ~10s)
    for (let i = 0; i < RCS_PORTS.length; i++) {
      const mesh = rcsRefs.current[i];
      if (!mesh) continue;
      const c = (t + RCS_PORTS[i].phase) % 10.5;
      const burst = reducedMotion ? 0 : c < 0.45 ? Math.sin((c / 0.45) * Math.PI) : 0;
      mesh.visible = burst > 0.02;
      if (mesh.visible) {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = burst * 0.22;
        mesh.scale.set(0.7 + burst * 0.55, 0.7 + burst * 0.55, 0.6 + burst * 0.75);
      }
    }

    // Stream exhaust wake plasma wisps aft
    if (wakeRef.current && !reducedMotion) {
      const attr = wakeRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < wakeData.count; i++) {
        let z = arr[i * 3 + 2] - wakeData.vel[i] * dt;
        const eng = MAIN_ENGINES[wakeData.engIdx[i]];
        if (z < eng.pos[2] - 58) {
          z = eng.pos[2] - 1.5;
          const r = Math.random() * eng.radius * 0.68;
          const a = Math.random() * Math.PI * 2;
          arr[i * 3] = eng.pos[0] + Math.cos(a) * r;
          arr[i * 3 + 1] = eng.pos[1] + Math.sin(a) * r;
        }
        arr[i * 3 + 2] = z;
      }
      attr.needsUpdate = true;
    }

    // Stream passing orbital dust specks aft (-Z) to give sense of forward cruise
    if (dustRef.current && !reducedMotion) {
      const attr = dustRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < dustData.count; i++) {
        let z = arr[i * 3 + 2] - dustData.speed[i] * dt;
        if (z < -105) {
          z = 95;
          arr[i * 3] = (Math.random() - 0.5) * 145;
          arr[i * 3 + 1] = (Math.random() - 0.5) * 75;
        }
        arr[i * 3 + 2] = z;
      }
      attr.needsUpdate = true;
    }

    // Gentle orbital flare shimmer
    if (flareRef.current && !reducedMotion) {
      const m = flareRef.current.material as THREE.SpriteMaterial;
      m.opacity = 0.24 + 0.05 * Math.sin(t * 1.1);
    }

    // Distant orbital escort/relay micro-beacons drifting gently far out past bow
    if (relayRef.current && !reducedMotion) {
      relayRef.current.position.x = -72 + Math.sin(t * 0.08) * 14;
      relayRef.current.position.y = 24 + Math.cos(t * 0.06) * 4;
    }

    // Sweeping forward LIDAR / deep-space orbital scanner fan off bow wedge
    if (lidarRef.current && !reducedMotion) {
      lidarRef.current.rotation.z = Math.sin(t * 0.36) * 0.32;
      (lidarRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.048 + 0.018 * Math.sin(t * 1.6);
    }

    // Pulsing magnetic plasma containment rings framing each main fusion nozzle
    for (let i = 0; i < magRingRefs.current.length; i++) {
      const m = magRingRefs.current[i];
      if (!m) continue;
      (m.material as THREE.MeshBasicMaterial).opacity = reducedMotion
        ? 0.52
        : 0.38 + 0.28 * (0.5 + 0.5 * Math.sin(t * 4.5 + i * 1.4));
    }

    // Subtle active forward deflector shield ripple every ~12s
    if (shieldRef.current && !reducedMotion) {
      const sc = t % 12.0;
      const pulse = sc < 1.35 ? Math.sin((sc / 1.35) * Math.PI) : 0;
      shieldRef.current.visible = pulse > 0.01;
      if (shieldRef.current.visible) {
        (shieldRef.current.material as THREE.MeshBasicMaterial).opacity = pulse * 0.075;
      }
    }

    // Two autonomous escort recon drones patrolling sleek flanking orbits
    if (droneARef.current && !reducedMotion) {
      const a = t * 0.22;
      droneARef.current.position.set(
        -34 + Math.cos(a) * 12,
        14 + Math.sin(a * 1.4) * 4.2,
        16 + Math.sin(a) * 28
      );
      droneARef.current.rotation.y = a + Math.PI / 2;
    }
    if (droneBRef.current && !reducedMotion) {
      const b = t * 0.19 + Math.PI;
      droneBRef.current.position.set(
        34 + Math.cos(b) * 14,
        -6 + Math.sin(b * 1.3) * 4.5,
        -4 + Math.sin(b) * 32
      );
      droneBRef.current.rotation.y = b + Math.PI / 2;
    }
  });

  const allEngines = [...MAIN_ENGINES, ...AUX_ENGINES];

  return (
    <group name="USV01_VFX">
      {/* 1. Volumetric Fusion Engine Plumes + Core Disks */}
      {allEngines.map((eng, idx) => (
        <group key={`eng_${idx}`} position={eng.pos}>
          {/* Outer ionized plasma cone */}
          <mesh
            geometry={outerGeo}
            material={plumeMaterials[idx].outer}
            scale={[eng.radius, eng.radius, eng.length]}
          />
          {/* Inner incandescent shock-diamond core */}
          <mesh
            geometry={innerGeo}
            material={plumeMaterials[idx].inner}
            scale={[eng.radius * 0.88, eng.radius * 0.88, eng.length]}
          />
          {/* Razor-thin high-energy ion slipstream core filament */}
          <mesh position={[0, 0, -eng.length * 0.34]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[eng.radius * 0.04, eng.radius * 0.18, eng.length * 0.68, 8]} />
            <meshBasicMaterial
              color="#E0F7FF"
              transparent
              opacity={idx < 4 ? 0.42 : 0.28}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          {/* Magnetic containment ring around the 4 main fusion nozzle exits */}
          {idx < 4 && (
            <mesh
              ref={(el) => {
                magRingRefs.current[idx] = el;
              }}
              position={[0, 0, 0.25]}
            >
              <torusGeometry args={[eng.radius * 1.18, 0.085, 8, 36]} />
              <meshBasicMaterial
                color="#7EC8D9"
                transparent
                opacity={0.55}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          )}
          {/* Nozzle mouth soft radial plasma flare */}
          <sprite position={[0, 0, -0.4]} scale={[eng.radius * 3.8, eng.radius * 3.8, 1]}>
            <spriteMaterial
              map={glowTex}
              color="#9BE2FF"
              transparent
              opacity={idx < 4 ? 0.52 : 0.36}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
          {/* Bright recessed HDR core ring inside bell */}
          <mesh position={[0, 0, eng.coreZ - eng.pos[2]]}>
            <circleGeometry args={[eng.radius * 0.7, 24]} />
            <meshBasicMaterial
              color="#C8F2FF"
              transparent
              opacity={0.95}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Real sapphire bounce light cast by the 4 fusion plumes onto rear hull clamps & radiators */}
      <pointLight
        ref={engineLightRef}
        position={[0, 0.5, -72]}
        color="#6CC4FF"
        intensity={420}
        distance={95}
        decay={2}
      />

      {/* 2. Exhaust wake plasma particles drifting aft */}
      <points ref={wakeRef} geometry={wakeData.geo}>
        <pointsMaterial
          map={glowTex}
          color="#96DCFF"
          size={1.65}
          sizeAttenuation
          transparent
          opacity={0.44}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* 3. Subtle dorsal radiator thermal heat glow buried inside the 10 aft heat-sink fins */}
      <mesh position={[0, 7.1, -26.0]}>
        <boxGeometry args={[10.4, 0.55, 27.5]} />
        <meshStandardMaterial
          ref={radiatorMatRef}
          color="#2B1210"
          emissive="#FF4E2A"
          emissiveIntensity={1.15}
          roughness={0.5}
          metalness={0.2}
          toneMapped={false}
        />
      </mesh>

      {/* 4. Twin mast anti-collision double-flash crimson strobes */}
      {MAST_STROBES.map((pos, idx) => (
        <group key={`mast_${idx}`} position={pos}>
          <sprite
            ref={(el) => {
              strobeRefs.current[idx] = el;
            }}
            scale={[5, 5, 1]}
          >
            <spriteMaterial
              map={glowTex}
              color="#FF4655"
              transparent
              opacity={0.9}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
          <pointLight
            ref={(el) => {
              strobeLightRefs.current[idx] = el;
            }}
            color="#FF4655"
            intensity={28}
            distance={18}
            decay={2}
          />
        </group>
      ))}

      {/* 5. Bow navigation running lights (port crimson / starboard cyan-teal) */}
      {BOW_BEACONS.map((b, idx) => (
        <group key={`bow_${idx}`} position={b.pos}>
          <mesh>
            <sphereGeometry args={[0.22, 10, 10]} />
            <meshBasicMaterial color={b.color} toneMapped={false} />
          </mesh>
          <sprite scale={[3.4, 3.4, 1]}>
            <spriteMaterial
              map={glowTex}
              color={b.color}
              transparent
              opacity={0.68}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
        </group>
      ))}

      {/* 6. Chasing side hangar bay approach runway lights */}
      {hangarPips.map((pip, idx) => (
        <mesh
          key={`pip_${idx}`}
          ref={(el) => {
            hangarPipRefs.current[idx] = el;
          }}
          position={pip.pos}
        >
          <boxGeometry args={[0.22, 0.16, 1.35]} />
          <meshBasicMaterial
            color="#FF5A67"
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* 7. Forward docking collar alignment beacons */}
      {DOCK_COLLARS.map((pos, idx) => (
        <sprite key={`dock_${idx}`} position={pos} scale={[2.6, 2.6, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#7EC8D9"
            transparent
            opacity={0.42}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      ))}

      {/* 8. Intermittent cold-gas RCS attitude thruster vapor puffs */}
      {RCS_PORTS.map((port, idx) => {
        const quat = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 0, 1),
          new THREE.Vector3(...port.dir).normalize()
        );
        return (
          <mesh
            key={`rcs_${idx}`}
            ref={(el) => {
              rcsRefs.current[idx] = el;
            }}
            position={port.pos}
            quaternion={quat}
            geometry={rcsGeo}
            visible={false}
          >
            <meshBasicMaterial
              color="#CFE4F5"
              transparent
              opacity={0.18}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}

      {/* 9. Subtle passing orbital dust streaks for forward motion & colossal scale */}
      <points ref={dustRef} geometry={dustData.geo}>
        <pointsMaterial
          map={glowTex}
          color="#CFE2F2"
          size={0.62}
          sizeAttenuation
          transparent
          opacity={0.34}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* 10. Distant cinematic anamorphic sun flare peeking along key light vector */}
      <sprite ref={flareRef} position={[-175, 118, 92]} scale={[190, 58, 1]}>
        <spriteMaterial
          map={flareTex}
          color="#DCEEFF"
          transparent
          opacity={0.26}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* 11. Distant tiny orbital relay / escort beacons for deep cinematic scale */}
      <group ref={relayRef} position={[-72, 24, -128]}>
        <sprite scale={[2.6, 2.6, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#7EC8D9"
            transparent
            opacity={0.55}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
        <sprite position={[18, -9, -22]} scale={[1.8, 1.8, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#FF4655"
            transparent
            opacity={0.52}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>

      {/* 12. Sweeping forward LIDAR / orbital sensor scan fan radiating ahead of bow wedge */}
      <mesh
        ref={lidarRef}
        position={[0, 3.2, 80]}
        rotation={[-Math.PI / 2 + 0.1, 0, 0]}
      >
        <coneGeometry args={[18, 48, 24, 1, true]} />
        <meshBasicMaterial
          color="#7EC8D9"
          transparent
          opacity={0.055}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 13. Subtle km-scale cabin micro-window strips along upper hull flanks */}
      {MICRO_WINDOW_POSITIONS.map((pos, idx) => (
        <mesh key={`mw_${idx}`} position={pos}>
          <boxGeometry args={[0.16, 0.22, 0.68]} />
          <meshBasicMaterial
            color={idx % 5 === 0 ? '#7EC8D9' : '#ECE8E1'}
            transparent
            opacity={0.78}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* 14. Brief subtle active forward deflector shield shimmer */}
      <mesh ref={shieldRef} position={[0, 2.5, 44]} scale={[14, 8, 24]} visible={false}>
        <sphereGeometry args={[1, 24, 18]} />
        <meshBasicMaterial
          color="#7EC8D9"
          wireframe
          transparent
          opacity={0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 15. Two autonomous escort recon drones flanking USV-01 */}
      {[
        { ref: droneARef, pos: [-34, 14, 16] as [number, number, number] },
        { ref: droneBRef, pos: [34, -6, -4] as [number, number, number] },
      ].map(({ ref, pos }, idx) => (
        <group key={`drone_${idx}`} ref={ref} position={pos}>
          <mesh>
            <boxGeometry args={[1.6, 0.48, 2.6]} />
            <meshStandardMaterial color="#1C2833" metalness={0.88} roughness={0.28} />
          </mesh>
          <sprite position={[0, 0, -1.65]} scale={[1.8, 1.8, 1]}>
            <spriteMaterial
              map={glowTex}
              color="#7EC8D9"
              transparent
              opacity={0.82}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
          <sprite position={[0, 0.35, 1.1]} scale={[0.9, 0.9, 1]}>
            <spriteMaterial
              map={glowTex}
              color="#FF4655"
              transparent
              opacity={0.78}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
        </group>
      ))}
    </group>
  );
}
