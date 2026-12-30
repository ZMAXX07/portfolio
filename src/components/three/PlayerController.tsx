import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ATRIUM_STATIONS } from './CoreAtrium';
import { atriumState, scrollState } from '../../lib/sceneState';

interface PlayerControllerProps {
  mode: 'title' | 'explore';
  active: boolean;
  reducedMotion?: boolean;
}

const TITLE_CAM_POS = new THREE.Vector3(-2.6, 2.75, 7.6);
const TITLE_LOOK_AT = new THREE.Vector3(0.5, 2.05, -2.0);
const EXPLORE_START_POS = new THREE.Vector3(0, 1.68, 5.4);
const EYE_HEIGHT = 1.68;

/**
 * Seamless dual-mode camera controller:
 * - TITLE mode: Heroic establishing shot with gentle breathing drift & subtle pointer parallax.
 * - EXPLORE mode: Smooth fly-in to eye-level first-person stance with collision-clamped
 *   WASD / Arrow / Mobile D-pad walking and silky click-drag / touch-drag look.
 */
export function PlayerController({ mode, active, reducedMotion = false }: PlayerControllerProps) {
  const { camera, gl } = useThree();
  const keysRef = useRef<Set<string>>(new Set());
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const lookTargetRef = useRef({ yaw: 0, pitch: 0.06 });
  const lookCurrentRef = useRef({ yaw: 0, pitch: 0.06 });
  const posRef = useRef(EXPLORE_START_POS.clone());
  const velRef = useRef(new THREE.Vector2(0, 0));
  const lookAtVec = useRef(TITLE_LOOK_AT.clone());
  const desiredLook = useRef(new THREE.Vector3());
  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const transitionDoneRef = useRef(false);
  const bobPhaseRef = useRef(0);
  const telemetryAccumRef = useRef(0);
  const lastNearRef = useRef<string | null>(null);

  // Initialize camera framing immediately on mount
  useEffect(() => {
    camera.position.copy(TITLE_CAM_POS);
    camera.lookAt(TITLE_LOOK_AT);
    lookAtVec.current.copy(TITLE_LOOK_AT);
  }, [camera]);

  // Reset exploration pose cleanly when entering explore mode
  useEffect(() => {
    if (mode === 'explore') {
      posRef.current.copy(EXPLORE_START_POS);
      lookTargetRef.current = { yaw: 0, pitch: 0.06 };
      lookCurrentRef.current = { yaw: 0, pitch: 0.06 };
      velRef.current.set(0, 0);
      transitionDoneRef.current = false;
      atriumState.x = EXPLORE_START_POS.x;
      atriumState.z = EXPLORE_START_POS.z;
      atriumState.yaw = 0;
      atriumState.pitch = 0.06;
    } else {
      transitionDoneRef.current = false;
      atriumState.nearStation = null;
      if (lastNearRef.current !== null) {
        lastNearRef.current = null;
        atriumState.onTelemetry?.({
          x: posRef.current.x,
          y: EYE_HEIGHT,
          z: posRef.current.z,
          headingDeg: 0,
          nearStation: null,
        });
      }
      keysRef.current.clear();
    }
  }, [mode]);

  // Keyboard & drag-look listeners (only active in explore mode)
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
      }
      if (code === 'KeyR') {
        atriumState.resetRequested = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const onBlur = () => {
      keysRef.current.clear();
      draggingRef.current = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      const sensitivity = e.pointerType === 'touch' ? 0.0046 : 0.0034;
      lookTargetRef.current.yaw -= dx * sensitivity;
      lookTargetRef.current.pitch = THREE.MathUtils.clamp(
        lookTargetRef.current.pitch - dy * sensitivity,
        -0.52,
        0.62
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      draggingRef.current = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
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

    if (mode === 'title') {
      // Heroic cinematic establishing drift + gentle pointer parallax
      const breathX = reducedMotion ? 0 : Math.sin(t * 0.22) * 0.34;
      const breathY = reducedMotion ? 0 : Math.cos(t * 0.18) * 0.1;
      const targetX = TITLE_CAM_POS.x + breathX + scrollState.pointerX * 0.45;
      const targetY = TITLE_CAM_POS.y + breathY - scrollState.pointerY * 0.22;
      const targetZ = TITLE_CAM_POS.z;

      const lerpFactor = reducedMotion ? 1 : delta * 2.2;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, lerpFactor);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, lerpFactor);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, lerpFactor);

      desiredLook.current.set(
        TITLE_LOOK_AT.x + scrollState.pointerX * 0.2,
        TITLE_LOOK_AT.y - scrollState.pointerY * 0.1,
        TITLE_LOOK_AT.z
      );
      lookAtVec.current.lerp(desiredLook.current, lerpFactor);
      camera.lookAt(lookAtVec.current);
      return;
    }

    // Handle reset request (R key)
    if (atriumState.resetRequested) {
      atriumState.resetRequested = false;
      posRef.current.copy(EXPLORE_START_POS);
      lookTargetRef.current = { yaw: 0, pitch: 0.06 };
      velRef.current.set(0, 0);
    }

    // Compute movement input (keyboard + mobile D-pad)
    let inputForward = atriumState.moveZ;
    let inputRight = atriumState.moveX;
    const keys = keysRef.current;
    if (keys.has('KeyW') || keys.has('ArrowUp')) inputForward += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) inputForward -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) inputRight += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) inputRight -= 1;

    const len = Math.hypot(inputForward, inputRight);
    if (len > 1) {
      inputForward /= len;
      inputRight /= len;
    }

    // Smooth look interpolation
    const lookSmooth = reducedMotion ? 1 : Math.min(1, delta * 11);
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

    const walkSpeed = 4.2;
    forwardVec.current.set(-Math.sin(lookCurrentRef.current.yaw), 0, -Math.cos(lookCurrentRef.current.yaw));
    rightVec.current.set(Math.cos(lookCurrentRef.current.yaw), 0, -Math.sin(lookCurrentRef.current.yaw));

    const targetVx = (forwardVec.current.x * inputForward + rightVec.current.x * inputRight) * walkSpeed;
    const targetVz = (forwardVec.current.z * inputForward + rightVec.current.z * inputRight) * walkSpeed;

    velRef.current.x = THREE.MathUtils.lerp(velRef.current.x, targetVx, Math.min(1, delta * 7.5));
    velRef.current.y = THREE.MathUtils.lerp(velRef.current.y, targetVz, Math.min(1, delta * 7.5));

    // Apply movement only after opening glide settles (or immediately if user presses a key)
    if (transitionDoneRef.current || len > 0) {
      transitionDoneRef.current = true;
      let nx = posRef.current.x + velRef.current.x * delta;
      let nz = posRef.current.z + velRef.current.y * delta;

      // Room wall collision bounds
      nx = THREE.MathUtils.clamp(nx, -8.8, 8.8);
      nz = THREE.MathUtils.clamp(nz, -8.4, 8.5);

      // Central monolith plinth circular collision (center at 0, -1.8)
      const dx = nx;
      const dz = nz - -1.8;
      const dist = Math.hypot(dx, dz);
      const minRadius = 2.68;
      if (dist < minRadius && dist > 0.001) {
        nx = (dx / dist) * minRadius;
        nz = -1.8 + (dz / dist) * minRadius;
      }

      // Station monolith collisions
      for (const st of ATRIUM_STATIONS) {
        const sdx = nx - st.position[0];
        const sdz = nz - st.position[2];
        const sd = Math.hypot(sdx, sdz);
        if (sd < 1.15 && sd > 0.001) {
          nx = st.position[0] + (sdx / sd) * 1.15;
          nz = st.position[2] + (sdz / sd) * 1.15;
        }
      }

      posRef.current.x = nx;
      posRef.current.z = nz;
    }

    // Gentle head-bob proportional to actual walking speed
    const speedMag = velRef.current.length();
    if (!reducedMotion && speedMag > 0.15) {
      bobPhaseRef.current += delta * 7.2 * Math.min(1, speedMag / 3.5);
    }
    const bobOffset = !reducedMotion && speedMag > 0.15 ? Math.sin(bobPhaseRef.current) * 0.032 : 0;

    // Glide smoothly into eye-level position on Start Experience
    const targetCamPos = new THREE.Vector3(posRef.current.x, EYE_HEIGHT + bobOffset, posRef.current.z);
    if (!transitionDoneRef.current && !reducedMotion) {
      camera.position.lerp(targetCamPos, Math.min(1, delta * 3.1));
      if (camera.position.distanceTo(targetCamPos) < 0.06) {
        transitionDoneRef.current = true;
      }
    } else {
      camera.position.lerp(targetCamPos, reducedMotion ? 1 : Math.min(1, delta * 12));
    }

    euler.current.set(lookCurrentRef.current.pitch, lookCurrentRef.current.yaw, 0, 'YXZ');
    const targetQuat = new THREE.Quaternion().setFromEuler(euler.current);
    camera.quaternion.slerp(targetQuat, reducedMotion ? 1 : Math.min(1, delta * 10));

    // Proximity check for the 3 quiet architectural station monoliths
    let nearest: AtriumStateStation = null;
    let bestDist = 3.85;
    for (const st of ATRIUM_STATIONS) {
      const d = Math.hypot(posRef.current.x - st.position[0], posRef.current.z - st.position[2]);
      if (d < bestDist) {
        bestDist = d;
        nearest = st.id;
      }
    }

    atriumState.x = posRef.current.x;
    atriumState.z = posRef.current.z;
    atriumState.yaw = lookCurrentRef.current.yaw;
    atriumState.pitch = lookCurrentRef.current.pitch;
    atriumState.nearStation = nearest;

    // Throttled DOM telemetry readout (~12 Hz, zero React re-renders!)
    telemetryAccumRef.current += delta;
    if (telemetryAccumRef.current > 0.08 || nearest !== lastNearRef.current) {
      telemetryAccumRef.current = 0;
      lastNearRef.current = nearest;
      const deg = ((-lookCurrentRef.current.yaw * 180) / Math.PI) % 360;
      const heading = Math.round((deg + 360) % 360);
      atriumState.onTelemetry?.({
        x: posRef.current.x,
        y: EYE_HEIGHT,
        z: posRef.current.z,
        headingDeg: heading,
        nearStation: nearest,
      });
    }
  });

  return null;
}

type AtriumStateStation = 'systems' | 'ai' | 'archive' | null;
