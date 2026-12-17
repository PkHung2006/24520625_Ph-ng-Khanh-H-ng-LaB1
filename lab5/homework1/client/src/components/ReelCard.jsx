import { useEffect, useRef, useState } from 'react';
import RecoilTelemetryHud from './RecoilTelemetryHud.jsx';

export default function ReelCard({
  reel,
  isEndorsed,
  endorseNotice,
  onEndorse,
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // Viewport Auto-Play Engine & Observer Lifecycle (threshold: 0.75)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        const video = videoRef.current;
        if (!video) return;

        if (entry.isIntersecting) {
          video
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {
              // Trap unmuted browser autoplay block rejection
              video.muted = true;
              setIsMuted(true);
              video
                .play()
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
            });
        } else {
          // Free hardware decoder when out of viewport
          video.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.75 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  return (
    <article
      ref={containerRef}
      className="reel-card"
      aria-label={`Evidence reel by ${reel.playerTag}: ${reel.title}`}
    >
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        loop
        muted={isMuted}
        playsInline
        preload="metadata"
      />

      <RecoilTelemetryHud
        telemetry={{
          fps: reel.fps,
          verticalRecoilDeg: reel.verticalRecoilDeg,
          syncOffsetMs: reel.syncOffsetMs,
        }}
        zone={reel.zone}
      />

      <div className="reel-overlay">
        <div className="reel-meta">
          <div className="reel-tags">
            <span className="pill pill--player">#{reel.playerTag}</span>
            <span className="pill pill--stage">{reel.tournamentStage}</span>
            <span className="pill pill--date">Ban: {reel.banTimelineDate}</span>
          </div>
          <h2 className="reel-title">{reel.title}</h2>
          <p className="reel-creator">{reel.creator}</p>
          <p className="reel-caption">{reel.caption}</p>

          <div className="ticker-window" aria-label="Audio track">
            <div className="ticker-track">
              <span>🎵 {reel.audioTrack}</span>
              <span aria-hidden="true">🎵 {reel.audioTrack}</span>
            </div>
          </div>

          {endorseNotice && (
            <p className="endorse-notice" role="status">
              {endorseNotice}
            </p>
          )}
        </div>

        <div className="reel-actions">
          <button
            type="button"
            className={`action-btn ${isEndorsed ? 'action-btn--endorsed' : ''}`}
            aria-pressed={isEndorsed}
            aria-label={`Endorse ${reel.title}. Current endorsements: ${reel.endorsements ?? 0}`}
            onClick={() => onEndorse(reel._id)}
          >
            <span className="action-icon" aria-hidden="true">
              {isEndorsed ? '✓' : '▲'}
            </span>
            <span className="action-count">{reel.endorsements ?? 0}</span>
          </button>

          <button
            type="button"
            className="action-btn"
            aria-pressed={isPlaying}
            aria-label={isPlaying ? 'Pause reel playback' : 'Play reel playback'}
            onClick={togglePlayback}
          >
            <span className="action-icon" aria-hidden="true">
              {isPlaying ? '⏸' : '▶'}
            </span>
            <span className="action-label">{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            className="action-btn"
            aria-pressed={!isMuted}
            aria-label={isMuted ? 'Unmute reel audio' : 'Mute reel audio'}
            onClick={toggleMute}
          >
            <span className="action-icon" aria-hidden="true">
              {isMuted ? '🔇' : '🔊'}
            </span>
            <span className="action-label">{isMuted ? 'Muted' : 'Sound'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
