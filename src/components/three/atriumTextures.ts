import * as THREE from 'three';

export interface AtriumTextureSet {
  floorColor: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates crisp procedural basalt-slab & brushed-graphite textures on
 * offscreen canvases — zero external network requests, realistic PBR response.
 */
export function createAtriumTextures(): AtriumTextureSet {
  const size = 512;

  // Deterministic pseudo-random helper so lighting/grain stays repeatable
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // ── Floor Color (dark architectural basalt slabs with crisp hairline joints)
  const fc = document.createElement('canvas');
  fc.width = size;
  fc.height = size;
  const fctx = fc.getContext('2d')!;
  fctx.fillStyle = '#15181C';
  fctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1 + rand() * 3;
    const v = 18 + Math.floor(rand() * 14);
    fctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    fctx.fillRect(x, y, w, 1 + rand() * 2);
  }
  fctx.strokeStyle = '#0B0C0E';
  fctx.lineWidth = 3;
  fctx.strokeRect(0, 0, size, size);
  fctx.beginPath();
  fctx.moveTo(size / 2, 0);
  fctx.lineTo(size / 2, size);
  fctx.moveTo(0, size / 2);
  fctx.lineTo(size, size / 2);
  fctx.stroke();

  // ── Floor Roughness (semi-polished center slabs, matte recessed seams)
  const fr = document.createElement('canvas');
  fr.width = size;
  fr.height = size;
  const frctx = fr.getContext('2d')!;
  frctx.fillStyle = 'rgb(108,108,108)'; // ~0.42 base sheen
  frctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = 86 + Math.floor(rand() * 48);
    frctx.fillStyle = `rgb(${v},${v},${v})`;
    frctx.fillRect(x, y, 2 + rand() * 18, 2 + rand() * 18);
  }
  // Matte joint grooves
  frctx.strokeStyle = 'rgb(225,225,225)';
  frctx.lineWidth = 5;
  frctx.strokeRect(0, 0, size, size);
  frctx.beginPath();
  frctx.moveTo(size / 2, 0);
  frctx.lineTo(size / 2, size);
  frctx.moveTo(0, size / 2);
  frctx.lineTo(size, size / 2);
  frctx.stroke();

  // ── Floor Bump (deepened seam grooves)
  const fb = document.createElement('canvas');
  fb.width = size;
  fb.height = size;
  const fbctx = fb.getContext('2d')!;
  fbctx.fillStyle = 'rgb(180,180,180)';
  fbctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i++) {
    const v = 160 + Math.floor(rand() * 35);
    fbctx.fillStyle = `rgb(${v},${v},${v})`;
    fbctx.fillRect(rand() * size, rand() * size, 2 + rand() * 4, 2 + rand() * 4);
  }
  fbctx.strokeStyle = 'rgb(30,30,30)';
  fbctx.lineWidth = 6;
  fbctx.strokeRect(0, 0, size, size);
  fbctx.beginPath();
  fbctx.moveTo(size / 2, 0);
  fbctx.lineTo(size / 2, size);
  fbctx.moveTo(0, size / 2);
  fbctx.lineTo(size, size / 2);
  fbctx.stroke();

  // ── Wall Bump (fine architectural cast-concrete panels)
  const wb = document.createElement('canvas');
  wb.width = size;
  wb.height = size;
  const wbctx = wb.getContext('2d')!;
  wbctx.fillStyle = 'rgb(165,165,165)';
  wbctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 2000; i++) {
    const v = 148 + Math.floor(rand() * 32);
    wbctx.fillStyle = `rgb(${v},${v},${v})`;
    wbctx.fillRect(rand() * size, rand() * size, 1 + rand() * 3, 1 + rand() * 14);
  }
  wbctx.strokeStyle = 'rgb(50,50,50)';
  wbctx.lineWidth = 4;
  wbctx.strokeRect(0, 0, size, size);
  wbctx.beginPath();
  wbctx.moveTo(0, size * 0.5);
  wbctx.lineTo(size, size * 0.5);
  wbctx.stroke();

  const floorColor = new THREE.CanvasTexture(fc);
  floorColor.colorSpace = THREE.SRGBColorSpace;
  floorColor.wrapS = floorColor.wrapT = THREE.RepeatWrapping;
  floorColor.repeat.set(6, 6);
  floorColor.anisotropy = 4;

  const floorRoughness = new THREE.CanvasTexture(fr);
  floorRoughness.wrapS = floorRoughness.wrapT = THREE.RepeatWrapping;
  floorRoughness.repeat.set(6, 6);
  floorRoughness.anisotropy = 4;

  const floorBump = new THREE.CanvasTexture(fb);
  floorBump.wrapS = floorBump.wrapT = THREE.RepeatWrapping;
  floorBump.repeat.set(6, 6);

  const wallBump = new THREE.CanvasTexture(wb);
  wallBump.wrapS = wallBump.wrapT = THREE.RepeatWrapping;
  wallBump.repeat.set(4, 2);

  return {
    floorColor,
    floorRoughness,
    floorBump,
    wallBump,
    dispose: () => {
      floorColor.dispose();
      floorRoughness.dispose();
      floorBump.dispose();
      wallBump.dispose();
    },
  };
}
