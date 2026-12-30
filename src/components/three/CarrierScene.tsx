import { useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { CommandBridge } from './CommandBridge';
import { CarrierCamera } from './CarrierCamera';
import { CarrierFallback } from './CarrierFallback';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import type { CarrierLocationId } from '../../data/carrier';

interface CarrierSceneProps {
  mode: 'title' | 'explore';
  focusLocation: CarrierLocationId | null;
  compact?: boolean;
  active: boolean;
  reducedMotion?: boolean;
}

/**
 * Lazy-loaded isolated Three.js Canvas for PLAYER 01 — THE COMMAND CARRIER.
 * Procedural PBR textures, custom GLSL atmospheric planet, escort cruisers,
 * and curved holographic console banks (zero external HDRI/model downloads).
 */
export default function CarrierScene({
  mode,
  focusLocation,
  compact = false,
  active,
  reducedMotion = false,
}: CarrierSceneProps) {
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
    return <CarrierFallback animated={!reducedMotion} exploring={mode === 'explore'} />;
  }

  const running = active && tabVisible;

  return (
    <CanvasErrorBoundary fallback={<CarrierFallback animated={!reducedMotion} exploring={mode === 'explore'} />}>
      <div
        className={`h-full w-full ${
          mode === 'explore' ? 'cursor-grab active:cursor-grabbing touch-none' : ''
        }`}
        aria-label={mode === 'explore' ? 'Interactive 3D Command Carrier Bridge' : undefined}
        aria-hidden={mode !== 'explore'}
      >
        <Canvas
          dpr={compact ? 1 : [1, 1.5]}
          camera={{ position: [-0.9, 2.55, 6.8], fov: compact ? 58 : 48, near: 0.1, far: 180 }}
          frameloop={running ? 'always' : 'demand'}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            toneMappingExposure: 1.08,
          }}
          onCreated={handleCreated}
        >
          <color attach="background" args={['#070A0F']} />

          {/* Controlled sci-fi bridge lighting: cool canopy fill + warm amber accents + ice-blue holo pools */}
          <ambientLight intensity={0.28} color="#B8CBE0" />
          <directionalLight position={[10, 8, -14]} intensity={2.2} color="#E6F1FC" />
          <directionalLight position={[-6, 5, 4]} intensity={0.65} color="#7DA0B8" />
          <pointLight position={[4.5, 2.6, -4.1]} intensity={14} distance={14} decay={2} color="#6AB8E0" />
          <pointLight position={[-4.5, 2.0, -4.1]} intensity={11} distance={13} decay={2} color="#6AB8E0" />
          <pointLight position={[0, 1.2, -1.6]} intensity={9} distance={11} decay={2} color="#F08C2E" />
          <pointLight position={[-6.4, 3.8, -1.2]} intensity={7} distance={10} decay={2} color="#F08C2E" />
          <pointLight position={[6.4, 3.8, -1.2]} intensity={7} distance={10} decay={2} color="#F08C2E" />

          {/* Metallic hull reflection cubemap baked once */}
          <Environment resolution={128} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#DCEBF8"
              position={[0, 5, -10]}
              scale={[14, 5, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              color="#6AB8E0"
              position={[6, 2, -3]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={[8, 3, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.1}
              color="#F08C2E"
              position={[-6, 1.5, 2]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[6, 2, 1]}
            />
          </Environment>

          <CommandBridge compact={compact} active={running} />
          <CarrierCamera
            mode={mode}
            focusLocation={focusLocation}
            active={running}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
