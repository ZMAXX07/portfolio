import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const HELMET_URL = '/models/scifi-helmet/SciFiHelmet.gltf';

class ModelErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function HelmetMesh({ active }: { active: boolean }) {
  const { scene } = useGLTF(HELMET_URL);
  const groupRef = useRef<THREE.Group>(null);

  // Clone scene cleanly so multiple mounts or StrictMode double-invokes stay isolated
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  useEffect(() => {
    return () => {
      cloned.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
        }
      });
    };
  }, [cloned]);

  useFrame((state) => {
    if (!active || !groupRef.current) return;
    // Very slow dignified museum turntable showcase (no frantic spinning!)
    groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.25) * 0.45 - 0.55;
  });

  return (
    <group ref={groupRef} scale={0.34} position={[0, 1.38, 0]}>
      <primitive object={cloned} />
    </group>
  );
}

interface PilotHelmetDisplayProps {
  position: [number, number, number];
  rotationY?: number;
  active: boolean;
}

/**
 * Commander's CC0 SciFiHelmet (Khronos glTF-Sample-Assets) housed inside
 * a custom brushed-steel armored display pedestal with amber rim light & glass hood.
 */
export function PilotHelmetDisplay({
  position,
  rotationY = 0,
  active,
}: PilotHelmetDisplayProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Weighted octagonal base plinth */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.58, 0.66, 0.16, 8]} />
        <meshStandardMaterial color="#141C26" metalness={0.86} roughness={0.32} />
      </mesh>
      {/* Amber collar light ring */}
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.54, 0.54, 0.025, 24]} />
        <meshBasicMaterial color={[2.2, 1.15, 0.28]} toneMapped={false} />
      </mesh>
      {/* Tapered museum pedestal column */}
      <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.48, 0.8, 8]} />
        <meshStandardMaterial color="#101822" metalness={0.88} roughness={0.28} />
      </mesh>
      {/* Illuminated top deck plate */}
      <mesh position={[0, 0.99, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.03, 24]} />
        <meshBasicMaterial color={[0.6, 1.35, 1.85]} toneMapped={false} />
      </mesh>

      {/* Subtle glass display enclosure */}
      <mesh position={[0, 1.44, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.88, 24, 1, true]} />
        <meshPhysicalMaterial
          color="#9FD2F0"
          transparent
          opacity={0.09}
          roughness={0.08}
          metalness={0.1}
          reflectivity={0.9}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Top armored halo cap */}
      <mesh position={[0, 1.9, 0]}>
        <torusGeometry args={[0.42, 0.025, 8, 32]} />
        <meshStandardMaterial color="#2A3A4D" metalness={0.9} roughness={0.28} />
      </mesh>

      {/* Dedicated pedestal micro-spotlight */}
      <pointLight position={[0, 1.85, 0.2]} intensity={3.8} distance={3.5} decay={2} color="#E6F2FC" />

      {/* Real CC0 glTF SciFiHelmet */}
      <ModelErrorBoundary>
        <Suspense fallback={null}>
          <HelmetMesh active={active} />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
}

useGLTF.preload(HELMET_URL);
