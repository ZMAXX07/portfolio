import { useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { KineticAperture } from './KineticAperture';
import { ApertureFallback } from './ApertureFallback';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

interface HeroSceneProps {
  compact?: boolean;
  active: boolean;
}

/**
 * Lazy-loaded isolated Three.js Canvas for the Hero section.
 * Uses procedural <Lightformer> studio lighting (frames={1}) — zero .hdr download.
 * Gracefully falls back to ApertureFallback on WebGL context loss.
 */
export default function HeroScene({ compact = false, active }: HeroSceneProps) {
  const [contextLost, setContextLost] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const handleCreated = useCallback(({ gl }: { gl: { domElement: HTMLCanvasElement } }) => {
    const canvas = gl.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => setContextLost(false);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);
  }, []);

  if (contextLost) {
    return <ApertureFallback animated />;
  }

  const running = active && tabVisible;

  return (
    <CanvasErrorBoundary>
      <div className="h-full w-full" aria-hidden="true">
        <Canvas
          dpr={compact ? 1 : [1, 1.5]}
          camera={{ position: [0, 0, 6.2], fov: 36 }}
          frameloop={running ? 'always' : 'demand'}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMappingExposure: 1.08,
          }}
          onCreated={handleCreated}
        >
          {/* Minimal studio key + rim light */}
          <ambientLight intensity={0.28} />
          <directionalLight position={[5, 6, 4]} intensity={2.2} color="#F1EFEA" />
          <directionalLight position={[-6, -3, -2]} intensity={0.85} color="#8FA395" />
          <pointLight position={[3, 0.5, 2.5]} intensity={1.4} distance={8} color="#FF5A1F" />

          {/* Procedural studio cubemap baked once (zero external HDRI fetch) */}
          <Environment resolution={128} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.6}
              color="#F1EFEA"
              position={[4, 5, 4]}
              scale={[8, 3, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.1}
              color="#8FA395"
              position={[-6, 1, 2]}
              scale={[6, 6, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={0.9}
              color="#FF5A1F"
              position={[2, -4, 3]}
              scale={4}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={0.7}
              color="#C8C4BC"
              position={[0, -5, -3]}
              scale={[10, 4, 1]}
              target={[0, 0, 0]}
            />
          </Environment>

          <KineticAperture compact={compact} active={running} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
