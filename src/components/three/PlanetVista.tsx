import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PlanetVistaProps {
  planetDay: THREE.CanvasTexture;
  planetNight: THREE.CanvasTexture;
  active: boolean;
}

const PLANET_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vPosWorld = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PLANET_FRAGMENT = /* glsl */ `
  uniform sampler2D uDay;
  uniform sampler2D uNight;
  uniform vec3 uSunDir;
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vPosWorld);
    float ndl = dot(N, normalize(uSunDir));
    float dayMix = smoothstep(-0.14, 0.24, ndl);

    vec3 dayCol = texture2D(uDay, vUv).rgb * (0.28 + 0.92 * max(ndl, 0.0));
    vec3 nightBase = texture2D(uDay, vUv).rgb * 0.045;
    vec3 cityLights = texture2D(uNight, vUv).rgb * smoothstep(0.08, -0.22, ndl) * 1.15;

    // Subtle sunlit ice-blue atmospheric Fresnel scatter along the horizon edge
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);
    vec3 atmoColor = mix(vec3(0.24, 0.56, 0.78), vec3(0.76, 0.88, 0.98), dayMix);
    vec3 atmo = atmoColor * fresnel * (0.45 + 0.85 * max(ndl + 0.35, 0.0));

    vec3 color = mix(nightBase + cityLights, dayCol, dayMix) + atmo;
    gl_FragColor = vec4(color, 1.0);
  }
`;

const HALO_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vPosWorld = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const HALO_FRAGMENT = /* glsl */ `
  uniform vec3 uSunDir;
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;
  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vPosWorld);
    float rim = pow(max(0.66 - dot(-N, V), 0.0), 2.8);
    float sun = 0.25 + 0.9 * max(dot(-N, normalize(uSunDir)) + 0.2, 0.0);
    gl_FragColor = vec4(vec3(0.42, 0.72, 0.92) * rim * sun * 0.95, rim * sun * 0.75);
  }
`;

/**
 * Exterior orbital vista framed outside the Command Carrier's panoramic window:
 * sunlit/night-city-light planet with atmospheric Fresnel halo, crisp starfield,
 * and three slow-drifting escort cruisers with subtle navigation lights.
 */
export function PlanetVista({ planetDay, planetNight, active }: PlanetVistaProps) {
  const planetRef = useRef<THREE.Mesh>(null);
  const ship1Ref = useRef<THREE.Group>(null);
  const ship2Ref = useRef<THREE.Group>(null);

  const planetMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PLANET_VERTEX,
        fragmentShader: PLANET_FRAGMENT,
        uniforms: {
          uDay: { value: planetDay },
          uNight: { value: planetNight },
          uSunDir: { value: new THREE.Vector3(0.65, 0.52, -0.55).normalize() },
        },
      }),
    [planetDay, planetNight]
  );

  const haloMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: HALO_VERTEX,
        fragmentShader: HALO_FRAGMENT,
        uniforms: {
          uSunDir: { value: new THREE.Vector3(0.65, 0.52, -0.55).normalize() },
        },
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  // Subtle realistic starfield (calm varied brightness, zero cheesy glitter)
  const starsGeo = useMemo(() => {
    const count = 650;
    const positions = new Float32Array(count * 3);
    let seed = 919;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      const x = (rand() - 0.5) * 140;
      const y = -20 + rand() * 75;
      const z = -26 - rand() * 90;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      planetMat.dispose();
      haloMat.dispose();
      starsGeo.dispose();
    };
  }, [planetMat, haloMat, starsGeo]);

  useFrame((state, rawDelta) => {
    if (!active) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    if (planetRef.current) {
      planetRef.current.rotation.y += delta * 0.008;
    }
    if (ship1Ref.current) {
      ship1Ref.current.position.x = -13 + Math.sin(t * 0.045) * 2.4;
      ship1Ref.current.position.y = 4.6 + Math.sin(t * 0.12) * 0.18;
    }
    if (ship2Ref.current) {
      ship2Ref.current.position.x = 14 + Math.cos(t * 0.038) * 1.8;
      ship2Ref.current.position.y = 2.8 + Math.cos(t * 0.1) * 0.16;
    }
  });

  return (
    <group>
      {/* Distant crisp starfield */}
      <points geometry={starsGeo}>
        <pointsMaterial color="#DCE8F2" size={0.18} transparent opacity={0.85} sizeAttenuation />
      </points>

      {/* Sunlit orbital planet & atmospheric rim */}
      <group position={[4.5, -16.5, -52]}>
        <mesh ref={planetRef} material={planetMat} rotation={[0.18, 2.3, -0.14]}>
          <sphereGeometry args={[28, 64, 48]} />
        </mesh>
        <mesh material={haloMat} scale={1.06}>
          <sphereGeometry args={[28, 48, 36]} />
        </mesh>
      </group>

      {/* Distant star glint peeking over the sunlit planet limb */}
      <mesh position={[18, 11.2, -50]}>
        <sphereGeometry args={[0.42, 16, 16]} />
        <meshBasicMaterial color="#FFF6E5" />
      </mesh>
      <mesh position={[18, 11.2, -50]}>
        <sphereGeometry args={[1.6, 16, 16]} />
        <meshBasicMaterial color="#D6ECFF" transparent opacity={0.22} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Escort Cruiser 1 (Port Horizon) */}
      <group ref={ship1Ref} position={[-13, 4.6, -28]} rotation={[0.04, 0.28, 0.02]}>
        <mesh>
          <boxGeometry args={[3.4, 0.36, 0.72]} />
          <meshStandardMaterial color="#18212C" metalness={0.8} roughness={0.38} />
        </mesh>
        <mesh position={[-0.6, 0.28, 0]}>
          <boxGeometry args={[1.2, 0.24, 0.36]} />
          <meshStandardMaterial color="#212C3A" metalness={0.8} roughness={0.35} />
        </mesh>
        <mesh position={[-1.72, 0, 0.16]}>
          <boxGeometry args={[0.08, 0.16, 0.18]} />
          <meshBasicMaterial color="#F08C2E" />
        </mesh>
        <mesh position={[-1.72, 0, -0.16]}>
          <boxGeometry args={[0.08, 0.16, 0.18]} />
          <meshBasicMaterial color="#F08C2E" />
        </mesh>
        <mesh position={[1.7, 0.05, 0]}>
          <boxGeometry args={[0.08, 0.06, 0.12]} />
          <meshBasicMaterial color="#6AB8E0" />
        </mesh>
      </group>

      {/* Escort Cruiser 2 (Starboard Horizon) */}
      <group ref={ship2Ref} position={[14, 2.8, -32]} rotation={[-0.02, -0.45, 0]}>
        <mesh>
          <boxGeometry args={[2.4, 0.26, 0.56]} />
          <meshStandardMaterial color="#17202A" metalness={0.8} roughness={0.4} />
        </mesh>
        <mesh position={[1.22, 0, 0]}>
          <boxGeometry args={[0.08, 0.12, 0.2]} />
          <meshBasicMaterial color="#6AB8E0" />
        </mesh>
        <mesh position={[-1.22, 0, 0]}>
          <boxGeometry args={[0.08, 0.1, 0.16]} />
          <meshBasicMaterial color="#F08C2E" />
        </mesh>
      </group>
    </group>
  );
}
