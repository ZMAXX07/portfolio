import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

interface RealisticEarthProps {
  position: [number, number, number];
  radius: number;
  sunDir: [number, number, number];
  rotationY?: number;
  rotateSpeed?: number;
  /** Set true when rendered inside @react-three/postprocessing EffectComposer (linear HDR output) */
  linearOutput?: boolean;
}

const EARTH_VERT = /* glsl */ `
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

/**
 * Film-grade Earth shader (Interstellar / Gravity / NASA Blue Marble inspired):
 * - Explicit sRGB -> linear decode with physically bounded albedo (zero white blowout!)
 * - Soft drifting cloud shadows cast onto oceans & continents beneath
 * - Realistic ocean specular sun-glint vs matte continents
 * - Golden-peach atmospheric twilight scattering strictly along the terminator
 * - Golden sodium-vapor city lights strictly masked to dark night hemisphere
 * - Rayleigh blue horizon scatter creeping across the sunlit limb
 */
const EARTH_FRAG = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uSpecMap;
  uniform sampler2D uCloudMap;
  uniform vec3 uSunDir;
  uniform float uCloudOffset;
  uniform float uLinearOutput;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;

  vec3 srgbToLinear(vec3 c) {
    return pow(max(c, 0.0), vec3(2.2));
  }

  vec3 linearToSrgb(vec3 c) {
    return pow(max(c, 0.0), vec3(1.0 / 2.2));
  }

  vec3 acesFilm(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vPosWorld);

    float NdotL = dot(N, L);
    float diff = smoothstep(-0.14, 0.78, NdotL);

    // Sample & decode textures cleanly into linear light
    vec3 dayRaw = srgbToLinear(texture2D(uDayMap, vUv).rgb);
    float ocean = texture2D(uSpecMap, vUv).r; // 1 = ocean, 0 = land

    // Slightly enrich ocean cobalt & keep polar ice crisp without clipping
    vec3 oceanBoost = mix(dayRaw, dayRaw * vec3(0.76, 1.04, 1.38), ocean * 0.65);
    vec3 albedo = clamp(oceanBoost * 0.92, 0.0, 0.68);

    // Drifting clouds (READ .r ONLY — earth_clouds.webp has opaque alpha=1.0!)
    vec2 cUv = vec2(fract(vUv.x + uCloudOffset), vUv.y);
    float cloud = smoothstep(0.08, 0.88, texture2D(uCloudMap, cUv).r);

    // Subtle dark cloud shadow offset away from sun direction
    vec2 sUv = vec2(fract(cUv.x - L.x * 0.0028), clamp(cUv.y - L.y * 0.0014, 0.001, 0.999));
    float cloudShadow = smoothstep(0.12, 0.85, texture2D(uCloudMap, sUv).r) * (1.0 - cloud * 0.7);
    float shadowFactor = 1.0 - cloudShadow * 0.42 * smoothstep(-0.05, 0.35, NdotL);

    // Soft ocean specular glint (sun reflection across water)
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 42.0) * ocean * max(NdotL, 0.0) * (1.0 - cloud * 0.85) * 0.52;

    // Combine shaded ground + very faint deep-space earthshine floor so night continents read barely
    vec3 groundLit = albedo * (diff * shadowFactor * 1.12 + 0.012) + vec3(0.86, 0.93, 1.0) * spec;

    // Warm sunset/sunrise scattering tint right along the planetary terminator
    float twilight = exp(-pow((NdotL - 0.01) / 0.135, 2.0));
    groundLit += vec3(0.68, 0.31, 0.12) * twilight * 0.18 * (0.4 + 0.6 * ocean);

    // Night-side city lights strictly masked to dark hemisphere + noise-floor stripped
    vec3 nightSample = texture2D(uNightMap, vUv).rgb;
    float nightLum = dot(nightSample, vec3(0.299, 0.587, 0.114));
    float cityMask = smoothstep(0.095, 0.52, nightLum);
    float nightSide = smoothstep(0.08, -0.24, NdotL);
    vec3 cities = vec3(1.0, 0.74, 0.36) * cityMask * nightSide * (1.0 - cloud * 0.72) * 1.38;

    // Sunlit drifting clouds (warm-tinted on terminator, crisp blue-white in full sun, capped <= 0.76)
    vec3 cloudColor = mix(vec3(0.92, 0.56, 0.36), vec3(0.84, 0.90, 0.98), smoothstep(-0.08, 0.32, NdotL));
    vec3 cloudLit = cloudColor * (diff * 0.82 + 0.01);
    float cloudAlpha = cloud * 0.78 * (0.14 + 0.86 * smoothstep(-0.22, 0.25, NdotL));

    vec3 color = mix(groundLit, cloudLit, cloudAlpha) + cities;

    // Inner Rayleigh blue horizon scattering strictly along sunlit curved edge
    float edge = clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0);
    float fresnel = pow(edge, 3.1);
    float sunVis = smoothstep(-0.26, 0.42, NdotL);
    color += vec3(0.16, 0.48, 0.98) * fresnel * sunVis * 0.72;
    color += vec3(0.58, 0.28, 0.14) * fresnel * twilight * 0.24;

    if (uLinearOutput < 0.5) {
      color = linearToSrgb(acesFilm(color));
    }
    gl_FragColor = vec4(color, 1.0);
  }
`;

const HALO_VERT = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vPosWorld = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

// BackSide outer atmospheric Rayleigh glow fading seamlessly from horizon into deep space
const HALO_FRAG = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uLinearOutput;
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vPosWorld);
    vec3 L = normalize(uSunDir);

    // BackSide normal points outward; -dot(N, V) is 0.0 at outer halo edge and ~0.34 right at Earth's limb
    float d = clamp(-dot(N, V), 0.0, 1.0);
    float limb = clamp(d / 0.36, 0.0, 1.0);
    float intensity = pow(limb, 2.8) * 0.92;
    float sun = smoothstep(-0.32, 0.52, dot(N, L));

    vec3 dayBlue = vec3(0.18, 0.56, 1.0);
    vec3 termWarm = vec3(0.62, 0.34, 0.18);
    float twi = exp(-pow((dot(N, L) + 0.04) / 0.18, 2.0));
    vec3 col = mix(dayBlue, termWarm, twi * 0.28) * intensity * (0.14 + 0.92 * sun);

    if (uLinearOutput < 0.5) {
      col = pow(max(col, 0.0), vec3(1.0 / 2.2));
    }
    gl_FragColor = vec4(col, clamp(intensity * (0.14 + 0.86 * sun), 0.0, 1.0));
  }
`;

export function RealisticEarth({
  position,
  radius,
  sunDir,
  rotationY = 3.6,
  rotateSpeed = 0.008,
  linearOutput = true,
}: RealisticEarthProps) {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudOffsetRef = useRef(0);

  const [dayTex, nightTex, specTex, cloudTex] = useTexture([
    '/textures/earth/earth_day.webp',
    '/textures/earth/earth_night.webp',
    '/textures/earth/earth_spec.webp',
    '/textures/earth/earth_clouds.webp',
  ]);

  useEffect(() => {
    [dayTex, nightTex, specTex, cloudTex].forEach((t) => {
      // Keep raw texel values so GLSL handles exact sRGB -> linear math cleanly
      t.colorSpace = THREE.NoColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      t.anisotropy = 8;
      t.needsUpdate = true;
    });
  }, [dayTex, nightTex, specTex, cloudTex]);

  const earthMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_VERT,
        fragmentShader: EARTH_FRAG,
        fog: false,
        uniforms: {
          uDayMap: { value: dayTex },
          uNightMap: { value: nightTex },
          uSpecMap: { value: specTex },
          uCloudMap: { value: cloudTex },
          uSunDir: { value: new THREE.Vector3(...sunDir).normalize() },
          uCloudOffset: { value: 0 },
          uLinearOutput: { value: linearOutput ? 1.0 : 0.0 },
        },
      }),
    [dayTex, nightTex, specTex, cloudTex]
  );

  const haloMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: HALO_VERT,
        fragmentShader: HALO_FRAG,
        fog: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uSunDir: { value: new THREE.Vector3(...sunDir).normalize() },
          uLinearOutput: { value: linearOutput ? 1.0 : 0.0 },
        },
      }),
    []
  );

  // Keep uniforms synced when props update
  useEffect(() => {
    earthMat.uniforms.uSunDir.value.set(...sunDir).normalize();
    earthMat.uniforms.uLinearOutput.value = linearOutput ? 1.0 : 0.0;
    haloMat.uniforms.uSunDir.value.set(...sunDir).normalize();
    haloMat.uniforms.uLinearOutput.value = linearOutput ? 1.0 : 0.0;
  }, [earthMat, haloMat, sunDir, linearOutput]);

  useEffect(() => {
    return () => {
      earthMat.dispose();
      haloMat.dispose();
    };
  }, [earthMat, haloMat]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (earthRef.current) {
      earthRef.current.rotation.y += dt * rotateSpeed;
    }
    // Clouds drift slightly faster than planetary rotation
    cloudOffsetRef.current = (cloudOffsetRef.current + dt * (rotateSpeed * 0.045)) % 1.0;
    earthMat.uniforms.uCloudOffset.value = cloudOffsetRef.current;
  });

  return (
    <group position={position}>
      <group rotation={[0.08, rotationY, -0.26]}>
        <mesh ref={earthRef} material={earthMat}>
          <sphereGeometry args={[radius, 80, 56]} />
        </mesh>
      </group>
      {/* Seamless BackSide Rayleigh atmospheric horizon halo */}
      <mesh material={haloMat}>
        <sphereGeometry args={[radius * 1.062, 64, 42]} />
      </mesh>
    </group>
  );
}
