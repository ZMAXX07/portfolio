import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CARRIER_LOCATIONS, type CarrierLocationId } from '../../data/carrier';
import { carrierState, scrollState } from '../../lib/sceneState';

interface CarrierCameraProps {
  mode: 'title' | 'explore';
  focusLocation: CarrierLocationId | null;
  active: boolean;
  reducedMotion?: boolean;
}

const INTRO_START_POS = new THREE.Vector3(-0.3, 3.55, 8.2);
const TITLE_POS = new THREE.Vector3(-0.9, 2.55, 6.8);
const TITLE_LOOK = new THREE.Vector3(0.45, 1.9, -9.2);
const EXPLORE_SPAWN = new THREE.Vector3(0, 1.66, 4.6);
const EYE_HEIGHT = 1.66;

/**
 * Smooth multi-mode camera for THE COMMAND CARRIER:
 * - TITLE mode: Heroic wide establishing shot framing canopy, planet, globe & consoles.
 * - FOCUS mode: Smooth cinematic glide to any selected carrier station.
 * - EXPLORE mode: First-person WASD/Arrow/D-pad walking across the bridge deck
 *   with collision clamping, click-drag look, AND optional Pointer Lock ([L]).
 */
export function CarrierCamera({
  mode,
  focusLocation,
  active,
  reducedMotion = false,
}: CarrierCameraProps) {
  const { camera, gl } = useThree();
  const keysRef = useRef<Set<string>>(new Set());
  const draggingRef = useRef(false);
  const lastPtrRef = useRef({ x: 0, y: 0 });
  const lookTargetRef = useRef({ yaw: 0, pitch: 0.04 });
  const lookCurrentRef = useRef({ yaw: 0, pitch: 0.04 });
  const posRef = useRef(EXPLORE_SPAWN.clone());
  const velRef = useRef(new THREE.Vector2(0, 0));
  const lookVecRef = useRef(TITLE_LOOK.clone());
  const desiredPos = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());
  const fwdVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const eulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const quatRef = useRef(new THREE.Quaternion());
  const glideDoneRef = useRef(false);
  const bobPhaseRef = useRef(0);
  const accumRef = useRef(0);
  const lastNearRef = useRef<CarrierLocationId | null>(null);

  useEffect(() => {
    camera.position.copy(reducedMotion ? TITLE_POS : INTRO_START_POS);
    camera.lookAt(TITLE_LOOK);
    lookVecRef.current.copy(TITLE_LOOK);
  }, [camera, reducedMotion]);

  useEffect(() => {
    if (mode === 'explore') {
      posRef.current.copy(EXPLORE_SPAWN);
      lookTargetRef.current = { yaw: 0, pitch: 0.04 };
      lookCurrentRef.current = { yaw: 0, pitch: 0.04 };
      velRef.current.set(0, 0);
      glideDoneRef.current = false;
      carrierState.x = EXPLORE_SPAWN.x;
      carrierState.z = EXPLORE_SPAWN.z;
    } else {
      glideDoneRef.current = false;
      keysRef.current.clear();
      carrierState.nearLocation = null;
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock?.();
      }
    }
  }, [mode, gl]);

  // Keyboard, Drag-Look, and Optional Pointer Lock ([L]) listeners
  useEffect(() => {
    if (mode !== 'explore') return;
    const canvas = gl.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const code = e.code;
      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        e.preventDefault();
        keysRef.current.add(code);
      } else if (code === 'KeyR') {
        carrierState.resetRequested = true;
      } else if (code === 'KeyL') {
        if (document.pointerLockElement === canvas) {
          document.exitPointerLock?.();
        } else {
          canvas.requestPointerLock?.();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.code);

    const onPointerDown = (e: PointerEvent) => {
      draggingRef.current = true;
      lastPtrRef.current = { x: e.clientX, y: e.clientY };
      if (!document.pointerLockElement) {
        canvas.setPointerCapture?.(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (document.pointerLockElement === canvas) {
        lookTargetRef.current.yaw -= e.movementX * 0.0026;
        lookTargetRef.current.pitch = THREE.MathUtils.clamp(
          lookTargetRef.current.pitch - e.movementY * 0.0026,
          -0.48,
          0.56
        );
        return;
      }
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPtrRef.current.x;
      const dy = e.clientY - lastPtrRef.current.y;
      lastPtrRef.current = { x: e.clientX, y: e.clientY };
      const sens = e.pointerType === 'touch' ? 0.0046 : 0.0034;
      lookTargetRef.current.yaw -= dx * sens;
      lookTargetRef.current.pitch = THREE.MathUtils.clamp(
        lookTargetRef.current.pitch - dy * sens,
        -0.48,
        0.56
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      draggingRef.current = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };

    const onLockChange = () => {
      carrierState.pointerLocked = document.pointerLockElement === canvas;
    };

    const onBlur = () => {
      keysRef.current.clear();
      draggingRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('pointerlockchange', onLockChange);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('pointerlockchange', onLockChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [mode, gl]);

  useFrame((state, rawDelta) => {
    if (!active) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    // TITLE / PRESET LOCATION CAMERA GLIDE
    if (mode === 'title') {
      const preset = focusLocation
        ? CARRIER_LOCATIONS.find((l) => l.id === focusLocation)
        : null;

      const basePos = preset ? preset.camPos : [TITLE_POS.x, TITLE_POS.y, TITLE_POS.z];
      const baseLook = preset ? preset.camLook : [TITLE_LOOK.x, TITLE_LOOK.y, TITLE_LOOK.z];

      const driftX = reducedMotion ? 0 : Math.sin(t * 0.2) * 0.28;
      const driftY = reducedMotion ? 0 : Math.cos(t * 0.16) * 0.08;

      desiredPos.current.set(
        basePos[0] + driftX + scrollState.pointerX * 0.38,
        basePos[1] + driftY - scrollState.pointerY * 0.16,
        basePos[2]
      );
      desiredLook.current.set(
        baseLook[0] + scrollState.pointerX * 0.24,
        baseLook[1] - scrollState.pointerY * 0.12,
        baseLook[2]
      );

      const alpha = reducedMotion ? 1 : Math.min(1, delta * 2.6);
      camera.position.lerp(desiredPos.current, alpha);
      lookVecRef.current.lerp(desiredLook.current, alpha);
      camera.lookAt(lookVecRef.current);
      return;
    }

    // RESET SPAWN (R key)
    if (carrierState.resetRequested) {
      carrierState.resetRequested = false;
      posRef.current.copy(EXPLORE_SPAWN);
      lookTargetRef.current = { yaw: 0, pitch: 0.04 };
      velRef.current.set(0, 0);
    }

    // FIRST-PERSON WALKING CONTROLS
    let fwd = carrierState.moveZ;
    let right = carrierState.moveX;
    const keys = keysRef.current;
    if (keys.has('KeyW') || keys.has('ArrowUp')) fwd += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) fwd -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) right += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) right -= 1;

    const mag = Math.hypot(fwd, right);
    if (mag > 1) {
      fwd /= mag;
      right /= mag;
    }

    const lookSmooth = reducedMotion ? 1 : Math.min(1, delta * 12);
    lookCurrentRef.current.yaw = THREE.MathUtils.lerp(
      lookCurrentRef.current.yaw,
      lookTargetRef.current.yaw,
      lookSmooth
    );
    lookCurrentRef.current.pitch = THREE.MathUtils.lerp(
      lookCurrentRef.current.pitch,
      lookTargetRef.current.pitch,
      lookSmooth
    );

    const speed = 4.0;
    fwdVec.current.set(-Math.sin(lookCurrentRef.current.yaw), 0, -Math.cos(lookCurrentRef.current.yaw));
    rightVec.current.set(Math.cos(lookCurrentRef.current.yaw), 0, -Math.sin(lookCurrentRef.current.yaw));

    const tvx = (fwdVec.current.x * fwd + rightVec.current.x * right) * speed;
    const tvz = (fwdVec.current.z * fwd + rightVec.current.z * right) * speed;
    velRef.current.x = THREE.MathUtils.lerp(velRef.current.x, tvx, Math.min(1, delta * 8));
    velRef.current.y = THREE.MathUtils.lerp(velRef.current.y, tvz, Math.min(1, delta * 8));

    if (glideDoneRef.current || mag > 0) {
      glideDoneRef.current = true;
      let nx = posRef.current.x + velRef.current.x * delta;
      let nz = posRef.current.z + velRef.current.y * delta;

      // Bridge deck bounds
      nx = THREE.MathUtils.clamp(nx, -6.2, 6.2);
      nz = THREE.MathUtils.clamp(nz, -7.2, 7.6);

      // Keep clear of central dais console (0, -1.6)
      const cdx = nx;
      const cdz = nz + 1.6;
      const cd = Math.hypot(cdx, cdz);
      if (cd < 2.25 && cd > 0.001) {
        nx = (cdx / cd) * 2.25;
        nz = -1.6 + (cdz / cd) * 2.25;
      }

      // Keep clear of starboard hologlobe (4.5, -4.1) and port tactical table (-4.5, -4.1)
      for (const [px, pz, minR] of [
        [4.5, -4.1, 1.85],
        [-4.5, -4.1, 1.85],
      ] as const) {
        const dx = nx - px;
        const dz = nz - pz;
        const d = Math.hypot(dx, dz);
        if (d < minR && d > 0.001) {
          nx = px + (dx / d) * minR;
          nz = pz + (dz / d) * minR;
        }
      }

      posRef.current.x = nx;
      posRef.current.z = nz;
    }

    const vMag = velRef.current.length();
    if (!reducedMotion && vMag > 0.15) {
      bobPhaseRef.current += delta * 7.0 * Math.min(1, vMag / 3.4);
    }
    const bob = !reducedMotion && vMag > 0.15 ? Math.sin(bobPhaseRef.current) * 0.028 : 0;

    desiredPos.current.set(posRef.current.x, EYE_HEIGHT + bob, posRef.current.z);
    if (!glideDoneRef.current && !reducedMotion) {
      camera.position.lerp(desiredPos.current, Math.min(1, delta * 3.0));
      if (camera.position.distanceTo(desiredPos.current) < 0.08) glideDoneRef.current = true;
    } else {
      camera.position.lerp(desiredPos.current, reducedMotion ? 1 : Math.min(1, delta * 12));
    }

    eulerRef.current.set(lookCurrentRef.current.pitch, lookCurrentRef.current.yaw, 0, 'YXZ');
    quatRef.current.setFromEuler(eulerRef.current);
    camera.quaternion.slerp(quatRef.current, reducedMotion ? 1 : Math.min(1, delta * 11));

    // Proximity station detection
    let nearest: CarrierLocationId | null = null;
    let bestD = 3.2;
    for (const loc of CARRIER_LOCATIONS) {
      if (loc.id === 'bridge') continue;
      const d = Math.hypot(posRef.current.x - loc.position[0], posRef.current.z - loc.position[2]);
      if (d < bestD) {
        bestD = d;
        nearest = loc.id;
      }
    }

    carrierState.x = posRef.current.x;
    carrierState.z = posRef.current.z;
    carrierState.nearLocation = nearest;

    accumRef.current += delta;
    if (accumRef.current > 0.08 || nearest !== lastNearRef.current) {
      accumRef.current = 0;
      lastNearRef.current = nearest;
      const deg = ((-lookCurrentRef.current.yaw * 180) / Math.PI) % 360;
      carrierState.onTelemetry?.({
        x: posRef.current.x,
        z: posRef.current.z,
        headingDeg: Math.round((deg + 360) % 360),
        nearLocation: nearest,
        pointerLocked: carrierState.pointerLocked,
      });
    }
  });

  return null;
}
