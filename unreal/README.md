# ASLAM HUSSAIN — CommandCarrier (Unreal Engine 5 Companion Guide)

This directory contains the **technical blueprint, asset license ledger, engine configuration template, and FFmpeg export script** for building the separate **Unreal Engine 5.5 / 5.6** project (`CommandCarrier`) that renders the cinematic visuals for this React portfolio.

> **Important Status:** Unreal Editor is not yet installed on this machine, so no `.uproject`, `.umap`, or `.uasset` binary files exist here yet. Create the actual UE5 project **outside** this web repository (e.g. `C:\Users\aslam\UnrealProjects\CommandCarrier\`) so large binaries never bloat GitHub or Vercel deploys.

---

## 1. Local Hardware Profile (Verified)
- **CPU:** AMD Ryzen 5 5600H
- **RAM:** `15.3 GB` (keep third-party packs trimmed to used meshes only)
- **GPU:** NVIDIA GeForce RTX 3050 Laptop (**`4 GB` VRAM**, supports NVENC)
- **Disk (`C:`):** `185.3 GB` free

**Recommended settings for `4 GB` VRAM:**
- Use **Scalability `High`** while editing (`r.Streaming.PoolSize 1500`).
- Cap props at `1K` textures and hero architectural surfaces at `2K`.
- Use **Baked GPU/CPU Lightmass** for real-time Pixel Streaming tests.
- Use **Movie Render Queue (MRQ)** offline for final hero videos/posters (16 temporal samples, restrained bloom threshold `2.0+`).

---

## 2. Step-by-Step UE5 Project Creation

1. Install **Epic Games Launcher** → install **Unreal Engine 5.5 or 5.6** (deselect unused platform targets like Android/iOS/HoloLens to save disk space).
2. Create a **Blank → Blueprint** project (no Starter Content needed) at:
   `C:\Users\aslam\UnrealProjects\CommandCarrier\`
3. Enable plugins:
   - **Movie Render Queue**
   - **Pixel Streaming 2** (optional — only needed for Stage 6 live streaming)
4. Merge settings from [`Config/DefaultEngine.ue5.ini.example`](./Config/DefaultEngine.ue5.ini.example) into your project's `Config/DefaultEngine.ini`.
5. Build the Milestone 1 levels under `Content/CommandCarrier/Maps/`:
   - `L_01_Approach` *(space opening, sunlit planet limb & emerging USV-01 carrier)*
   - `L_02_Bridge` *(pressurized command bridge interior — primary hub)*
   - *(Locations `03–06` are paused until Milestone 1 renders are visually approved.)*
6. Wire the Blueprint messaging contract matching [`../src/lib/unrealBridge.ts`](../src/lib/unrealBridge.ts):
   - Outgoing from React: `{ "type": "focusSector", "sector": "missions" }`, `{ "type": "setMode", "mode": "stationClick" }`
   - Incoming to React: `{ "type": "navigate", "target": "#work" }`, `{ "type": "hoverStation", "code": "LOC-03", "label": "MISSION HANGAR" }`, `{ "type": "ready", "level": "L_02_Bridge" }`

---

## 3. Exporting Milestone 1 Media to React (`public/media/carrier/`)

Render `SEQ_01_Approach` (`12 s`, `30 fps`, PNG sequence, `1920×1080`) and `SEQ_02_BridgeLoop` (`10 s`, `30 fps`, PNG sequence, `1920×1080`) using Movie Render Queue to `Renders/`, then run:

```powershell
.\unreal\scripts\encode-mrq-media.ps1 -ShotName "01-approach" -InputPattern "C:\Users\aslam\UnrealProjects\CommandCarrier\Renders\approach.%04d.png"
.\unreal\scripts\encode-mrq-media.ps1 -ShotName "02-bridge" -InputPattern "C:\Users\aslam\UnrealProjects\CommandCarrier\Renders\bridge.%04d.png"
```

This generates:
- `public/media/carrier/01-approach-poster.webp`, `01-approach-1080.mp4`, `01-approach-720.mp4`
- `public/media/carrier/02-bridge-poster.webp`, `02-bridge-1080.mp4`, `02-bridge-720.mp4`

Once generated, set `VITE_UE_MEDIA_ENABLED=true` in `.env` (or Vercel Environment Variables). Until then, the portfolio automatically keeps the existing Three.js bridge / SVG fallback active with zero broken images.
