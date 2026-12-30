import { useEffect, useState } from 'react';
import { prefersDataSaver, UE_MEDIA_PATHS, type UnrealShotId } from '../../lib/unrealBridge';

interface CarrierMediaStageProps {
  shot?: UnrealShotId;
  compact?: boolean;
  active: boolean;
  reducedMotion?: boolean;
  /** Called if exported UE5 media assets are not yet present in /public/media/carrier/ */
  onUnavailable?: () => void;
}

/**
 * Default lightweight Unreal Engine 5 cinematic delivery layer.
 * Renders an instant WebP poster and progressively plays the muted looping
 * H.264 Movie Render Queue video when enabled & present.
 * Respects prefers-reduced-motion and navigator.connection.saveData.
 */
export function CarrierMediaStage({
  shot = 'bridge',
  compact = false,
  active,
  reducedMotion = false,
  onUnavailable,
}: CarrierMediaStageProps) {
  const [posterReady, setPosterReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [allowVideo, setAllowVideo] = useState(false);

  useEffect(() => {
    setPosterReady(false);
    setVideoFailed(false);
  }, [shot]);

  useEffect(() => {
    if (reducedMotion || prefersDataSaver()) {
      setAllowVideo(false);
      return;
    }
    setAllowVideo(true);
  }, [reducedMotion]);

  const media = UE_MEDIA_PATHS[shot];
  const videoSrc = compact ? media.videoMobile : media.videoDesktop;

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-void"
      aria-label="Unreal Engine 5 Command Carrier Cinematic View"
    >
      {/* Instant LCP Poster Frame from UE5 Movie Render Queue */}
      <img
        key={media.poster}
        src={media.poster}
        alt={
          shot === 'approach'
            ? 'USV-01 Command Carrier emerging from orbit in Unreal Engine 5'
            : 'Command Carrier bridge interior rendered in Unreal Engine 5'
        }
        onLoad={() => setPosterReady(true)}
        onError={() => onUnavailable?.()}
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          posterReady ? 'opacity-100' : 'opacity-0'
        }`}
        decoding="async"
      />

      {/* Progressive Looping UE5 Sequencer Render */}
      {allowVideo && active && posterReady && !videoFailed && (
        <video
          key={videoSrc}
          src={videoSrc}
          poster={media.poster}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
