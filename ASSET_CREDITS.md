# 3D Asset Credits & License Ledger

All external 3D models, PBR textures, and HDR environment maps integrated into **ASLAM HUSSAIN — PLAYER 01: The Command Carrier** are verified **CC0-1.0 (Public Domain Universal)** assets. Attribution is recorded here for full transparency and provenance tracking.

---

## 1. PBR Textures & HDRI — [Poly Haven](https://polyhaven.com/)

| Asset ID | Local Files | Usage | Optimization | License |
|---|---|---|---|---|
| `metal_plate` | `public/textures/metal_plate_diff.webp`<br>`public/textures/metal_plate_nor.webp`<br>`public/textures/metal_plate_rough.webp` | Command Bridge steel floor deck (`color`, `normal`, `roughness`) | `1024×1024` JPG → WebP (`~414 KB` total) | [CC0-1.0](https://polyhaven.com/license) |
| `blue_metal_plate` | `public/textures/blue_metal_diff.webp`<br>`public/textures/blue_metal_nor.webp`<br>`public/textures/blue_metal_rough.webp` | Spacecraft armored bulkheads, canopy walls & console hulls | `1024×1024` JPG → WebP (`~59 KB` total) | [CC0-1.0](https://polyhaven.com/license) |
| `studio_small_09` | `public/hdri/studio_small_09_1k.hdr` | Photographed HDRI IBL metallic reflections (`<Environment>`) | `1K` Radiance HDR (`~1.54 MB`) | [CC0-1.0](https://polyhaven.com/license) |

*(Downloaded via official Poly Haven public REST API: `https://api.polyhaven.com`.)*

---

## 2. 3D Models — [KhronosGroup / glTF-Sample-Assets](https://github.com/KhronosGroup/glTF-Sample-Assets)

| Model | Local Files | Usage | Author / Source | Optimization | License |
|---|---|---|---|---|---|
| `SciFiHelmet` | `public/models/scifi-helmet/SciFiHelmet.gltf`<br>`public/models/scifi-helmet/SciFiHelmet.bin`<br>4× `*_1K.webp` PBR maps | Commander's Flight-Helmet display pedestal on the Command Bridge (starboard side) | KhronosGroup glTF Sample Assets (original model `SciFiHelmet`, Public Domain CC0) | Resized 4× PBR PNG maps (`~26.6 MB`) → `1024×1024` WebP; updated `.gltf` image URIs | [CC0-1.0](https://creativecommons.org/publicdomain/zero/1.0/legalcode) |

**License Note — Intentionally Excluded:** `DamagedHelmet` from `glTF-Sample-Assets` carries a `CC-BY-NC-4.0` (Non-Commercial) copyright notice and was deliberately excluded.

---

## 3. Original Procedural Components (Built In-Project)
- **Command Bridge Hull & Canopy:** `CommandBridge.tsx` (beveled `ExtrudeGeometry` workstation desks, sculpted operator chairs, I-beam hydraulic mullions, panoramic glass pane, volumetric GLSL light shafts).
- **Industrial Machinery & Signage:** `BridgeMachinery.tsx` (guardrails, instanced cooling louvers, cable conduits, painted compass deck stencil, 7 mission pins, reactive sliding blast doors).
- **Orbital Planet & Cruisers:** `PlanetVista.tsx` (custom GLSL sunlit/night-city-light planet, Fresnel atmosphere, independent cloud deck, deep-space dust sky dome, orbital station ring, multi-part escort cruisers).
- **Live Displays & Fallback:** `carrierTextures.ts` (throttled animated radar/mission/spectrum canvases) and `CarrierFallback.tsx` (SVG bridge fallback).
- **Audio:** `src/lib/carrierAudio.ts` (procedural Web Audio API soundscape, muted by default).

---

## 4. Planetary Earth Textures — [Three.js Examples](https://github.com/mrdoob/three.js) / NASA Blue Marble

| Asset | Local Files (`public/textures/earth/`) | Usage | Optimization | License |
|---|---|---|---|---|
| Earth planet maps (`day`, `night`, `spec`, `norm`, `clouds`) | `earth_day.webp`, `earth_night.webp`, `earth_spec.webp`, `earth_norm.webp`, `earth_clouds.webp` | Photorealistic orbital Earth (`RealisticEarth.tsx`) with drifting cloud deck, ocean specular glint, night city lights & Rayleigh horizon halo | Resized & encoded to WebP (`521.9 KB` total across 5 maps) | Public Domain (NASA Blue Marble) / MIT (Three.js official example assets) |

---

## 5. Open-Source Libraries Used
- `three` (`0.187.0`, MIT)
- `@react-three/fiber` (`9.8.2`, MIT)
- `@react-three/drei` (`10.7.9`, MIT)
- `@react-three/postprocessing` (`3.2.4`, MIT) & `postprocessing` (`6.39.6`, Zlib)
- `gsap` (`3.15.1`, Standard "no charge" license)
- `motion` (`15.0.3`, MIT)
- `lenis` (`1.3.32`, MIT)
- `lucide-react` (`1.96.0`, ISC)
