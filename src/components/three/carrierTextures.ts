import * as THREE from 'three';

export interface CarrierTextureSet {
  planetDay: THREE.CanvasTexture;
  planetNight: THREE.CanvasTexture;
  floorColor: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  hullBump: THREE.CanvasTexture;
  screenOrbital: THREE.CanvasTexture;
  screenMissions: THREE.CanvasTexture;
  screenSystems: THREE.CanvasTexture;
  dispose: () => void;
}

function makeRng(seedStart: number) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Generates all procedural PBR spacecraft deck, bulkhead, orbital planet,
 * city-lights, and holographic console display textures on offscreen canvases.
 * Zero external network downloads.
 */
export function createCarrierTextures(): CarrierTextureSet {
  const rand = makeRng(4207);

  // ── 1. Planet Day Surface (continents, oceans, ice-blue clouds) ──
  const pw = 1024;
  const ph = 512;
  const pd = document.createElement('canvas');
  pd.width = pw;
  pd.height = ph;
  const pdx = pd.getContext('2d')!;

  const oceanGrad = pdx.createLinearGradient(0, 0, 0, ph);
  oceanGrad.addColorStop(0, '#1C3042');
  oceanGrad.addColorStop(0.25, '#122638');
  oceanGrad.addColorStop(0.5, '#0F2233');
  oceanGrad.addColorStop(0.75, '#152B3F');
  oceanGrad.addColorStop(1, '#26394A');
  pdx.fillStyle = oceanGrad;
  pdx.fillRect(0, 0, pw, ph);

  // Continental shelf blobs (organic warm taupe / slate earth tones)
  for (let i = 0; i < 42; i++) {
    const cx = rand() * pw;
    const cy = 70 + rand() * (ph - 140);
    const rx = 28 + rand() * 110;
    const ry = 18 + rand() * 62;
    const g = pdx.createRadialGradient(cx, cy, rx * 0.1, cx, cy, rx);
    const warm = rand() > 0.4;
    g.addColorStop(0, warm ? 'rgba(138, 126, 108, 0.72)' : 'rgba(72, 92, 96, 0.65)');
    g.addColorStop(0.55, warm ? 'rgba(84, 78, 68, 0.45)' : 'rgba(42, 60, 68, 0.4)');
    g.addColorStop(1, 'rgba(18, 38, 56, 0)');
    pdx.fillStyle = g;
    pdx.beginPath();
    pdx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    pdx.fill();
  }

  // Sweeping atmospheric cloud bands
  for (let i = 0; i < 85; i++) {
    const cx = rand() * pw;
    const cy = 24 + rand() * (ph - 48);
    const rx = 38 + rand() * 145;
    const ry = 6 + rand() * 20;
    const g = pdx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    g.addColorStop(0, `rgba(220, 232, 242, ${0.14 + rand() * 0.28})`);
    g.addColorStop(1, 'rgba(220, 232, 242, 0)');
    pdx.fillStyle = g;
    pdx.beginPath();
    pdx.ellipse(cx, cy, rx, ry, (rand() - 0.5) * 0.28, 0, Math.PI * 2);
    pdx.fill();
  }

  // Polar ice haze
  const north = pdx.createLinearGradient(0, 0, 0, 56);
  north.addColorStop(0, 'rgba(226, 236, 244, 0.85)');
  north.addColorStop(1, 'rgba(226, 236, 244, 0)');
  pdx.fillStyle = north;
  pdx.fillRect(0, 0, pw, 56);

  // ── 2. Planet Night City Lights (amber orbital metropolis clusters) ──
  const pn = document.createElement('canvas');
  pn.width = pw;
  pn.height = ph;
  const pnx = pn.getContext('2d')!;
  pnx.fillStyle = '#000000';
  pnx.fillRect(0, 0, pw, ph);

  for (let c = 0; c < 36; c++) {
    const hx = rand() * pw;
    const hy = 90 + rand() * (ph - 180);
    const spread = 14 + rand() * 38;
    const dots = 12 + Math.floor(rand() * 24);
    for (let d = 0; d < dots; d++) {
      const x = hx + (rand() - 0.5) * spread * 2;
      const y = hy + (rand() - 0.5) * spread;
      const r = 0.8 + rand() * 2.1;
      pnx.fillStyle = rand() > 0.25 ? 'rgba(245, 168, 76, 0.85)' : 'rgba(255, 224, 170, 0.9)';
      pnx.beginPath();
      pnx.arc(x, y, r, 0, Math.PI * 2);
      pnx.fill();
    }
  }

  // ── 3. Spacecraft Brushed Metal & Grate Deck Floor ──
  const fs = 512;
  const fc = document.createElement('canvas');
  fc.width = fs;
  fc.height = fs;
  const fctx = fc.getContext('2d')!;
  fctx.fillStyle = '#141B24';
  fctx.fillRect(0, 0, fs, fs);

  // Hull plate seams
  fctx.strokeStyle = '#090D13';
  fctx.lineWidth = 4;
  fctx.strokeRect(2, 2, fs - 4, fs - 4);
  fctx.beginPath();
  fctx.moveTo(0, fs / 2);
  fctx.lineTo(fs, fs / 2);
  fctx.moveTo(fs / 2, 0);
  fctx.lineTo(fs / 2, fs);
  fctx.stroke();

  // Subtle brushed metal striations
  for (let i = 0; i < 650; i++) {
    const y = rand() * fs;
    const x = rand() * fs;
    const v = 22 + Math.floor(rand() * 20);
    fctx.fillStyle = `rgb(${v},${v + 7},${v + 16})`;
    fctx.fillRect(x, y, 16 + rand() * 44, 1);
  }

  // Small corner rivets
  fctx.fillStyle = '#2A3748';
  for (const rx of [16, fs / 2 - 16, fs / 2 + 16, fs - 16]) {
    for (const ry of [16, fs / 2 - 16, fs / 2 + 16, fs - 16]) {
      fctx.fillRect(rx - 2, ry - 2, 4, 4);
    }
  }

  const fr = document.createElement('canvas');
  fr.width = fs;
  fr.height = fs;
  const frx = fr.getContext('2d')!;
  frx.fillStyle = 'rgb(88,88,88)'; // sleek reflective hull deck (~0.34)
  frx.fillRect(0, 0, fs, fs);
  for (let i = 0; i < 800; i++) {
    const v = 64 + Math.floor(rand() * 56);
    frx.fillStyle = `rgb(${v},${v},${v})`;
    frx.fillRect(rand() * fs, rand() * fs, 12 + rand() * 48, 2 + rand() * 6);
  }
  frx.strokeStyle = 'rgb(220,220,220)';
  frx.lineWidth = 5;
  frx.strokeRect(2, 2, fs - 4, fs - 4);
  frx.beginPath();
  frx.moveTo(0, fs / 2);
  frx.lineTo(fs, fs / 2);
  frx.moveTo(fs / 2, 0);
  frx.lineTo(fs / 2, fs);
  frx.stroke();

  const fb = document.createElement('canvas');
  fb.width = fs;
  fb.height = fs;
  const fbx = fb.getContext('2d')!;
  fbx.fillStyle = 'rgb(180,180,180)';
  fbx.fillRect(0, 0, fs, fs);
  fbx.strokeStyle = 'rgb(28,28,28)';
  fbx.lineWidth = 6;
  fbx.strokeRect(2, 2, fs - 4, fs - 4);
  fbx.beginPath();
  fbx.moveTo(0, fs / 2);
  fbx.lineTo(fs, fs / 2);
  fbx.moveTo(fs / 2, 0);
  fbx.lineTo(fs / 2, fs);
  fbx.stroke();

  // ── 4. Hull Bulkhead Armor Bump ──
  const hb = document.createElement('canvas');
  hb.width = fs;
  hb.height = fs;
  const hbx = hb.getContext('2d')!;
  hbx.fillStyle = 'rgb(170,170,170)';
  hbx.fillRect(0, 0, fs, fs);
  hbx.strokeStyle = 'rgb(36,36,36)';
  hbx.lineWidth = 6;
  hbx.strokeRect(12, 12, fs - 24, fs / 2 - 18);
  hbx.strokeRect(12, fs / 2 + 6, fs - 24, fs / 2 - 18);
  for (let i = 0; i < 400; i++) {
    const v = 152 + Math.floor(rand() * 34);
    hbx.fillStyle = `rgb(${v},${v},${v})`;
    hbx.fillRect(rand() * fs, rand() * fs, 2 + rand() * 8, 1);
  }

  // ── 5. Procedural Ice-Blue Console Display Screens ──
  const makeScreen = (draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#07131E';
    ctx.fillRect(0, 0, 512, 256);

    // Fine display grid
    ctx.strokeStyle = 'rgba(106, 184, 224, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    for (let y = 0; y <= 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Top bar
    ctx.fillStyle = 'rgba(106, 184, 224, 0.2)';
    ctx.fillRect(0, 0, 512, 26);
    ctx.fillStyle = '#F08C2E';
    ctx.fillRect(10, 8, 10, 10);

    draw(ctx, 512, 256);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const screenOrbital = makeScreen((ctx) => {
    ctx.fillStyle = '#6AB8E0';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('ORBITAL VECTOR // NAV-01', 28, 17);

    // Orbit ellipses
    ctx.strokeStyle = '#6AB8E0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(160, 145, 76, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#F08C2E';
    ctx.beginPath();
    ctx.ellipse(160, 145, 96, 36, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#6AB8E0';
    ctx.beginPath();
    ctx.arc(160, 145, 18, 0, Math.PI * 2);
    ctx.fill();

    // Telemetry bars
    for (let i = 0; i < 6; i++) {
      const y = 58 + i * 28;
      ctx.fillStyle = 'rgba(106,184,224,0.22)';
      ctx.fillRect(300, y, 182, 12);
      ctx.fillStyle = i === 2 ? '#F08C2E' : '#6AB8E0';
      ctx.fillRect(300, y, 60 + ((i * 37) % 112), 12);
    }
  });

  const screenMissions = makeScreen((ctx) => {
    ctx.fillStyle = '#6AB8E0';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('MISSION OPS // 07 DOSSIERS', 28, 17);

    for (let i = 0; i < 6; i++) {
      const y = 44 + i * 32;
      ctx.strokeStyle = i === 0 ? '#F08C2E' : 'rgba(106,184,224,0.45)';
      ctx.strokeRect(20, y, 240, 24);
      ctx.fillStyle = i === 0 ? '#F08C2E' : '#6AB8E0';
      ctx.fillRect(28, y + 7, 10, 10);
      ctx.fillStyle = '#DCEAF4';
      ctx.fillRect(48, y + 9, 90 + ((i * 29) % 85), 6);
    }

    // Node graph right side
    const nodes = [
      [330, 86],
      [420, 66],
      [455, 140],
      [370, 176],
      [310, 152],
    ];
    ctx.strokeStyle = '#6AB8E0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    nodes.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.stroke();
    nodes.forEach(([x, y], idx) => {
      ctx.fillStyle = idx === 1 ? '#F08C2E' : '#6AB8E0';
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  const screenSystems = makeScreen((ctx) => {
    ctx.fillStyle = '#6AB8E0';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('DIAGNOSTICS // AI + COMMS', 28, 17);

    // Waveform spectrum
    ctx.strokeStyle = '#6AB8E0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 20; x < 490; x += 6) {
      const y = 112 + Math.sin(x * 0.055) * 34 + Math.cos(x * 0.14) * 18;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Vertical signal bars
    for (let i = 0; i < 18; i++) {
      const h = 16 + ((i * 23) % 52);
      ctx.fillStyle = i === 9 ? '#F08C2E' : 'rgba(106,184,224,0.65)';
      ctx.fillRect(28 + i * 26, 232 - h, 14, h);
    }
  });

  const planetDay = new THREE.CanvasTexture(pd);
  planetDay.colorSpace = THREE.SRGBColorSpace;
  planetDay.anisotropy = 4;

  const planetNight = new THREE.CanvasTexture(pn);
  planetNight.colorSpace = THREE.SRGBColorSpace;

  const floorColor = new THREE.CanvasTexture(fc);
  floorColor.colorSpace = THREE.SRGBColorSpace;
  floorColor.wrapS = floorColor.wrapT = THREE.RepeatWrapping;
  floorColor.repeat.set(7, 7);
  floorColor.anisotropy = 4;

  const floorRoughness = new THREE.CanvasTexture(fr);
  floorRoughness.wrapS = floorRoughness.wrapT = THREE.RepeatWrapping;
  floorRoughness.repeat.set(7, 7);
  floorRoughness.anisotropy = 4;

  const floorBump = new THREE.CanvasTexture(fb);
  floorBump.wrapS = floorBump.wrapT = THREE.RepeatWrapping;
  floorBump.repeat.set(7, 7);

  const hullBump = new THREE.CanvasTexture(hb);
  hullBump.wrapS = hullBump.wrapT = THREE.RepeatWrapping;
  hullBump.repeat.set(3, 2);

  return {
    planetDay,
    planetNight,
    floorColor,
    floorRoughness,
    floorBump,
    hullBump,
    screenOrbital,
    screenMissions,
    screenSystems,
    dispose: () => {
      planetDay.dispose();
      planetNight.dispose();
      floorColor.dispose();
      floorRoughness.dispose();
      floorBump.dispose();
      hullBump.dispose();
      screenOrbital.dispose();
      screenMissions.dispose();
      screenSystems.dispose();
    },
  };
}
