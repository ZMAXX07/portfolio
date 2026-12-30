import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PlanetVistaProps {
  planetDay: THREE.CanvasTexture;
  planetNight: THREE.CanvasTexture;
  planetClouds: THREE.CanvasTexture;
  active: boolean;
}

const SKY_VERTEX = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    // Subtle aerospace deep-space dust band (cool steel-blue, zero purple!)
    float band = exp(-pow((d.y + d.x * 0.28 + 0.06) * 4.5, 2.0));
    float band2 = exp(-pow((d.y - d.x * 0.12 - 0.18) * 7.0, 2.0));
    vec3 base = vec3(0.02, 0.032, 0.048);
    vec3 dust = vec3(0.065, 0.11, 0.16) * band * 0.85;
    vec3 haze = vec3(0.09, 0.14, 0.19) * band2 * 0.35;
    gl_FragColor = vec4(base + dust + haze, 1.0);
  }
`;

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
    vec3 L = normalize(uSunDir);
    float ndl = dot(N, L);
    float dayMix = smoothstep(-0.16, 0.24, ndl);

    vec3 albedo = texture2D(uDay, vUv).rgb;
    vec3 dayCol = albedo * (0.2 + 1.05 * max(ndl, 0.0));

    // Specular glint on sunlit orbital oceans
    vec3 H = normalize(L + V);
    float oceanMask = smoothstep(0.32, 0.18, albedo.r);
    float spec = pow(max(dot(N, H), 0.0), 42.0) * oceanMask * max(ndl, 0.0) * 0.55;

    // Glowing amber city lights across night-side terminator
    vec3 nightBase = albedo * 0.04;
    vec3 city = texture2D(uNight, vUv).rgb * smoothstep(0.06, -0.22, ndl) * 1.45;

    // Atmospheric Rayleigh/Fresnel horizon scatter
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
    vec3 atmoCol = mix(vec3(0.24, 0.58, 0.82), vec3(0.78, 0.90, 1.0), dayMix);
    vec3 atmo = atmoCol * fresnel * (0.4 + 0.95 * max(ndl + 0.3, 0.0));

    // Warm golden scattering edge right along terminator line
    float termBand = exp(-pow(ndl * 6.0, 2.0));
    vec3 termWarm = vec3(0.85, 0.48, 0.18) * termBand * fresnel * 0.65;

    vec3 col = mix(nightBase + city, dayCol + vec3(spec), dayMix) + atmo + termWarm;
    gl_FragColor = vec4(col, 1.0);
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
    float rim = pow(max(0.68 - dot(-N, V), 0.0), 2.9);
    float sun = 0.25 + 0.95 * max(dot(-N, normalize(uSunDir)) + 0.22, 0.0);
    gl_FragColor = vec4(vec3(0.45, 0.78, 0.98) * rim * sun * 1.15, rim * sun * 0.82);
  }
`;

/** Builds a detailed beveled spacecraft cruiser hull profile via ExtrudeGeometry */
function makeCruiserHullGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-2.4, -0.22);
  shape.lineTo(1.6, -0.26);
  shape.lineTo(2.9, -0.06);
  shape.lineTo(2.9, 0.08);
  shape.lineTo(1.3, 0.24);
  shape.lineTo(-2.0, 0.3);
  shape.lineTo(-2.4, 0.18);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.78,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export function PlanetVista({ planetDay, planetNight, planetClouds, active }: PlanetVistaProps) {
  const planetRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const cruiser1Ref = useRef<THREE.Group>(null);
  const cruiser2Ref = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);

  const cruiserHullGeo = useMemo(() => makeCruiserHullGeometry(), []);

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERTEX,
        fragmentShader: SKY_FRAGMENT,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    []
  );

  const planetMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PLANET_VERTEX,
        fragmentShader: PLANET_FRAGMENT,
        uniforms: {
          uDay: { value: planetDay },
          uNight: { value: planetNight },
          uSunDir: { value: new THREE.Vector3(0.68, 0.48, -0.55).normalize() },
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
          uSunDir: { value: new THREE.Vector3(0.68, 0.48, -0.55).normalize() },
        },
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  const starsGeo = useMemo(() => {
    const count = 900;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    let seed = 919;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 160;
      positions[i * 3 + 1] = -24 + rand() * 88;
      positions[i * 3 + 2] = -28 - rand() * 98;
      const warm = rand() > 0.78;
      colors[i * 3] = warm ? 1.0 : 0.8 + rand() * 0.2;
      colors[i * 3 + 1] = warm ? 0.88 : 0.88 + rand() * 0.12;
      colors[i * 3 + 2] = warm ? 0.72 : 1.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      skyMat.dispose();
      planetMat.dispose();
      haloMat.dispose();
      starsGeo.dispose();
      cruiserHullGeo.dispose();
    };
  }, [skyMat, planetMat, haloMat, starsGeo, cruiserHullGeo]);

  useFrame((state, rawDelta) => {
    if (!active) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    if (planetRef.current) planetRef.current.rotation.y += delta * 0.007;
    if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.013;
    if (ringRef.current) ringRef.current.rotation.z = t * 0.008;

    if (cruiser1Ref.current) {
      cruiser1Ref.current.position.x = -12.5 + Math.sin(t * 0.04) * 2.2;
      cruiser1Ref.current.position.y = 4.6 + Math.sin(t * 0.11) * 0.15;
    }
    if (cruiser2Ref.current) {
      cruiser2Ref.current.position.x = 13.5 + Math.cos(t * 0.036) * 1.8;
      cruiser2Ref.current.position.y = 2.6 + Math.cos(t * 0.09) * 0.14;
    }
  });

  return (
    <group>
      {/* Subtle deep-space dust sky dome */}
      <mesh material={skyMat}>
        <sphereGeometry args={[125, 32, 24]} />
      </mesh>

      {/* Multi-temperature crisp starfield */}
      <points geometry={starsGeo}>
        <pointsMaterial vertexColors size={0.18} transparent opacity={0.9} sizeAttenuation />
      </points>

      {/* Hero Orbital Planet + Independent Cloud Deck + Fresnel Atmosphere */}
      <group position={[4.8, -16.8, -54]}>
        <mesh ref={planetRef} material={planetMat} rotation={[0.2, 2.2, -0.15]}>
          <sphereGeometry args={[29, 72, 54]} />
        </mesh>
        <mesh ref={cloudsRef} rotation={[0.2, 2.2, -0.15]}>
          <sphereGeometry args={[29.22, 64, 48]} />
          <meshStandardMaterial
            map={planetClouds}
            alphaMap={planetClouds}
            transparent
            opacity={0.48}
            depthWrite={false}
            roughness={0.95}
          />
        </mesh>
        <mesh material={haloMat} scale={1.065}>
          <sphereGeometry args={[29, 48, 36]} />
        </mesh>

        {/* Distant orbital station ring silhouetted gracefully past the horizon */}
        <group ref={ringRef} rotation={[1.25, 0.35, 0]}>
          <mesh>
            <torusGeometry args={[37.5, 0.22, 8, 96]} />
            <meshStandardMaterial color="#1B2634" metalness={0.85} roughness={0.35} />
          </mesh>
        </group>
      </group>

      {/* Bright star glint over the sunlit planet limb (triggers selective HDR bloom!) */}
      <mesh position={[19.5, 11.4, -52]}>
        <sphereGeometry args={[0.45, 16, 16]} />
        <meshBasicMaterial color={[2.8, 2.5, 2.0]} toneMapped={false} />
      </mesh>
      <mesh position={[19.5, 11.4, -52]} scale={[7.5, 0.14, 0.14]}>
        <sphereGeometry args={[1, 16, 8]} />
        <meshBasicMaterial
          color={[1.4, 1.85, 2.3]}
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>

      {/* Detailed Escort Cruiser 1 (Port Horizon) */}
      <group ref={cruiser1Ref} position={[-12.5, 4.6, -29]} rotation={[0.04, 0.26, 0.02]}>
        <mesh geometry={cruiserHullGeo}>
          <meshStandardMaterial color="#1B2532" metalness={0.86} roughness={0.34} />
        </mesh>
        {/* Stepped bridge superstructure tower */}
        <mesh position={[-0.7, 0.44, 0]}>
          <boxGeometry args={[1.2, 0.34, 0.42]} />
          <meshStandardMaterial color="#253242" metalness={0.86} roughness={0.3} />
        </mesh>
        <mesh position={[-0.55, 0.68, 0]}>
          <boxGeometry args={[0.56, 0.18, 0.28]} />
          <meshStandardMaterial color="#2C3B4E" metalness={0.85} roughness={0.28} />
        </mesh>
        {/* Sensor mast */}
        <mesh position={[-0.68, 1.0, 0]}>
          <cylinderGeometry args={[0.02, 0.035, 0.56, 6]} />
          <meshStandardMaterial color="#3A4C62" metalness={0.9} roughness={0.28} />
        </mesh>
        {/* Lateral engine nacelles */}
        {[-0.55, 0.55].map((z) => (
          <group key={z} position={[-1.4, 0.0, z]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.16, 0.2, 1.65, 10]} />
              <meshStandardMaterial color="#1E2936" metalness={0.88} roughness={0.32} />
            </mesh>
            {/* Glowing ion engine plume (HDR bloom!) */}
            <mesh position={[-0.95, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.13, 0.62, 10]} />
              <meshBasicMaterial
                color={[0.6, 1.65, 2.4]}
                transparent
                opacity={0.85}
                blending={THREE.AdditiveBlending}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
        {/* Amber forward marker */}
        <mesh position={[2.45, 0.06, 0]}>
          <boxGeometry args={[0.12, 0.06, 0.22]} />
          <meshBasicMaterial color={[2.2, 1.15, 0.25]} toneMapped={false} />
        </mesh>
      </group>

      {/* Detailed Escort Cruiser 2 (Starboard Horizon) */}
      <group ref={cruiser2Ref} position={[13.5, 2.6, -34]} scale={0.76} rotation={[-0.02, -0.42, 0]}>
        <mesh geometry={cruiserHullGeo}>
          <meshStandardMaterial color="#18222F" metalness={0.86} roughness={0.36} />
        </mesh>
        <mesh position={[-0.65, 0.42, 0]}>
          <boxGeometry args={[1.0, 0.28, 0.36]} />
          <meshStandardMaterial color="#233041" metalness={0.85} roughness={0.32} />
        </mesh>
        {[-0.48, 0.48].map((z) => (
          <mesh key={z} position={[-2.35, 0, z]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.12, 0.52, 8]} />
            <meshBasicMaterial
              color={[0.55, 1.5, 2.2]}
              transparent
              opacity={0.8}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
        ))}
        <mesh position={[2.4, 0.05, 0]}>
          <boxGeometry args={[0.1, 0.06, 0.18]} />
          <meshBasicMaterial color={[2.1, 1.1, 0.25]} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
