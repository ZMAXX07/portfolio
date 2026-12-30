import { Suspense, useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { CommandBridge } from './CommandBridge';
import { CarrierCamera } from './CarrierCamera';
import { CarrierFallback } from './CarrierFallback';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import type { CarrierLocationId } from '../../data/carrier';
import type { HoverTarget } from '../../lib/sceneState';

interface CarrierSceneProps {
  mode: 'title' | 'explore';
  focusLocation: CarrierLocationId | null;
  compact?: boolean;
  active: boolean;
  reducedMotion?: boolean;
  onSelectTarget?: (href: string) => void;
  onHoverTarget?: (target: HoverTarget | null) => void;
}

/**
 * Lazy-loaded isolated Three.js pipeline for PLAYER 01 — THE COMMAND CARRIER.
 * Real shadows (PCFSoftShadowMap), real-time steel floor reflections,
 * HDR selective Bloom + Vignette + ACES Filmic tone mapping.
 */
export default function CarrierScene({
  mode,
  focusLocation,
  compact = false,
  active,
  reducedMotion = false,
  onSelectTarget,
  onHoverTarget,
}: CarrierSceneProps) {
  const [contextLost, setContextLost] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [isHovering, setIsHovering] = useState(false);

  const handleHover = useCallback(
    (target: HoverTarget | null) => {
      setIsHovering(Boolean(target));
      onHoverTarget?.(target);
    },
    [onHoverTarget]
  );

  useEffect(() => {
    if (mode !== 'explore') {
      setIsHovering(false);
    }
  }, [mode]);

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
          mode === 'explore'
            ? isHovering
              ? 'cursor-pointer touch-none'
              : 'cursor-grab active:cursor-grabbing touch-none'
            : ''
        }`}
        aria-label={mode === 'explore' ? 'Interactive 3D Command Carrier Bridge' : undefined}
        aria-hidden={mode !== 'explore'}
      >
        <Canvas
          shadows={compact ? false : 'percentage'}
          dpr={compact ? 1 : [1, 1.5]}
          camera={{ position: [-0.9, 2.55, 6.8], fov: compact ? 58 : 48, near: 0.1, far: 190 }}
          frameloop={running ? 'always' : 'demand'}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
          onCreated={handleCreated}
        >
          <color attach="background" args={['#070A0F']} />

          {/* Cinematic key/rim lighting with real soft shadow casting */}
          <ambientLight intensity={0.22} color="#B8CBE0" />
          <directionalLight
            position={[9, 9, -12]}
            intensity={2.4}
            color="#E8F2FC"
            castShadow={!compact}
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-11}
            shadow-camera-right={11}
            shadow-camera-top={11}
            shadow-camera-bottom={-11}
            shadow-bias={-0.0005}
          />
          <directionalLight position={[-6, 5, 4]} intensity={0.7} color="#7CA0B8" />
          <pointLight position={[4.5, 2.6, -4.1]} intensity={16} distance={15} decay={2} color="#6AB8E0" />
          <pointLight position={[-4.5, 2.1, -4.1]} intensity={12} distance={14} decay={2} color="#6AB8E0" />
          <pointLight position={[0, 1.4, -1.6]} intensity={10} distance={12} decay={2} color="#F08C2E" />
          <pointLight position={[-6.4, 3.8, -1.2]} intensity={8} distance={11} decay={2} color="#F08C2E" />
          <pointLight position={[6.4, 3.8, -1.2]} intensity={8} distance={11} decay={2} color="#F08C2E" />

          {/* Real photographed Poly Haven CC0 studio HDRI for authentic metallic reflections */}
          <Suspense
            fallback={
              <Environment resolution={128} frames={1}>
                <Lightformer
                  form="rect"
                  intensity={2.6}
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
              </Environment>
            }
          >
            <Environment files="/hdri/studio_small_09_1k.hdr" environmentIntensity={0.58} />
          </Suspense>

          {/* Baked once contact shadows grounding dais, tables, chairs & helmet pedestal */}
          {!compact && (
            <ContactShadows
              position={[0, 0.015, -2.0]}
              opacity={0.45}
              scale={18}
              blur={2.4}
              far={4.2}
              resolution={256}
              frames={1}
              color="#02050A"
            />
          )}

          <Suspense fallback={null}>
            <CommandBridge
              compact={compact}
              active={running}
              interactive={mode === 'explore'}
              onNavigate={onSelectTarget}
              onHover={handleHover}
            />
          </Suspense>
          <CarrierCamera
            mode={mode}
            focusLocation={focusLocation}
            active={running}
            reducedMotion={reducedMotion}
          />

          {/* Selective HDR Bloom + Cinematic Vignette + ACES Filmic (desktop only for mobile FPS) */}
          {!compact && (
            <EffectComposer multisampling={2}>
              <Bloom mipmapBlur luminanceThreshold={1.08} intensity={0.44} />
              <Vignette eskil={false} offset={0.28} darkness={0.56} />
              <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            </EffectComposer>
          )}
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
