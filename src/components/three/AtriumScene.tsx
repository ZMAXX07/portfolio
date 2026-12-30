import { useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { CoreAtrium } from './CoreAtrium';
import { PlayerController } from './PlayerController';
import { AtriumFallback } from './AtriumFallback';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

interface AtriumSceneProps {
  mode: 'title' | 'explore';
  compact?: boolean;
  active: boolean;
  reducedMotion?: boolean;
}

/**
 * Lazy-loaded isolated Three.js Canvas for SECTOR 01 — The Core Atrium.
 * Uses procedural PBR textures, atmospheric fog, and <Lightformer> studio IBL
 * baked once on mount (zero external HDR/model downloads).
 */
export default function AtriumScene({
  mode,
  compact = false,
  active,
  reducedMotion = false,
}: AtriumSceneProps) {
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
    return <AtriumFallback animated={!reducedMotion} exploring={mode === 'explore'} />;
  }

  const running = active && tabVisible;

  return (
    <CanvasErrorBoundary fallback={<AtriumFallback animated={!reducedMotion} exploring={mode === 'explore'} />}>
      <div
        className={`h-full w-full ${
          mode === 'explore' ? 'cursor-grab active:cursor-grabbing touch-none' : ''
        }`}
        aria-label={mode === 'explore' ? 'Interactive 3D Core Atrium — drag to look around' : undefined}
        aria-hidden={mode !== 'explore'}
      >
        <Canvas
          dpr={compact ? 1 : [1, 1.5]}
          camera={{ position: [-2.6, 2.75, 7.6], fov: compact ? 54 : 46, near: 0.1, far: 45 }}
          frameloop={running ? 'always' : 'demand'}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            toneMappingExposure: 1.06,
          }}
          onCreated={handleCreated}
        >
          <color attach="background" args={['#08090B']} />
          <fog attach="fog" args={['#08090B', 7.5, 25]} />

          {/* Controlled cinematic architectural lighting */}
          <ambientLight intensity={0.22} color="#C8C4BC" />
          <directionalLight position={[4, 8, 5]} intensity={1.95} color="#F1EFEA" />
          <directionalLight position={[-6, 4, -5]} intensity={0.75} color="#8FA395" />
          <pointLight position={[0, 3.0, -1.8]} intensity={14} distance={14} decay={2} color="#FF5A1F" />
          <pointLight position={[0, 3.4, -9.2]} intensity={12} distance={16} decay={2} color="#F1EFEA" />
          <pointLight position={[0, 6.2, 3.8]} intensity={9} distance={16} decay={2} color="#B8C4BC" />

          {/* Procedural metallic reflection rig baked once (zero HDRI fetch) */}
          <Environment resolution={128} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#F1EFEA"
              position={[0, 6, -1]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[10, 2.5, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.1}
              color="#8FA395"
              position={[-8, 2, 0]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[8, 4, 1]}
            />
            <Lightformer
              form="ring"
              intensity={1.0}
              color="#FF5A1F"
              position={[0, 1.5, -2]}
              scale={4.5}
              target={[0, 2.5, 0]}
            />
            <Lightformer
              form="rect"
              intensity={0.7}
              color="#C8C4BC"
              position={[8, 2, 3]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={[8, 4, 1]}
            />
          </Environment>

          <CoreAtrium compact={compact} active={running} />
          <PlayerController mode={mode} active={running} reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
