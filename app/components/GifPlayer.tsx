"use client";

import { useRef, useState } from "react";

/**
 * Illustration player (getting-started "how to interact" figures). The
 * muted looping mp4 sits paused on its poster (frame 0) until play is
 * pressed; the button toggles play/pause and the .playing class swaps the
 * icon. GIF masters stay in public/illustrations for editing; the served
 * asset is the mp4.
 */
export default function GifPlayer({
  src,
  poster,
  alt,
}: {
  src: string;
  poster: string;
  alt: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) {
      v.pause();
      setPlaying(false);
    } else {
      void v.play();
      setPlaying(true);
    }
  };

  return (
    <div className={playing ? "gif-player playing" : "gif-player"}>
      <video
        ref={videoRef}
        className="gif-media"
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        role="img"
        aria-label={alt}
      />
      <button
        type="button"
        className="gif-play"
        aria-pressed={playing}
        aria-label={playing ? "Pause animation" : "Play animation"}
        onClick={toggle}
      >
        <svg className="ic-play" viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
          <path d="M2.5 1.2 11 6 2.5 10.8z" fill="currentColor" />
        </svg>
        <svg className="ic-pause" viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
          <path d="M2.5 1.5h2.6v9H2.5zM6.9 1.5h2.6v9H6.9z" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}