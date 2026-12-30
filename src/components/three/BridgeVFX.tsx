import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface BridgeVFXProps {
  reducedMotion?: boolean;
  compact?: boolean;
}

/**
 * Exact interior Command Bridge coordinates mapped from Blender build_loc02_bridge.py
 * via export_yup=True: (bx, by, bz) -> (bx, bz, -by).
 * Canopy faces +Z toward Earth; rear airlock sits at z = -8.65.
 * NOTE: Camera scroll spline passes along x=0, z=-1.5..-2.2 — holo elements sit safely clear!
 */
const SCONCE_POSITIONS: Array<{ pos: [number, number, number]; color: string }> = [
  { pos: [-5.38, 2.75, -1.2], color: '#CFE6F5' },
  { pos: [5.38, 2.75, -1.2], color: '#CFE6F5' },
  { pos: [-5.38, 2.75, -5.0], color: '#CFE6F5' },
  { pos: [5.38, 2.75, -5.0], color: '#CFE6F5' },
  { pos: [-5.38, 2.75, -7.6], color: '#FF4655' },
  { pos: [5.38, 2.75, -7.6], color: '#FF4655' },
];

const DIAGNOSTIC_LEDS: Array<{ pos: [number, number, number]; color: string; phase: number }> = [
  { pos: [-1.32, 1.56, -8.52], color: '#FF4655', phase: 0.0 },
  { pos: [1.32, 1.56, -8.52], color: '#FF4655', phase: 1.57 },
  { pos: [-2.35, 1.72, -8.14], color: '#7EC8D9', phase: 0.7 },
  { pos: [2.35, 1.72, -8.14], color: '#7EC8D9', phase: 2.3 },
  { pos: [-4.1, 1.15, -2.55], color: '#7EC8D9', phase: 3.1 },
  { pos: [4.1, 1.15, -2.55], color: '#7EC8D9', phase: 4.2 },
];

const CEIL_BLADE_Z = [-1.1, -3.7, -6.3];
const WALL_PANEL_Z = [-1.1, -3.7, -6.3];
const PORT_CYAN = '#5AD2FF';
const STBD_CORAL = '#FF4655';

// Soft volumetric Earthshine light shaft shader
const SHAFT_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SHAFT_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uAlpha;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    float beam = pow(clamp(vUv.y, 0.0, 1.0), 1.55) * smoothstep(1.0, 0.86, vUv.y);
    float sideFade = pow(max(sin(vUv.x * 3.14159265), 0.0), 1.8);
    float edgeSoft = pow(abs(dot(normalize(vNormalView), normalize(vViewPos))), 0.65);
    float shimmer = 0.88 + 0.12 * sin(vUv.x * 9.0 + uTime * 0.42) * cos(vUv.y * 5.0 - uTime * 0.25);
    float alpha = beam * sideFade * edgeSoft * shimmer * uAlpha;
    gl_FragColor = vec4(uColor * (0.9 + 0.3 * beam), clamp(alpha, 0.0, 1.0));
  }
`;

// Laser-projected volumetric holo-globe grid shader (next-gen aerospace tactical map)
const HOLO_VERT = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec2 vUv;
  varying vec3 vLocalPos;
  void main() {
    vUv = uv;
    vLocalPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HOLO_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec2 vUv;
  varying vec3 vLocalPos;

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(N, V)), 2.2);

    // Fine latitude & longitude laser projection grid
    float lat = smoothstep(0.92, 1.0, abs(cos(vUv.y * 3.14159 * 10.0)));
    float lon = smoothstep(0.92, 1.0, abs(cos((vUv.x + uTime * 0.04) * 3.14159 * 18.0)));
    float grid = max(lat, lon);

    // Crisp horizontal scan sweep moving top-to-bottom across globe
    float scan = smoothstep(0.08, 0.0, abs(fract(vUv.y - uTime * 0.16) - 0.5));

    float alpha = clamp(fresnel * 0.58 + grid * 0.42 + scan * 0.25, 0.0, 0.85);
    gl_FragColor = vec4(uColor * (1.05 + scan * 0.8 + grid * 0.45), alpha);
  }
`;

// Vertical emitter projection cone rising from the central console housing into the holo-globe
const EMITTER_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    float vFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.2, vUv.y);
    float edge = pow(abs(dot(normalize(vNormalView), normalize(vViewPos))), 1.4);
    float scan = 0.72 + 0.28 * sin(vUv.y * 28.0 - uTime * 6.5);
    gl_FragColor = vec4(uColor * 0.9, vFade * edge * scan * 0.16);
  }
`;

function createSoftGlowSprite(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.22, 'rgba(255, 255, 255, 0.62)');
  g.addColorStop(0.55, 'rgba(255, 255, 255, 0.14)');
  g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp frameless AR smart-glass holographic side panel texture */
function createSideGlassPanelTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  // Subtle etched background grid
  ctx.strokeStyle = 'rgba(126, 200, 217, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 24; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 24);
    ctx.lineTo(x, 232);
    ctx.stroke();
  }
  for (let y = 24; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(488, y);
    ctx.stroke();
  }

  // Thin corner brackets (smart-glass AR frame)
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  const m = 18;
  const k = 28;
  ctx.beginPath();
  ctx.moveTo(m, m + k); ctx.lineTo(m, m); ctx.lineTo(m + k, m);
  ctx.moveTo(512 - m - k, m); ctx.lineTo(512 - m, m); ctx.lineTo(512 - m, m + k);
  ctx.moveTo(m, 256 - m - k); ctx.lineTo(m, 256 - m); ctx.lineTo(m + k, 256 - m);
  ctx.moveTo(512 - m - k, 256 - m); ctx.lineTo(512 - m, 256 - m); ctx.lineTo(512 - m, 256 - m - k);
  ctx.stroke();

  // Subtle schematic ring + live bar strips
  ctx.strokeStyle = 'rgba(126, 200, 217, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(96, 134, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = accent;
  ctx.beginPath();
  ctx.arc(96, 134, 30, -0.7, 1.8);
  ctx.stroke();

  ctx.fillStyle = '#ECE8E1';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(title, 172, 92);
  ctx.fillStyle = accent;
  ctx.font = 'bold 16px monospace';
  ctx.fillText(subtitle, 172, 122);

  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 3 === 0 ? accent : 'rgba(126, 200, 217, 0.55)';
    const w = 48 + ((i * 37) % 165);
    ctx.fillRect(172, 144 + i * 11, w, 5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Ultra-restrained etched AR flight telemetry HUD painted directly onto the panoramic glass */
function createCanopyHudTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 1024, 512);

  // Subtle horizontal pitch ladder ticks at center
  ctx.strokeStyle = 'rgba(126, 200, 217, 0.42)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    const y = 256 + i * 44;
    const len = i === 0 ? 48 : 26;
    ctx.beginPath();
    ctx.moveTo(512 - 120 - len, y);
    ctx.lineTo(512 - 120, y);
    ctx.moveTo(512 + 120, y);
    ctx.lineTo(512 + 120 + len, y);
    ctx.stroke();
  }

  // Center hairline boresight reticle
  ctx.strokeStyle = 'rgba(255, 70, 85, 0.55)';
  ctx.beginPath();
  ctx.arc(512, 256, 12, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp micro corner readouts
  ctx.fillStyle = 'rgba(126, 200, 217, 0.65)';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('ORBIT // 412.6 KM', 54, 62);
  ctx.fillText('ATT // NOMINAL', 54, 464);
  ctx.textAlign = 'right';
  ctx.fillText('VEL // 7.66 KM/S', 970, 62);
  ctx.fillStyle = 'rgba(255, 70, 85, 0.68)';
  ctx.fillText('SYS // USV-01 MK-IV', 970, 464);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Next-Gen Command Bridge VFX & Advanced Aerospace Technology Suite:
 * - Floating laser-projected orbital holo-globe above the central forward console (clear of camera spline)
 * - Dual frameless AR smart-glass holographic displays over port & starboard wing desks
 * - Subtle etched F-35 / Star Citizen flight-data HUD directly on the panoramic canopy glass
 * - Recessed indirect architectural ceiling light blades for sleek modern spacecraft lighting
 * - Animated floor photon vector strips directing focus straight toward Earth
 * - Volumetric Earthshine light shafts, drifting cabin dust motes & conduit pulse strips
 */
export function BridgeVFX({ reducedMotion = false, compact = false }: BridgeVFXProps) {
  const dustRef = useRef<THREE.Points>(null);
  const ledRefs = useRef<Array<THREE.Mesh | null>>([]);
  const beaconRef = useRef<THREE.Sprite>(null);
  const earthLightRef = useRef<THREE.PointLight>(null);
  const holoRingARef = useRef<THREE.Mesh>(null);
  const holoRingBRef = useRef<THREE.Mesh>(null);
  const holoNodeRef = useRef<THREE.Mesh>(null);
  const floorPulseRefs = useRef<Array<THREE.Mesh | null>>([]);
  const conduitRefs = useRef<Array<THREE.Mesh | null>>([]);

  const glowTex = useMemo(() => createSoftGlowSprite(), []);
  const portPanelTex = useMemo(
    () => createSideGlassPanelTexture('SYSTEMS', 'REACTOR / PROP: 98.4%', '#7EC8D9'),
    []
  );
  const stbdPanelTex = useMemo(
    () => createSideGlassPanelTexture('MISSIONS', 'USV-01 // 07 DOSSIERS', '#FF4655'),
    []
  );
  const canopyHudTex = useMemo(() => createCanopyHudTexture(), []);

  const shaftMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHAFT_VERT,
        fragmentShader: SHAFT_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uAlpha: { value: compact ? 0.045 : 0.068 },
          uColor: { value: new THREE.Color('#7EC6F2') },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [compact]
  );

  const holoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: HOLO_VERT,
        fragmentShader: HOLO_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color('#7EC8D9') },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.FrontSide,
      }),
    []
  );

  const emitterMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHAFT_VERT,
        fragmentShader: EMITTER_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color('#7EC8D9') },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    []
  );

  // Subtle floating dust motes drifting across cabin volume
  const dustData = useMemo(() => {
    const count = compact ? 55 : 155;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9.8;
      pos[i * 3 + 1] = 0.45 + Math.random() * 3.45;
      pos[i * 3 + 2] = -7.8 + Math.random() * 9.4;
      vel[i * 3] = (Math.random() - 0.5) * 0.09;
      vel[i * 3 + 1] = -0.025 + Math.random() * 0.05;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.07;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geo, vel, count };
  }, [compact]);

  // Animated floor walkway photon guide pips leading toward panoramic canopy (+Z)
  const floorPips = useMemo(() => {
    const arr: Array<{ pos: [number, number, number]; order: number }> = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        arr.push({ pos: [side * 1.12, 0.045, -7.2 + i * 1.05], order: i });
      }
    }
    return arr;
  }, []);

  useEffect(() => {
    return () => {
      glowTex.dispose();
      portPanelTex.dispose();
      stbdPanelTex.dispose();
      canopyHudTex.dispose();
      shaftMat.dispose();
      holoMat.dispose();
      emitterMat.dispose();
      dustData.geo.dispose();
    };
  }, [glowTex, portPanelTex, stbdPanelTex, canopyHudTex, shaftMat, holoMat, emitterMat, dustData.geo]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = reducedMotion ? 1.5 : state.clock.getElapsedTime();

    shaftMat.uniforms.uTime.value = t;
    holoMat.uniforms.uTime.value = t;
    emitterMat.uniforms.uTime.value = t;

    // Gentle living Earthshine ripple through the panoramic canopy
    if (earthLightRef.current && !reducedMotion) {
      earthLightRef.current.intensity = 20.0 + Math.sin(t * 0.45) * 1.8;
    }

    // Rotate central holographic orbital projection rings & orbiting carrier vector node
    if (holoRingARef.current && !reducedMotion) {
      holoRingARef.current.rotation.z = t * 0.34;
    }
    if (holoRingBRef.current && !reducedMotion) {
      holoRingBRef.current.rotation.z = -t * 0.48;
    }
    if (holoNodeRef.current && !reducedMotion) {
      const a = t * 0.85;
      holoNodeRef.current.position.set(Math.cos(a) * 0.56, Math.sin(a) * 0.19, Math.sin(a) * 0.52);
    }

    // Chasing floor walkway photon vector ticks pointing toward Earth (+Z)
    const wave = reducedMotion ? 3.5 : (t * 3.8) % 9.5;
    for (let i = 0; i < floorPulseRefs.current.length; i++) {
      const mesh = floorPulseRefs.current[i];
      if (!mesh) continue;
      const dist = Math.abs(floorPips[i].order - wave);
      const glow = Math.max(0, 1 - dist / 1.8);
      (mesh.material as THREE.MeshBasicMaterial).opacity = 0.16 + glow * 0.72;
    }

    // Flowing rear airlock conduit pulse strips
    for (let i = 0; i < conduitRefs.current.length; i++) {
      const mesh = conduitRefs.current[i];
      if (!mesh) continue;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = reducedMotion ? 0.5 : 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.1));
    }

    // Drift cabin dust motes lazily through the light shafts
    if (dustRef.current && !reducedMotion) {
      const attr = dustRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < dustData.count; i++) {
        let x = arr[i * 3] + dustData.vel[i * 3] * dt;
        let y = arr[i * 3 + 1] + dustData.vel[i * 3 + 1] * dt;
        let z = arr[i * 3 + 2] + dustData.vel[i * 3 + 2] * dt;
        if (x > 4.9) x = -4.9;
        if (x < -4.9) x = 4.9;
        if (y > 3.9) y = 0.45;
        if (y < 0.45) y = 3.9;
        if (z > 1.6) z = -7.8;
        if (z < -7.8) z = 1.6;
        arr[i * 3] = x;
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = z;
      }
      attr.needsUpdate = true;
    }

    // Slow calm diagnostic LED breathing on airlock & consoles
    for (let i = 0; i < DIAGNOSTIC_LEDS.length; i++) {
      const mesh = ledRefs.current[i];
      if (!mesh) continue;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      const pulse = reducedMotion ? 0.78 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.9 + DIAGNOSTIC_LEDS[i].phase));
      mat.opacity = pulse;
    }

    // Distant orbital shuttle/beacon gliding silently past the canopy window
    if (beaconRef.current && !reducedMotion) {
      const x = ((t * 1.35 + 14) % 52) - 26;
      beaconRef.current.position.set(x, 3.2 + Math.sin(t * 0.25) * 0.8, 22);
      (beaconRef.current.material as THREE.SpriteMaterial).opacity = (t % 1.9) < 0.14 ? 0.85 : 0.2;
    }
  });

  return (
    <group name="LOC02_BridgeVFX">
      {/* 1. Cool sapphire Earthshine pouring inward through panoramic armored canopy */}
      <pointLight
        ref={earthLightRef}
        position={[-1.4, 2.8, 5.2]}
        color="#6CC4FF"
        intensity={20.0}
        distance={19}
        decay={2}
      />

      {/* 2. Recessed architectural indirect ceiling light blades (Portal / Split Fiction dual-tone) */}
      {CEIL_BLADE_Z.map((z, idx) => (
        <group key={`blade_${idx}`} position={[0, 4.02, z]}>
          <mesh>
            <boxGeometry args={[7.8, 0.04, 0.10]} />
            <meshBasicMaterial
              color={idx === 2 ? STBD_CORAL : '#E4F3FF'}
              transparent
              opacity={idx === 2 ? 0.78 : 0.9}
              toneMapped={false}
            />
          </mesh>
          {/* Left cyan & right coral micro end-caps */}
          <mesh position={[-4.05, 0, 0]}>
            <boxGeometry args={[0.28, 0.05, 0.12]} />
            <meshBasicMaterial color={PORT_CYAN} toneMapped={false} />
          </mesh>
          <mesh position={[4.05, 0, 0]}>
            <boxGeometry args={[0.28, 0.05, 0.12]} />
            <meshBasicMaterial color={STBD_CORAL} toneMapped={false} />
          </mesh>
          <pointLight
            position={[0, -0.35, 0]}
            color={idx === 2 ? STBD_CORAL : '#DCEEFF'}
            intensity={idx === 2 ? 8.5 : 13.0}
            distance={12}
            decay={2}
          />
        </group>
      ))}

      {/* 2B. Portal / Split Fiction Modular Satin-White Ceramic Wall Panels + Split Energy Rails */}
      {WALL_PANEL_Z.map((z, i) => (
        <group key={`wp_${i}`}>
          {/* Port side (-X) clean ceramic panels + cyan edge strip */}
          <mesh position={[-5.36, 1.95, z]}>
            <boxGeometry args={[0.08, 2.35, 1.88]} />
            <meshStandardMaterial color="#D4DEE7" roughness={0.32} metalness={0.14} envMapIntensity={0.85} />
          </mesh>
          <mesh position={[-5.30, 0.68, z]}>
            <boxGeometry args={[0.04, 0.045, 1.92]} />
            <meshBasicMaterial color={PORT_CYAN} toneMapped={false} />
          </mesh>
          {/* Starboard side (+X) clean ceramic panels + coral-crimson edge strip */}
          <mesh position={[5.36, 1.95, z]}>
            <boxGeometry args={[0.08, 2.35, 1.88]} />
            <meshStandardMaterial color="#D4DEE7" roughness={0.32} metalness={0.14} envMapIntensity={0.85} />
          </mesh>
          <mesh position={[5.30, 0.68, z]}>
            <boxGeometry args={[0.04, 0.045, 1.92]} />
            <meshBasicMaterial color={STBD_CORAL} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* 2C. Upper chamfer edge-lit glass baffles along both sides */}
      {[-4.72, 4.72].map((x, idx) => (
        <mesh key={`baffle_${idx}`} position={[x, 3.36, -3.5]} rotation={[0, 0, idx === 0 ? -0.45 : 0.45]}>
          <boxGeometry args={[0.03, 0.42, 7.6]} />
          <meshPhysicalMaterial
            color={idx === 0 ? '#A8E2FF' : '#FFB0B7'}
            transparent
            opacity={0.22}
            roughness={0.08}
            metalness={0.1}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* 2D. Signature Overhead Circular Precision Aperture Ring (Split Cyan / Coral Energy Iris) */}
      <group position={[0, 4.02, -2.6]} rotation={[Math.PI / 2, 0, 0]}>
        {/* Machined dark-titanium outer structural bezel */}
        <mesh>
          <torusGeometry args={[2.42, 0.14, 12, 64]} />
          <meshStandardMaterial color="#1E2B38" metalness={0.88} roughness={0.26} envMapIntensity={1.45} />
        </mesh>
        {/* Inner satin white ceramic collar */}
        <mesh>
          <torusGeometry args={[2.22, 0.06, 10, 64]} />
          <meshStandardMaterial color="#DCE6F0" metalness={0.2} roughness={0.34} />
        </mesh>
        {/* Port semicircle cyan energy arc */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[2.16, 0.032, 8, 40, Math.PI]} />
          <meshBasicMaterial color={PORT_CYAN} toneMapped={false} />
        </mesh>
        {/* Starboard semicircle coral-crimson energy arc */}
        <mesh rotation={[0, 0, -Math.PI / 2]}>
          <torusGeometry args={[2.16, 0.032, 8, 40, Math.PI]} />
          <meshBasicMaterial color={STBD_CORAL} toneMapped={false} />
        </mesh>
      </group>

      {/* 2E. Clean Aperture / Split Fiction Airlock Surround Frame + Split Color Key */}
      <group position={[0, 1.48, -8.38]}>
        <mesh position={[-1.62, 0, 0]}>
          <boxGeometry args={[0.24, 2.95, 0.14]} />
          <meshStandardMaterial color="#DCE6F0" roughness={0.28} metalness={0.18} />
        </mesh>
        <mesh position={[1.62, 0, 0]}>
          <boxGeometry args={[0.24, 2.95, 0.14]} />
          <meshStandardMaterial color="#DCE6F0" roughness={0.28} metalness={0.18} />
        </mesh>
        <mesh position={[0, 1.48, 0]}>
          <boxGeometry args={[3.48, 0.24, 0.14]} />
          <meshStandardMaterial color="#DCE6F0" roughness={0.28} metalness={0.18} />
        </mesh>
        {/* Left cyan & right coral airlock edge accent bars */}
        <mesh position={[-1.48, 0, 0.08]}>
          <boxGeometry args={[0.04, 2.75, 0.03]} />
          <meshBasicMaterial color={PORT_CYAN} toneMapped={false} />
        </mesh>
        <mesh position={[1.48, 0, 0.08]}>
          <boxGeometry args={[0.04, 2.75, 0.03]} />
          <meshBasicMaterial color={STBD_CORAL} toneMapped={false} />
        </mesh>
      </group>

      {/* 3. Laser-Projected Orbital Tactical Holo-Globe centered cleanly above forward Command Rail */}
      <group position={[0, 1.72, 0.42]}>
        {/* Emitter fan connecting console desk directly into projection */}
        <mesh position={[0, -0.44, 0]} material={emitterMat}>
          <cylinderGeometry args={[0.36, 0.12, 0.56, 20, 1, true]} />
        </mesh>
        {/* Holographic grid sphere */}
        <mesh material={holoMat}>
          <sphereGeometry args={[0.36, 32, 24]} />
        </mesh>
        {/* Counter-rotating orbital vector rings */}
        <mesh ref={holoRingARef} rotation={[1.28, 0.25, 0]}>
          <torusGeometry args={[0.52, 0.008, 8, 64]} />
          <meshBasicMaterial
            color="#7EC8D9"
            transparent
            opacity={0.78}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={holoRingBRef} rotation={[1.76, -0.42, 0]}>
          <torusGeometry args={[0.56, 0.007, 8, 64]} />
          <meshBasicMaterial
            color="#FF4655"
            transparent
            opacity={0.82}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        {/* Pulsing tracking node riding orbital plane */}
        <mesh ref={holoNodeRef}>
          <sphereGeometry args={[0.026, 8, 8]} />
          <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
        </mesh>
        {/* Real subtle sapphire projection bounce onto Command Rail steel */}
        <pointLight color="#7EC8D9" intensity={5.2} distance={4.8} decay={2} />
      </group>

      {/* 4. Frameless AR Smart-Glass Holographic Displays above port & starboard wing desks */}
      <mesh position={[-3.72, 1.56, -3.6]} rotation={[0, 1.18, 0]}>
        <planeGeometry args={[1.65, 0.82]} />
        <meshBasicMaterial
          map={portPanelTex}
          transparent
          opacity={0.72}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[3.72, 1.56, -3.6]} rotation={[0, -1.18, 0]}>
        <planeGeometry args={[1.65, 0.82]} />
        <meshBasicMaterial
          map={stbdPanelTex}
          transparent
          opacity={0.72}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 5. Etched F-35 / Star Citizen AR Telemetry Reticle integrated on panoramic canopy glass */}
      <mesh position={[0, 2.38, 2.24]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[6.8, 2.4]} />
        <meshBasicMaterial
          map={canopyHudTex}
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 6. Animated Floor Walkway Photon Vector Strips leading forward to Earth viewport */}
      {floorPips.map((pip, idx) => (
        <mesh
          key={`fpip_${idx}`}
          ref={(el) => {
            floorPulseRefs.current[idx] = el;
          }}
          position={pip.pos}
        >
          <boxGeometry args={[0.045, 0.015, 0.42]} />
          <meshBasicMaterial
            color="#7EC8D9"
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* 7. Dual Split-Tone Vertical Conduit Pulses (Cyan Port / Coral Starboard) */}
      {[-1.44, 1.44].map((x, idx) => (
        <mesh
          key={`conduit_${idx}`}
          ref={(el) => {
            conduitRefs.current[idx] = el;
          }}
          position={[x, 1.4, -8.46]}
        >
          <boxGeometry args={[0.032, 2.35, 0.025]} />
          <meshBasicMaterial
            color={idx === 0 ? PORT_CYAN : STBD_CORAL}
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* 8. Volumetric Earthshine light shafts angled from canopy across Command Rail & floor */}
      {[-2.8, 0.15, 2.75].map((x, idx) => (
        <mesh
          key={`shaft_${idx}`}
          position={[x + 0.35, 2.15, -1.35]}
          rotation={[0.92, -0.18, 0.0]}
          material={shaftMat}
        >
          <planeGeometry args={[idx === 1 ? 3.2 : 2.35, 7.6]} />
        </mesh>
      ))}

      {/* 9. Drifting pressurized cabin dust motes glowing softly inside Earthshine haze */}
      <points ref={dustRef} geometry={dustData.geo}>
        <pointsMaterial
          map={glowTex}
          color="#C8E6FA"
          size={0.055}
          sizeAttenuation
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* 10. Practical sconce volumetric glow halos anchoring every wall fixture */}
      {SCONCE_POSITIONS.map((s, idx) => (
        <sprite key={`sconce_halo_${idx}`} position={s.pos} scale={[1.35, 1.35, 1]}>
          <spriteMaterial
            map={glowTex}
            color={s.color}
            transparent
            opacity={s.color === '#FF4655' ? 0.34 : 0.24}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      ))}

      {/* 11. Crisp HDR status LED pinpoints */}
      {DIAGNOSTIC_LEDS.map((led, idx) => (
        <mesh
          key={`led_${idx}`}
          ref={(el) => {
            ledRefs.current[idx] = el;
          }}
          position={led.pos}
        >
          <sphereGeometry args={[0.026, 8, 8]} />
          <meshBasicMaterial color={led.color} transparent opacity={0.85} toneMapped={false} />
        </mesh>
      ))}

      {/* 12. Split-Tone Cyan/Coral Floor & Side Bounce Lights matching Portal/Split Fiction contrast */}
      <pointLight position={[-3.8, 1.15, -3.5]} color={PORT_CYAN} intensity={6.5} distance={8.5} decay={2} />
      <pointLight position={[3.8, 1.15, -3.5]} color={STBD_CORAL} intensity={5.8} distance={8.5} decay={2} />
      <pointLight position={[0, 0.28, -2.5]} color={PORT_CYAN} intensity={3.0} distance={6.5} decay={2} />

      {/* 13. Distant tiny orbital shuttle beacon drifting outside panoramic canopy */}
      <sprite ref={beaconRef} position={[-12, 3.2, 22]} scale={[0.55, 0.55, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#FF4655"
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}
