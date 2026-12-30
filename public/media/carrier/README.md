# Unreal Engine 5 Media Drop-In Directory (Milestone 1)

Place exported, FFmpeg-encoded **USV-01 CommandCarrier** Movie Render Queue assets here using `unreal/scripts/encode-mrq-media.ps1`:

### Location 01 — The Approach (Opening Title Screen)
- `01-approach-poster.webp` (instant LCP frame, `≤ 180 KB`)
- `01-approach-1080.mp4` (desktop H.264 loop, `≤ 4.5 MB`)
- `01-approach-720.mp4` (mobile H.264 loop, `≤ 2.2 MB`)

### Location 02 — The Command Bridge (Explore Hub)
- `02-bridge-poster.webp` (instant LCP frame, `≤ 180 KB`)
- `02-bridge-1080.mp4` (desktop H.264 loop, `≤ 4.5 MB`)
- `02-bridge-720.mp4` (mobile H.264 loop, `≤ 2.2 MB`)

Once present, enable the UE5 cinematic media stage by setting:

```env
VITE_UE_MEDIA_ENABLED=true
```

No UE5 render files exist here yet — the portfolio automatically falls back to the existing Command Bridge until real UE5 renders are exported.
