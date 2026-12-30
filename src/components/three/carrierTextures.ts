import * as THREE from 'three';

export interface AnimatedScreenController {
  texture: THREE.CanvasTexture;
  update: (time: number) => void;
  dispose: () => void;
}

export interface CarrierTextureSet {
  planetDay: THREE.CanvasTexture;
  planetNight: THREE.CanvasTexture;
  planetClouds: THREE.CanvasTexture;
  deckColor: THREE.CanvasTexture;
  deckRoughness: THREE.CanvasTexture;
  deckBump: THREE.CanvasTexture;
  grateColor: THREE.CanvasTexture;
  grateBump: THREE.CanvasTexture;
  hullColor: THREE.CanvasTexture;
  hullRoughness: THREE.CanvasTexture;
  hullBump: THREE.CanvasTexture;
  screenOrbital: AnimatedScreenController;
  screenMissions: AnimatedScreenController;
  screenSystems: AnimatedScreenController;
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
 * Generates high-resolution procedural spacecraft PBR maps, separate drifting
 * planet cloud layer, amber city-light terminator map, perforated walkway grate,
 * worn armored hull panels, AND 3 live-animated ice-blue holographic screens.
 * Zero external asset downloads — 100% deterministic & guaranteed to load.
 */
export function createCarrierTextures(): CarrierTextureSet {
  const rand = makeRng(7701);

  // ── 1. High-Detail Orbital Planet Day Map (1536×768) ──
  const pw = 1536;
  const ph = 768;
  const pd = document.createElement('canvas');
  pd.width = pw;
  pd.height = ph;
  const pdx = pd.getContext('2d')!;

  const ocean = pdx.createLinearGradient(0, 0, 0, ph);
  ocean.addColorStop(0, '#223A4E');
  ocean.addColorStop(0.18, '#13283B');
  ocean.addColorStop(0.5, '#0C1E30');
  ocean.addColorStop(0.82, '#13293E');
  ocean.addColorStop(1, '#2B4256');
  pdx.fillStyle = ocean;
  pdx.fillRect(0, 0, pw, ph);

  // Deep ocean bathymetry variations
  for (let i = 0; i < 65; i++) {
    const x = rand() * pw;
    const y = 80 + rand() * (ph - 160);
    const rx = 50 + rand() * 190;
    const ry = 28 + rand() * 90;
    const g = pdx.createRadialGradient(x, y, 4, x, y, rx);
    g.addColorStop(0, 'rgba(34, 82, 114, 0.34)');
    g.addColorStop(1, 'rgba(12, 30, 48, 0)');
    pdx.fillStyle = g;
    pdx.beginPath();
    pdx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    pdx.fill();
  }

  // Layered continents (warm sandstone deserts, slate mountains, coastal shelves)
  const contCenters: Array<[number, number, number]> = [];
  for (let i = 0; i < 16; i++) {
    const cx = rand() * pw;
    const cy = 110 + rand() * (ph - 220);
    const base = 60 + rand() * 130;
    contCenters.push([cx, cy, base]);
    for (let j = 0; j < 7; j++) {
      const ox = cx + (rand() - 0.5) * base * 1.4;
      const oy = cy + (rand() - 0.5) * base * 0.72;
      const r = base * (0.35 + rand() * 0.55);
      const tone = rand();
      const g = pdx.createRadialGradient(ox, oy, r * 0.08, ox, oy, r);
      if (tone > 0.55) {
        g.addColorStop(0, 'rgba(156, 134, 108, 0.92)');
        g.addColorStop(0.5, 'rgba(104, 92, 74, 0.65)');
      } else if (tone > 0.25) {
        g.addColorStop(0, 'rgba(82, 98, 92, 0.88)');
        g.addColorStop(0.55, 'rgba(48, 66, 68, 0.58)');
      } else {
        g.addColorStop(0, 'rgba(130, 128, 122, 0.85)');
        g.addColorStop(0.5, 'rgba(72, 76, 78, 0.5)');
      }
      g.addColorStop(1, 'rgba(12, 30, 48, 0)');
      pdx.fillStyle = g;
      pdx.beginPath();
      pdx.ellipse(ox, oy, r, r * (0.45 + rand() * 0.45), rand() * Math.PI, 0, Math.PI * 2);
      pdx.fill();
    }
  }

  // Polar caps
  const nCap = pdx.createLinearGradient(0, 0, 0, 82);
  nCap.addColorStop(0, 'rgba(228, 238, 246, 0.92)');
  nCap.addColorStop(0.55, 'rgba(204, 222, 236, 0.35)');
  nCap.addColorStop(1, 'rgba(204, 222, 236, 0)');
  pdx.fillStyle = nCap;
  pdx.fillRect(0, 0, pw, 82);

  // ── 2. Separate Drifting Planet Cloud Layer (alpha canvas) ──
  const pc = document.createElement('canvas');
  pc.width = pw;
  pc.height = ph;
  const pcx = pc.getContext('2d')!;
  pcx.clearRect(0, 0, pw, ph);

  for (let i = 0; i < 160; i++) {
    const x = rand() * pw;
    const y = 30 + rand() * (ph - 60);
    const rx = 38 + rand() * 210;
    const ry = 8 + rand() * 26;
    const g = pcx.createRadialGradient(x, y, 4, x, y, rx);
    g.addColorStop(0, `rgba(232, 242, 250, ${0.18 + rand() * 0.38})`);
    g.addColorStop(0.55, `rgba(196, 218, 235, ${0.08 + rand() * 0.16})`);
    g.addColorStop(1, 'rgba(196, 218, 235, 0)');
    pcx.fillStyle = g;
    pcx.beginPath();
    pcx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.32, 0, Math.PI * 2);
    pcx.fill();
  }

  // ── 3. Night-Side Amber City Lights (clustered along continents) ──
  const pn = document.createElement('canvas');
  pn.width = pw;
  pn.height = ph;
  const pnx = pn.getContext('2d')!;
  pnx.fillStyle = '#000000';
  pnx.fillRect(0, 0, pw, ph);

  for (const [cx, cy, base] of contCenters) {
    const hubs = 3 + Math.floor(rand() * 4);
    for (let h = 0; h < hubs; h++) {
      const hx = cx + (rand() - 0.5) * base;
      const hy = cy + (rand() - 0.5) * base * 0.55;
      const dots = 16 + Math.floor(rand() * 34);
      for (let d = 0; d < dots; d++) {
        const dx = (rand() - 0.5) * (18 + rand() * 42);
        const dy = (rand() - 0.5) * (12 + rand() * 22);
        const r = 0.7 + rand() * 2.2;
        pnx.fillStyle =
          rand() > 0.25 ? 'rgba(245, 162, 74, 0.92)' : 'rgba(255, 228, 178, 0.95)';
        pnx.beginPath();
        pnx.arc(hx + dx, hy + dy, r, 0, Math.PI * 2);
        pnx.fill();
      }
      // Subtle highway spider lines connecting hubs
      if (rand() > 0.45) {
        pnx.strokeStyle = 'rgba(240, 140, 46, 0.25)';
        pnx.lineWidth = 0.9;
        pnx.beginPath();
        pnx.moveTo(hx, hy);
        pnx.lineTo(cx, cy);
        pnx.stroke();
      }
    }
  }

  // ── 4. Armored Spacecraft Deck Plates (1024×1024 with edge wear & scuffs) ──
  const ds = 1024;
  const dc = document.createElement('canvas');
  dc.width = ds;
  dc.height = ds;
  const dctx = dc.getContext('2d')!;
  dctx.fillStyle = '#151D27';
  dctx.fillRect(0, 0, ds, ds);

  // Subtle alternating metallic plate sheen
  const tiles = 4;
  const tw = ds / tiles;
  for (let tx = 0; tx < tiles; tx++) {
    for (let ty = 0; ty < tiles; ty++) {
      const shade = 18 + Math.floor(rand() * 10);
      dctx.fillStyle = `rgb(${shade},${shade + 7},${shade + 15})`;
      dctx.fillRect(tx * tw + 3, ty * tw + 3, tw - 6, tw - 6);
      // Edge wear highlight along seam lips
      dctx.strokeStyle = 'rgba(130, 152, 175, 0.16)';
      dctx.lineWidth = 2;
      dctx.strokeRect(tx * tw + 5, ty * tw + 5, tw - 10, tw - 10);
      // Recessed bevel groove
      dctx.strokeStyle = '#070A0F';
      dctx.lineWidth = 5;
      dctx.strokeRect(tx * tw, ty * tw, tw, tw);
      // Corner fastener bolts
      dctx.fillStyle = '#2B3A4B';
      for (const ox of [14, tw - 14]) {
        for (const oy of [14, tw - 14]) {
          dctx.beginPath();
          dctx.arc(tx * tw + ox, ty * tw + oy, 3.2, 0, Math.PI * 2);
          dctx.fill();
        }
      }
    }
  }
  // Micro-scratches & scuff marks
  for (let i = 0; i < 1800; i++) {
    const x = rand() * ds;
    const y = rand() * ds;
    const len = 8 + rand() * 52;
    dctx.fillStyle = rand() > 0.5 ? 'rgba(200,220,240,0.035)' : 'rgba(0,0,0,0.08)';
    dctx.fillRect(x, y, len, 1);
  }
  // Restrained painted amber stencil chevron corner line
  dctx.fillStyle = 'rgba(240, 140, 46, 0.35)';
  dctx.fillRect(24, ds / 2 - 4, 48, 8);
  dctx.fillRect(ds - 72, ds / 2 - 4, 48, 8);

  const dr = document.createElement('canvas');
  dr.width = ds;
  dr.height = ds;
  const drx = dr.getContext('2d')!;
  drx.fillStyle = 'rgb(76,76,76)';
  drx.fillRect(0, 0, ds, ds);
  for (let i = 0; i < 2000; i++) {
    const v = 50 + Math.floor(rand() * 76);
    drx.fillStyle = `rgb(${v},${v},${v})`;
    drx.fillRect(rand() * ds, rand() * ds, 12 + rand() * 64, 2 + rand() * 14);
  }
  // Matte seams
  drx.strokeStyle = 'rgb(228,228,228)';
  drx.lineWidth = 6;
  for (let t = 0; t <= tiles; t++) {
    drx.beginPath();
    drx.moveTo(t * tw, 0);
    drx.lineTo(t * tw, ds);
    drx.moveTo(0, t * tw);
    drx.lineTo(ds, t * tw);
    drx.stroke();
  }

  const db = document.createElement('canvas');
  db.width = ds;
  db.height = ds;
  const dbx = db.getContext('2d')!;
  dbx.fillStyle = 'rgb(185,185,185)';
  dbx.fillRect(0, 0, ds, ds);
  dbx.strokeStyle = 'rgb(20,20,20)';
  dbx.lineWidth = 8;
  for (let t = 0; t <= tiles; t++) {
    dbx.beginPath();
    dbx.moveTo(t * tw, 0);
    dbx.lineTo(t * tw, ds);
    dbx.moveTo(0, t * tw);
    dbx.lineTo(ds, t * tw);
    dbx.stroke();
  }

  // ── 5. Perforated Industrial Walkway Grate (512×512) ──
  const gs = 512;
  const gc = document.createElement('canvas');
  gc.width = gs;
  gc.height = gs;
  const gctx = gc.getContext('2d')!;
  gctx.fillStyle = '#0D141C';
  gctx.fillRect(0, 0, gs, gs);

  const gb = document.createElement('canvas');
  gb.width = gs;
  gb.height = gs;
  const gbx = gb.getContext('2d')!;
  gbx.fillStyle = 'rgb(210,210,210)';
  gbx.fillRect(0, 0, gs, gs);

  for (let y = 12; y < gs; y += 24) {
    for (let x = 12; x < gs; x += 24) {
      gctx.fillStyle = '#030609';
      gctx.fillRect(x - 7, y - 5, 14, 10);
      gbx.fillStyle = 'rgb(16,16,16)';
      gbx.fillRect(x - 7, y - 5, 14, 10);
    }
  }
  gctx.strokeStyle = '#263445';
  gctx.lineWidth = 8;
  gctx.strokeRect(4, 4, gs - 8, gs - 8);
  gctx.beginPath();
  gctx.moveTo(0, gs / 2);
  gctx.lineTo(gs, gs / 2);
  gctx.stroke();

  // ── 6. Bulkhead Hull Armor PBR (512×512) ──
  const hs = 512;
  const hc = document.createElement('canvas');
  hc.width = hs;
  hc.height = hs;
  const hctx = hc.getContext('2d')!;
  hctx.fillStyle = '#121A24';
  hctx.fillRect(0, 0, hs, hs);
  hctx.strokeStyle = '#070A0F';
  hctx.lineWidth = 6;
  hctx.strokeRect(10, 10, hs - 20, hs / 2 - 14);
  hctx.strokeRect(10, hs / 2 + 4, hs - 20, hs / 2 - 14);
  hctx.strokeStyle = 'rgba(130, 155, 180, 0.14)';
  hctx.lineWidth = 2;
  hctx.strokeRect(14, 14, hs - 28, hs / 2 - 22);
  hctx.strokeRect(14, hs / 2 + 8, hs - 28, hs / 2 - 22);
  for (let i = 0; i < 600; i++) {
    hctx.fillStyle = 'rgba(200,220,240,0.025)';
    hctx.fillRect(rand() * hs, rand() * hs, 8 + rand() * 34, 1);
  }

  const hr = document.createElement('canvas');
  hr.width = hs;
  hr.height = hs;
  const hrx = hr.getContext('2d')!;
  hrx.fillStyle = 'rgb(96,96,96)';
  hrx.fillRect(0, 0, hs, hs);
  for (let i = 0; i < 900; i++) {
    const v = 72 + Math.floor(rand() * 58);
    hrx.fillStyle = `rgb(${v},${v},${v})`;
    hrx.fillRect(rand() * hs, rand() * hs, 10 + rand() * 44, 2 + rand() * 6);
  }

  const hb = document.createElement('canvas');
  hb.width = hs;
  hb.height = hs;
  const hbx = hb.getContext('2d')!;
  hbx.fillStyle = 'rgb(180,180,180)';
  hbx.fillRect(0, 0, hs, hs);
  hbx.strokeStyle = 'rgb(22,22,22)';
  hbx.lineWidth = 8;
  hbx.strokeRect(10, 10, hs - 20, hs / 2 - 14);
  hbx.strokeRect(10, hs / 2 + 4, hs - 20, hs / 2 - 14);

  // ── 7. Live-Animated Holographic Bridge Displays ──
  const makeAnimatedScreen = (
    draw: (ctx: CanvasRenderingContext2D, t: number) => void
  ): AnimatedScreenController => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    let lastDraw = -1;

    const update = (time: number) => {
      // Throttled ~12 fps update for crisp live telemetry with negligible CPU cost
      if (lastDraw >= 0 && time - lastDraw < 0.08) return;
      lastDraw = time;

      ctx.fillStyle = '#05111B';
      ctx.fillRect(0, 0, 512, 256);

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

      ctx.fillStyle = 'rgba(106, 184, 224, 0.18)';
      ctx.fillRect(0, 0, 512, 26);
      ctx.fillStyle = '#F08C2E';
      ctx.fillRect(10, 8, 10, 10);

      draw(ctx, time);
      texture.needsUpdate = true;
    };

    update(0);
    return {
      texture,
      update,
      dispose: () => texture.dispose(),
    };
  };

  const screenOrbital = makeAnimatedScreen((ctx, t) => {
    ctx.fillStyle = '#6AB8E0';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('ORBITAL TELEMETRY // ACTIVE', 28, 17);

    // Rotating radar sweep
    ctx.save();
    ctx.translate(152, 146);
    ctx.strokeStyle = '#6AB8E0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(106,184,224,0.45)';
    ctx.stroke();

    const angle = t * 1.15;
    ctx.strokeStyle = '#F08C2E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * 74, Math.sin(angle) * 74);
    ctx.stroke();

    ctx.fillStyle = '#F08C2E';
    ctx.beginPath();
    ctx.arc(Math.cos(angle - 0.5) * 44, Math.sin(angle - 0.5) * 44, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Pulsing vector bars
    for (let i = 0; i < 6; i++) {
      const y = 56 + i * 29;
      ctx.fillStyle = 'rgba(106,184,224,0.18)';
      ctx.fillRect(280, y, 204, 14);
      const val = 0.42 + 0.45 * Math.abs(Math.sin(t * 0.9 + i * 1.1));
      ctx.fillStyle = i === 2 ? '#F08C2E' : '#6AB8E0';
      ctx.fillRect(280, y, val * 204, 14);
    }
  });

  const screenMissions = makeAnimatedScreen((ctx, t) => {
    ctx.fillStyle = '#6AB8E0';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('MISSION OPERATIONS // 07 DOSSIERS', 28, 17);

    const activeRow = Math.floor(t * 0.45) % 6;
    for (let i = 0; i < 6; i++) {
      const y = 42 + i * 33;
      const isAct = i === activeRow;
      ctx.strokeStyle = isAct ? '#F08C2E' : 'rgba(106,184,224,0.38)';
      ctx.lineWidth = isAct ? 2 : 1;
      ctx.strokeRect(20, y, 238, 24);
      ctx.fillStyle = isAct ? '#F08C2E' : '#6AB8E0';
      ctx.fillRect(28, y + 7, 10, 10);
      ctx.fillStyle = isAct ? '#FFFFFF' : '#9EC4DE';
      ctx.fillRect(48, y + 9, 90 + ((i * 33) % 92), 6);
    }

    // Animated node network
    const nodes = [
      [330, 82],
      [428, 66],
      [464, 146],
      [372, 182],
      [308, 152],
    ];
    ctx.strokeStyle = 'rgba(106,184,224,0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    nodes.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.stroke();

    const pulseIdx = Math.floor(t * 1.4) % nodes.length;
    nodes.forEach(([x, y], i) => {
      ctx.fillStyle = i === pulseIdx ? '#F08C2E' : '#6AB8E0';
      ctx.beginPath();
      ctx.arc(x, y, i === pulseIdx ? 7 : 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  const screenSystems = makeAnimatedScreen((ctx, t) => {
    ctx.fillStyle = '#6AB8E0';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('REACTOR & COMMS // TELEMETRY', 28, 17);

    // Live scrolling waveform
    ctx.strokeStyle = '#6AB8E0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 20; x < 492; x += 6) {
      const y = 108 + Math.sin(x * 0.05 + t * 2.6) * 32 + Math.cos(x * 0.13 - t * 1.9) * 16;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Live spectrum bars
    for (let i = 0; i < 18; i++) {
      const h = 14 + Math.abs(Math.sin(t * 2.1 + i * 0.65)) * 58;
      ctx.fillStyle = i === 9 || i === 13 ? '#F08C2E' : 'rgba(106,184,224,0.7)';
      ctx.fillRect(28 + i * 26, 236 - h, 14, h);
    }
  });

  const planetDay = new THREE.CanvasTexture(pd);
  planetDay.colorSpace = THREE.SRGBColorSpace;
  planetDay.anisotropy = 4;

  const planetNight = new THREE.CanvasTexture(pn);
  planetNight.colorSpace = THREE.SRGBColorSpace;

  const planetClouds = new THREE.CanvasTexture(pc);
  planetClouds.colorSpace = THREE.SRGBColorSpace;

  const deckColor = new THREE.CanvasTexture(dc);
  deckColor.colorSpace = THREE.SRGBColorSpace;
  deckColor.wrapS = deckColor.wrapT = THREE.RepeatWrapping;
  deckColor.repeat.set(4, 4);
  deckColor.anisotropy = 4;

  const deckRoughness = new THREE.CanvasTexture(dr);
  deckRoughness.wrapS = deckRoughness.wrapT = THREE.RepeatWrapping;
  deckRoughness.repeat.set(4, 4);
  deckRoughness.anisotropy = 4;

  const deckBump = new THREE.CanvasTexture(db);
  deckBump.wrapS = deckBump.wrapT = THREE.RepeatWrapping;
  deckBump.repeat.set(4, 4);

  const grateColor = new THREE.CanvasTexture(gc);
  grateColor.colorSpace = THREE.SRGBColorSpace;
  grateColor.wrapS = grateColor.wrapT = THREE.RepeatWrapping;
  grateColor.repeat.set(1, 7);

  const grateBump = new THREE.CanvasTexture(gb);
  grateBump.wrapS = grateBump.wrapT = THREE.RepeatWrapping;
  grateBump.repeat.set(1, 7);

  const hullColor = new THREE.CanvasTexture(hc);
  hullColor.colorSpace = THREE.SRGBColorSpace;
  hullColor.wrapS = hullColor.wrapT = THREE.RepeatWrapping;
  hullColor.repeat.set(2, 2);

  const hullRoughness = new THREE.CanvasTexture(hr);
  hullRoughness.wrapS = hullRoughness.wrapT = THREE.RepeatWrapping;
  hullRoughness.repeat.set(2, 2);

  const hullBump = new THREE.CanvasTexture(hb);
  hullBump.wrapS = hullBump.wrapT = THREE.RepeatWrapping;
  hullBump.repeat.set(2, 2);

  return {
    planetDay,
    planetNight,
    planetClouds,
    deckColor,
    deckRoughness,
    deckBump,
    grateColor,
    grateBump,
    hullColor,
    hullRoughness,
    hullBump,
    screenOrbital,
    screenMissions,
    screenSystems,
    dispose: () => {
      planetDay.dispose();
      planetNight.dispose();
      planetClouds.dispose();
      deckColor.dispose();
      deckRoughness.dispose();
      deckBump.dispose();
      grateColor.dispose();
      grateBump.dispose();
      hullColor.dispose();
      hullRoughness.dispose();
      hullBump.dispose();
      screenOrbital.dispose();
      screenMissions.dispose();
      screenSystems.dispose();
    },
  };
}
