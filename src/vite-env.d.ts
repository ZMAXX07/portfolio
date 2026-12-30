/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Set to "true" once UE5 Movie Render Queue exports exist in /public/media/carrier/ */
  readonly VITE_UE_MEDIA_ENABLED?: string;
  /** Optional HTTPS URL of a running Unreal Engine 5.5/5.6 Pixel Streaming 2 frontend/signalling endpoint */
  readonly VITE_PIXEL_STREAM_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
