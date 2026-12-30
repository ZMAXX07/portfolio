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

// Soft volumetric light shaft shader pouring diagonally from the canopy viewport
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
    // vUv.y = 1 at canopy window -> 0 toward cabin interior floor
    float beam = pow(clamp(vUv.y, 0.0, 1.0), 1.55) * smoothstep(1.0, 0.86, vUv.y);
    // Soft feathered horizontal & silhouette falloff so zero plane edges ever show
    float sideFade = sin(vUv.x * 3.14159265);
    sideFade = pow(max(sideFade, 0.0), 1.8);
    float edgeSoft = pow(abs(dot(normalize(vNormalView), normalize(vViewPos))), 0.65);

    // Gentle orbital atmospheric shimmer drifting across the sunbeam
    float shimmer = 0.88 + 0.12 * sin(vUv.x * 9.0 + uTime * 0.42) * cos(vUv.y * 5.0 - uTime * 0.25);
    float alpha = beam * sideFade * edgeSoft * shimmer * uAlpha;
    gl_FragColor = vec4(uColor * (0.9 + 0.3 * beam), clamp(alpha, 0.0, 1.0));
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

/**
 * Film-grade interior Command Bridge VFX:
 * - Volumetric Earthshine light shafts pouring diagonally through the armored canopy mullions
 * - Drifting pressurized cabin dust motes illuminated inside the sunbeams
 * - Practical sconce volumetric glow halos & subtle breathing airlock/console LEDs
 * - Dedicated blue Earthshine canopy fill + warm crimson rear airlock spill (classic cinema contrast)
 * - Slow distant orbital debris/beacon drift visible right outside the panoramic glass
 */
export function BridgeVFX({ reducedMotion = false, compact = false }: BridgeVFXProps) {
  const dustRef = useRef<THREE.Points>(null);
  const ledRefs = useRef<Array<THREE.Mesh | null>>([]);
  const beaconRef = useRef<THREE.Sprite>(null);
  const earthLightRef = useRef<THREE.PointLight>(null);

  const glowTex = useMemo(() => createSoftGlowSprite(), []);

  const shaftMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHAFT_VERT,
        fragmentShader: SHAFT_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uAlpha: { value: compact ? 0.045 : 0.072 },
          uColor: { value: new THREE.Color('#7EC6F2') },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [compact]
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

  useEffect(() => {
    return () => {
      glowTex.dispose();
      shaftMat.dispose();
      dustData.geo.dispose();
    };
  }, [glowTex, shaftMat, dustData.geo]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = reducedMotion ? 1.5 : state.clock.getElapsedTime();

    shaftMat.uniforms.uTime.value = t;

    // Gentle living Earthshine ripple through the panoramic canopy
    if (earthLightRef.current && !reducedMotion) {
      earthLightRef.current.intensity = 18.0 + Math.sin(t * 0.45) * 1.6;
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
      const bm = beaconRef.current.material as THREE.SpriteMaterial;
      bm.opacity = (t % 1.9) < 0.14 ? 0.85 : 0.2;
    }
  });

  return (
    <group name="LOC02_BridgeVFX">
      {/* 1. Cool sapphire Earthshine pouring inward through the panoramic armored canopy */}
      <pointLight
        ref={earthLightRef}
        position={[-1.4, 2.8, 5.2]}
        color="#6CC4FF"
        intensity={18.0}
        distance={18}
        decay={2}
      />

      {/* 2. Volumetric Earthshine light shafts angled from upper-left canopy across Command Rail & floor */}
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

      {/* 3. Drifting pressurized cabin dust motes glowing softly inside Earthshine haze */}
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

      {/* 4. Practical sconce volumetric glow halos anchoring every wall fixture */}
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

      {/* 5. Crisp HDR status LED pinpoints on rear airlock jambs, breaker boxes & wing desks */}
      {DIAGNOSTIC_LEDS.map((led, idx) => (
        <mesh
          key={`led_${idx}`}
          ref={(el) => {
            ledRefs.current[idx] = el;
          }}
          position={led.pos}
        >
          <sphereGeometry args={[0.026, 8, 8]} />
          <meshBasicMaterial
            color={led.color}
            transparent
            opacity={0.85}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* 6. Subtle floor walkway grazing bounce reflection strip */}
      <pointLight position={[0, 0.28, -2.5]} color="#FF4655" intensity={3.2} distance={6.5} decay={2} />

      {/* 7. Distant tiny orbital shuttle beacon drifting outside the armored canopy */}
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
