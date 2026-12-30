import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { BlenderCarrierFallback } from './BlenderCarrierFallback';
import { RealisticEarth } from './RealisticEarth';
import { CarrierVFX } from './CarrierVFX';
import { BridgeVFX } from './BridgeVFX';
import type { CarrierLocationId } from '../../data/carrier';
import { scrollState, type HoverTarget } from '../../lib/sceneState';

interface BlenderCarrierSceneProps {
  mode: 'title' | 'explore';
  focusLocation: CarrierLocationId | null;
  compact?: boolean;
  active: boolean;
  reducedMotion?: boolean;
  onSelectTarget?: (href: string) => void;
  onHoverTarget?: (target: HoverTarget | null) => void;
}

/** Live animated tactical telemetry canvas drawn onto real bridge console monitors */
function drawBridgeTelemetryFrame(ctx: CanvasRenderingContext2D, time: number) {
  ctx.fillStyle = '#0B151E';
  ctx.fillRect(0, 0, 1024, 256);

  // Subtle division grid & crisp scanlines
  ctx.strokeStyle = 'rgba(126, 200, 217, 0.11)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Left radar ring + live rotating sweep wedge
  ctx.strokeStyle = 'rgba(126, 200, 217, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(140, 128, 86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(126, 200, 217, 0.28)';
  ctx.beginPath();
  ctx.arc(140, 128, 48, 0, Math.PI * 2);
  ctx.stroke();

  const sweepAngle = time * 1.15;
  ctx.strokeStyle = 'rgba(126, 200, 217, 0.92)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(140, 128);
  ctx.lineTo(140 + Math.cos(sweepAngle) * 84, 128 + Math.sin(sweepAngle) * 84);
  ctx.stroke();

  // Decaying sweep trail arc
  ctx.fillStyle = 'rgba(126, 200, 217, 0.12)';
  ctx.beginPath();
  ctx.moveTo(140, 128);
  ctx.arc(140, 128, 84, sweepAngle - 0.55, sweepAngle);
  ctx.closePath();
  ctx.fill();

  // Blip & center crosshair
  const bx = 140 + Math.cos(1.9) * 52;
  const by = 128 + Math.sin(1.9) * 52;
  const blipAlpha = 0.35 + 0.65 * Math.pow(Math.max(0, Math.cos(sweepAngle - 1.9)), 2);
  ctx.fillStyle = `rgba(255, 70, 85, ${blipAlpha.toFixed(2)})`;
  ctx.fillRect(bx - 4, by - 4, 8, 8);
  ctx.fillStyle = '#FF4655';
  ctx.fillRect(137, 125, 6, 6);

  // Center animated orbital trajectory curve + moving carrier dot
  ctx.strokeStyle = 'rgba(236, 232, 225, 0.52)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(290, 178);
  ctx.quadraticCurveTo(512, 34, 734, 176);
  ctx.stroke();
  const u = (time * 0.08) % 1;
  const px = (1 - u) * (1 - u) * 290 + 2 * (1 - u) * u * 512 + u * u * 734;
  const py = (1 - u) * (1 - u) * 178 + 2 * (1 - u) * u * 34 + u * u * 176;
  ctx.fillStyle = '#FF4655';
  ctx.beginPath();
  ctx.arc(px, py, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 70, 85, 0.45)';
  ctx.beginPath();
  ctx.arc(px, py, 11 + Math.sin(time * 3.5) * 3, 0, Math.PI * 2);
  ctx.stroke();

  // Right animated waveform bars
  ctx.fillStyle = 'rgba(126, 200, 217, 0.58)';
  for (let i = 0; i < 16; i++) {
    const bh = 22 + Math.round(Math.sin(i * 0.72 + time * 2.4) * 26 + 34);
    ctx.fillRect(780 + i * 13, 198 - bh, 8, bh);
  }

  // Clean Valorant monospace readouts + heartbeat pip
  ctx.fillStyle = '#ECE8E1';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('USV-01 // ORBITAL VECTOR LOCKED', 290, 56);
  const pulseOn = Math.sin(time * 3.2) > 0;
  ctx.fillStyle = pulseOn ? '#FF4655' : 'rgba(255, 70, 85, 0.45)';
  ctx.fillRect(290, 206, 10, 10);
  ctx.fillStyle = '#FF4655';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('STATUS: NOMINAL', 308, 218);
  ctx.fillStyle = '#7EC8D9';
  const alt = (412.6 + Math.sin(time * 0.35) * 0.4).toFixed(1);
  ctx.fillText(`ALT ${alt} KM   HDG 048°   VEL 7.66 KM/S`, 470, 218);
}

function createBridgeTelemetryTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  drawBridgeTelemetryFrame(ctx, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function StarDust() {
  const geo = useMemo(() => {
    const count = 520;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const r = 360 + Math.random() * 140;
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph);
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <points geometry={geo}>
      <pointsMaterial color="#ECE8E1" size={0.85} sizeAttenuation={false} opacity={0.58} transparent />
    </points>
  );
}

const BRIDGE_STATIONS: Array<{
  id: string;
  code: string;
  label: string;
  href: string;
  position: [number, number, number];
  size: [number, number, number];
}> = [
  { id: 'quarters', code: '02', label: 'DEVELOPER QUARTERS', href: '#about', position: [2.55, 0.95, 0.16], size: [2.3, 1.35, 1.2] },
  { id: 'armory', code: '03', label: 'TECHNOLOGY ARMORY', href: '#capabilities', position: [4.1, 0.9, -3.6], size: [1.5, 1.5, 2.8] },
  { id: 'missions', code: '04', label: 'MISSION HANGAR', href: '#work', position: [-4.1, 0.9, -3.6], size: [1.5, 1.5, 2.8] },
  { id: 'record', code: '05', label: 'SERVICE RECORD', href: '#experience', position: [0.0, 0.95, 0.4], size: [2.7, 1.35, 1.2] },
  { id: 'comms', code: '06', label: 'COMMUNICATIONS DECK', href: '#contact', position: [0.0, 1.4, -8.5], size: [2.9, 2.9, 0.9] },
];

const BRIDGE_CUT = 0.18;

/**
 * Dual-scene Blender 5.0 world driven by smooth CatmullRomCurve3 3D camera splines,
 * high-anisotropy PBR tuning, matte canvas telemetry displays, atmospheric depth fog,
 * and a zero-flicker scroll-linked transition veil between orbital exterior & interior bridge.
 */
function DualCarrierWorld({
  mode,
  focusLocation,
  reducedMotion,
  compact,
  veilRef,
  onSelectTarget,
  onHoverTarget,
  isDraggingRef,
}: {
  mode: 'title' | 'explore';
  focusLocation: CarrierLocationId | null;
  reducedMotion: boolean;
  compact: boolean;
  veilRef: React.RefObject<HTMLDivElement | null>;
  onSelectTarget?: (href: string) => void;
  onHoverTarget?: (target: HoverTarget | null) => void;
  isDraggingRef: React.MutableRefObject<boolean>;
}) {
  const { camera, gl, scene } = useThree();
  const extGLTF = useGLTF('/models/carrier/LOC-01_Carrier.glb');
  const intGLTF = useGLTF('/models/carrier/LOC-02_Bridge.glb');

  const extGroupRef = useRef<THREE.Group>(null);
  const intGroupRef = useRef<THREE.Group>(null);
  const carrierFloatRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fogRef = useMemo(() => new THREE.FogExp2('#0F1923', 0.0014), []);

  const screenTex = useMemo(() => createBridgeTelemetryTexture(), []);
  const screenCtx = useMemo(
    () => (screenTex.image as HTMLCanvasElement).getContext('2d'),
    [screenTex]
  );
  const lastScreenUpdateRef = useRef(0);
  useEffect(() => () => screenTex.dispose(), [screenTex]);

  // Smooth continuous Catmull-Rom 3D splines (zero corner jerks!)
  const splines = useMemo(() => {
    const extPos = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-82, 26, 118),
        new THREE.Vector3(-56, 19, 88),
        new THREE.Vector3(-28, 13, 52),
        new THREE.Vector3(-9, 10.6, 26),
      ],
      false,
      'centripetal'
    );
    const extTgt = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(6, -2, -8),
        new THREE.Vector3(2, 2, -10),
        new THREE.Vector3(0, 6.2, -18),
        new THREE.Vector3(0, 9.6, -24),
      ],
      false,
      'centripetal'
    );
    const intPos = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-1.2, 1.9, -6.1),    // Bridge wide entry
        new THREE.Vector3(-1.55, 1.66, -2.6),  // LOC-03 Hangar port sweep
        new THREE.Vector3(0.0, 1.78, -2.0),    // Centerline drift past rail
        new THREE.Vector3(1.55, 1.72, -2.4),   // LOC-04 Armory starboard sweep
        new THREE.Vector3(0.0, 1.62, -1.5),    // LOC-05 Canopy & planet vista
        new THREE.Vector3(0.55, 1.66, -2.2),   // Pivot turn
        new THREE.Vector3(0.0, 1.56, -3.9),    // LOC-06 Rear airlock lock
      ],
      false,
      'centripetal'
    );
    const intTgt = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.2, 1.7, 3.8),
        new THREE.Vector3(-4.0, 1.05, -3.5),
        new THREE.Vector3(0.0, 1.32, 3.4),
        new THREE.Vector3(4.1, 1.15, -3.6),
        new THREE.Vector3(0.0, 1.38, 8.2),
        new THREE.Vector3(0.2, 1.48, -8.5),
        new THREE.Vector3(0.0, 1.44, -9.2),
      ],
      false,
      'centripetal'
    );
    return { extPos, extTgt, intPos, intTgt };
  }, []);

  const smoothProgressRef = useRef(0);
  const tmpPos = useRef(new THREE.Vector3(-82, 26, 118));
  const tmpTgt = useRef(new THREE.Vector3(6, -2, -8));
  const curPos = useRef(new THREE.Vector3(-82, 26, 118));
  const curTgt = useRef(new THREE.Vector3(6, -2, -8));

  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const targetYawRef = useRef(0);
  const targetPitchRef = useRef(0);
  const downRef = useRef<{ x: number; y: number } | null>(null);
  const lastRef = useRef({ x: 0, y: 0 });
  const hoveredIdRef = useRef<string | null>(null);

  // Attach exponential atmospheric fog to scene for real spatial depth
  useEffect(() => {
    scene.fog = fogRef;
    return () => {
      scene.fog = null;
    };
  }, [scene, fogRef]);

  // Upgrade PBR sharpness, anisotropic filtering, envMapIntensity & live telemetry canvas screens
  useEffect(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();

    const tune = (root: THREE.Object3D, isInterior: boolean) => {
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        obj.castShadow = !compact;
        obj.receiveShadow = !compact;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (!(m instanceof THREE.MeshStandardMaterial)) continue;

          // Razor-sharp grazing-angle textures across weathered steel plates & floor grating
          for (const t of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap]) {
            if (t) {
              t.anisotropy = Math.min(8, maxAniso);
              t.needsUpdate = true;
            }
          }

          if (m.name.includes('Glass')) {
            m.transparent = true;
            m.opacity = 0.14;
            m.roughness = 0.08;
            m.envMapIntensity = 1.4;
            m.depthWrite = false;
          } else if (m.name.includes('Amber') || m.name.includes('ServiceSlit')) {
            m.color.set('#FF4655');
            m.emissive.set('#FF4655');
            m.emissiveIntensity = isInterior ? 1.45 : 2.35;
          } else if (m.name.includes('Engine_Core')) {
            m.color.set('#C4F0FF');
            m.emissive.set('#66C7FF');
            m.emissiveIntensity = 3.2;
            m.toneMapped = false;
          } else if (m.name.includes('Cyan')) {
            m.color.set('#A8E6FA');
            m.emissive.set('#7EC8D9');
            m.emissiveIntensity = isInterior ? 1.2 : 1.95;
          } else if (m.name.includes('Screen')) {
            m.color.set('#FFFFFF');
            m.map = screenTex;
            m.emissive.set('#7EC8D9');
            m.emissiveMap = screenTex;
            m.emissiveIntensity = 0.72;
            m.roughness = 0.28;
            m.metalness = 0.1;
            m.needsUpdate = true;
          } else if (m.name.includes('Engine_Bell')) {
            m.metalness = 0.92;
            m.roughness = 0.34;
            m.envMapIntensity = 1.35;
          } else if (m.name.includes('Steel') || m.name.includes('Chrome')) {
            m.color.set(isInterior ? '#DCE6F0' : '#CFD8E2');
            m.envMapIntensity = isInterior ? 1.75 : 1.45;
            m.roughness = isInterior ? 0.18 : Math.min(m.roughness, 0.32);
            m.metalness = 0.94;
          } else if (m.name.includes('Gunmetal') || m.name.includes('Rib')) {
            if (isInterior) {
              m.color.set('#1C2836');
              m.roughness = 0.34;
              m.metalness = 0.78;
              m.envMapIntensity = 1.25;
            } else {
              m.envMapIntensity = 1.15;
              m.roughness = Math.min(m.roughness, 0.44);
            }
          } else if (m.name.includes('ArmorDark')) {
            m.envMapIntensity = isInterior ? 0.95 : 1.05;
          } else if (m.name.includes('HeatShield')) {
            m.envMapIntensity = 0.65;
            m.roughness = Math.max(m.roughness, 0.58);
          } else if (m.name.includes('Deck')) {
            // Sleek Portal / Split Fiction mirror-satin dark composite floor reflecting light strips
            m.color.set('#18232F');
            m.roughness = 0.24;
            m.metalness = 0.74;
            m.envMapIntensity = 1.68;
          } else if (m.name.includes('Grate')) {
            m.color.set('#2C3946');
            m.roughness = 0.34;
            m.metalness = 0.88;
            m.envMapIntensity = 1.45;
          } else if (m.name.includes('Bulkhead') || m.name.includes('Ceramic')) {
            // Clean satin white-titanium Aperture / Split Fiction modular ceramic panels
            m.color.set('#C4CFD9');
            m.roughness = 0.42;
            m.metalness = 0.18;
            m.envMapIntensity = 0.78;
          } else {
            m.envMapIntensity = 0.78;
          }
        }
      });
    };

    tune(extGLTF.scene, false);
    tune(intGLTF.scene, true);
  }, [extGLTF.scene, intGLTF.scene, gl, compact, screenTex]);

  // Smooth Explore Mode camera framing
  useEffect(() => {
    if (mode === 'explore') {
      if (focusLocation === 'missions') targetYawRef.current = 0.56;
      else if (focusLocation === 'armory') targetYawRef.current = -0.56;
      else if (focusLocation === 'comms') targetYawRef.current = Math.PI;
      else targetYawRef.current = 0;
      targetPitchRef.current = 0;
    }
  }, [mode, focusLocation]);

  // Unlocked drag-to-look (NO Pointer Lock!)
  useEffect(() => {
    if (mode !== 'explore') return;
    const dom = gl.domElement;

    const onDown = (e: PointerEvent) => {
      downRef.current = { x: e.clientX, y: e.clientY };
      lastRef.current = { x: e.clientX, y: e.clientY };
      isDraggingRef.current = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!downRef.current) return;
      if (Math.hypot(e.clientX - downRef.current.x, e.clientY - downRef.current.y) > 6) {
        isDraggingRef.current = true;
      }
      const dx = e.clientX - lastRef.current.x;
      const dy = e.clientY - lastRef.current.y;
      lastRef.current = { x: e.clientX, y: e.clientY };
      targetYawRef.current -= dx * 0.0044;
      targetPitchRef.current = THREE.MathUtils.clamp(targetPitchRef.current - dy * 0.0032, -0.46, 0.46);
    };
    const onUp = () => {
      downRef.current = null;
      window.setTimeout(() => {
        isDraggingRef.current = false;
      }, 45);
    };

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [mode, gl, isDraggingRef]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    if (carrierFloatRef.current && !reducedMotion) {
      carrierFloatRef.current.position.y = Math.sin(t * 0.36) * 0.55;
      carrierFloatRef.current.rotation.z = Math.sin(t * 0.18) * 0.015;
    }

    // Update live tactical console telemetry canvas (~15 fps when inside bridge for zero lag)
    if (
      !reducedMotion &&
      screenCtx &&
      (mode === 'explore' || intGroupRef.current?.visible) &&
      t - lastScreenUpdateRef.current > 0.065
    ) {
      lastScreenUpdateRef.current = t;
      drawBridgeTelemetryFrame(screenCtx, t);
      screenTex.needsUpdate = true;
    }

    if (mode === 'explore') {
      if (extGroupRef.current) extGroupRef.current.visible = false;
      if (intGroupRef.current) intGroupRef.current.visible = true;
      fogRef.density = THREE.MathUtils.lerp(fogRef.density, 0.022, dt * 4);
      if (veilRef.current) veilRef.current.style.opacity = '0';

      // Smooth damped camera entry & look inertia
      curPos.current.lerp(new THREE.Vector3(-1.1, 1.86, -5.2), dt * 4.2);
      yawRef.current = THREE.MathUtils.lerp(yawRef.current, targetYawRef.current, dt * 6.5);
      pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, targetPitchRef.current, dt * 6.5);

      const dir = new THREE.Vector3(0, -0.02, 1).applyEuler(
        new THREE.Euler(pitchRef.current, yawRef.current, 0, 'YXZ')
      );
      camera.position.copy(curPos.current);
      camera.lookAt(
        curPos.current.x + dir.x * 10,
        curPos.current.y + dir.y * 10,
        curPos.current.z + dir.z * 10
      );
      if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - 54) > 0.1) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, 54, dt * 5);
        camera.updateProjectionMatrix();
      }
      return;
    }

    // Silky damped scroll progress driving continuous Catmull-Rom splines
    const targetP = reducedMotion ? 0 : scrollState.pageProgress;
    smoothProgressRef.current = THREE.MathUtils.lerp(smoothProgressRef.current, targetP, dt * 4.8);
    const p = smoothProgressRef.current;

    // Smooth cinema dissolve veil centered directly over BRIDGE_CUT (0.145 -> 0.18 -> 0.215)
    if (veilRef.current) {
      const dist = Math.abs(p - BRIDGE_CUT);
      const veilAlpha = dist < 0.036 ? Math.pow(1 - dist / 0.036, 1.6) * 0.92 : 0;
      veilRef.current.style.opacity = veilAlpha.toFixed(3);
    }

    const inBridge = p >= BRIDGE_CUT;
    const prevInBridge = intGroupRef.current?.visible ?? false;
    if (extGroupRef.current) extGroupRef.current.visible = !inBridge;
    if (intGroupRef.current) intGroupRef.current.visible = inBridge;

    // Adjust atmospheric depth density & shadow frustum cleanly between 127m carrier & 12m bridge
    fogRef.density = THREE.MathUtils.lerp(fogRef.density, inBridge ? 0.024 : 0.0014, dt * 5);
    if (keyLightRef.current) {
      const targetBound = inBridge ? 11 : 72;
      const sc = keyLightRef.current.shadow.camera;
      if (Math.abs(sc.right - targetBound) > 1) {
        sc.left = -targetBound;
        sc.right = targetBound;
        sc.top = targetBound;
        sc.bottom = -targetBound;
        sc.far = inBridge ? 260 : 340;
        sc.updateProjectionMatrix();
      }
    }

    if (!inBridge) {
      const u = THREE.MathUtils.clamp(p / BRIDGE_CUT, 0, 1);
      splines.extPos.getPointAt(u, tmpPos.current);
      splines.extTgt.getPointAt(u, tmpTgt.current);
    } else {
      const u = THREE.MathUtils.clamp((p - BRIDGE_CUT) / (1 - BRIDGE_CUT), 0, 1);
      splines.intPos.getPointAt(u, tmpPos.current);
      splines.intTgt.getPointAt(u, tmpTgt.current);
    }

    // Subtle organic cinema breathing + mouse parallax tilt
    const px = reducedMotion ? 0 : scrollState.pointerX;
    const py = reducedMotion ? 0 : scrollState.pointerY;
    const amp = inBridge ? 0.36 : 3.8;
    const breatheY = reducedMotion ? 0 : Math.sin(t * 0.55) * (inBridge ? 0.018 : 0.28);
    tmpPos.current.x += px * amp;
    tmpPos.current.y -= py * (amp * 0.38) - breatheY;

    if (inBridge !== prevInBridge) {
      curPos.current.copy(tmpPos.current);
      curTgt.current.copy(tmpTgt.current);
    } else {
      curPos.current.lerp(tmpPos.current, dt * 6.0);
      curTgt.current.lerp(tmpTgt.current, dt * 6.0);
    }

    camera.position.copy(curPos.current);
    camera.lookAt(curTgt.current);

    const desiredFov = inBridge
      ? 54 + Math.sin(p * Math.PI * 2) * 2.2
      : 40 + (p / BRIDGE_CUT) * 8;
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - desiredFov) > 0.08) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov, dt * 4.5);
      camera.updateProjectionMatrix();
    }
  });

  return (
    <>
      <color attach="background" args={['#0F1923']} />
      <hemisphereLight args={['#9EC2D8', '#111A24', 0.36]} />
      <directionalLight
        ref={keyLightRef}
        position={[-90, 75, 65]}
        intensity={2.95}
        color="#ECE8E1"
        castShadow={!compact}
        shadow-mapSize={[1024, 1024]}
        shadow-radius={3}
        shadow-bias={-0.0005}
        shadow-camera-left={-72}
        shadow-camera-right={72}
        shadow-camera-top={72}
        shadow-camera-bottom={-72}
        shadow-camera-near={10}
        shadow-camera-far={340}
      />

      <Suspense fallback={null}>
        <Environment files="/hdri/hangar_interior_1k.hdr" environmentIntensity={0.48} />
      </Suspense>

      {/* LOC-01 EXTERIOR SPACE SCENE */}
      <group ref={extGroupRef}>
        <StarDust />
        <RealisticEarth
          position={[95, -165, -240]}
          radius={195}
          sunDir={[-0.76, 0.42, 0.48]}
          rotationY={4.35}
          rotateSpeed={0.009}
          linearOutput={!compact}
        />
        {/* Local sapphire Earthshine bounce sculpted onto carrier keel & starboard plates */}
        <pointLight position={[34, -38, -12]} color="#4D98EA" intensity={2400} distance={135} decay={1.6} />
        {/* Local dorsal solar rim slicing bridge tower, radiator fins & engine clamps */}
        <pointLight position={[58, 70, -72]} color="#DCEBFF" intensity={2800} distance={185} decay={1.5} />
        <group ref={carrierFloatRef}>
          <primitive object={extGLTF.scene} />
          <CarrierVFX reducedMotion={reducedMotion} compact={compact} />
        </group>
      </group>

      {/* LOC-02 INTERIOR COMMAND BRIDGE SCENE */}
      <group ref={intGroupRef} visible={false}>
        <StarDust />
        {/* Dramatic ¾ crescent Earth glowing right outside the armored panoramic viewport */}
        <RealisticEarth
          position={[15, -24, 96]}
          radius={58}
          sunDir={[-0.74, 0.46, -0.49]}
          rotationY={4.15}
          rotateSpeed={0.011}
          linearOutput={!compact}
        />
        <primitive object={intGLTF.scene} />
        <BridgeVFX reducedMotion={reducedMotion} compact={compact} />

        {/* Grounded tactical lighting: cool steel fills + Valorant crimson accents */}
        {[-5.15, 5.15].map((x) =>
          [-1.2, -5.0, -7.6].map((z, idx) => (
            <pointLight
              key={`${x}_${z}`}
              position={[x, 2.72, z]}
              intensity={idx === 2 ? 12.5 : idx === 1 ? 9.5 : 8}
              distance={11}
              decay={2}
              color={idx === 2 ? '#FF4655' : '#D5E5EE'}
            />
          ))
        )}
        <pointLight position={[0, 1.85, -8.2]} intensity={16} distance={10} decay={2} color="#FF4655" />

        {mode === 'explore' &&
          BRIDGE_STATIONS.map((s) => (
            <mesh
              key={s.id}
              position={s.position}
              onPointerOver={(e) => {
                e.stopPropagation();
                hoveredIdRef.current = s.id;
                onHoverTarget?.({ code: s.code, label: s.label, href: s.href });
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                if (hoveredIdRef.current === s.id) hoveredIdRef.current = null;
                onHoverTarget?.(null);
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (!isDraggingRef.current) onSelectTarget?.(s.href);
              }}
            >
              <boxGeometry args={s.size} />
              <meshBasicMaterial
                color="#FF4655"
                wireframe
                transparent
                opacity={hoveredIdRef.current === s.id ? 0.14 : 0}
                depthWrite={false}
              />
            </mesh>
          ))}
      </group>
    </>
  );
}

useGLTF.preload('/models/carrier/LOC-01_Carrier.glb');
useGLTF.preload('/models/carrier/LOC-02_Bridge.glb');

export default function BlenderCarrierScene({
  mode,
  focusLocation,
  compact = false,
  active,
  reducedMotion = false,
  onSelectTarget,
  onHoverTarget,
}: BlenderCarrierSceneProps) {
  const [contextLost, setContextLost] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const isDraggingRef = useRef(false);
  const veilRef = useRef<HTMLDivElement>(null);

  const handleHover = useCallback(
    (target: HoverTarget | null) => {
      setIsHovering(Boolean(target));
      onHoverTarget?.(target);
    },
    [onHoverTarget]
  );

  useEffect(() => {
    if (mode !== 'explore') setIsHovering(false);
  }, [mode]);

  const handleCreated = useCallback(({ gl }: { gl: { domElement: HTMLCanvasElement } }) => {
    const c = gl.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => setContextLost(false);
    c.addEventListener('webglcontextlost', onLost);
    c.addEventListener('webglcontextrestored', onRestored);
  }, []);

  if (contextLost) {
    return <BlenderCarrierFallback mode={mode} />;
  }

  return (
    <CanvasErrorBoundary fallback={<BlenderCarrierFallback mode={mode} />}>
      <div
        className={`relative h-full w-full ${
          mode === 'explore'
            ? isHovering
              ? 'cursor-pointer touch-none'
              : 'cursor-grab active:cursor-grabbing touch-none'
            : 'pointer-events-none'
        }`}
        aria-label={mode === 'explore' ? 'Interactive USV-01 Command Bridge' : 'USV-01 Scroll-Driven 3D Scene'}
      >
        <Canvas
          shadows={compact ? false : 'percentage'}
          dpr={compact ? 1 : [1, 1.5]}
          camera={{ position: [-82, 26, 118], fov: 40, near: 0.1, far: 900 }}
          frameloop={active ? 'always' : 'demand'}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
          }}
          onCreated={handleCreated}
        >
          <Suspense fallback={null}>
            <DualCarrierWorld
              mode={mode}
              focusLocation={focusLocation}
              reducedMotion={reducedMotion}
              compact={compact}
              veilRef={veilRef}
              onSelectTarget={onSelectTarget}
              onHoverTarget={handleHover}
              isDraggingRef={isDraggingRef}
            />
            {!compact && (
              <EffectComposer multisampling={4}>
                <Bloom
                  mipmapBlur
                  luminanceThreshold={1.08}
                  luminanceSmoothing={0.28}
                  intensity={0.44}
                  radius={0.62}
                />
                <Vignette eskil={false} offset={0.30} darkness={0.38} />
                <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
              </EffectComposer>
            )}
          </Suspense>
        </Canvas>

        {/* Zero-rerender smooth atmospheric crossfade veil across Approach -> Bridge transition */}
        <div
          ref={veilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#0F1923]"
          style={{ opacity: 0, transition: 'opacity 120ms linear' }}
        />
      </div>
    </CanvasErrorBoundary>
  );
}
