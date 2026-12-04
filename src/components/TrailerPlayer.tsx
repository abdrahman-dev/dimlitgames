import { useEffect, useState } from "react";
import { FiPlay } from "react-icons/fi";

interface TrailerPlayerProps {
  youtubeId: string;
  title: string;
  poster: string;
  posterAlt: string;
  posterWidth: number;
  posterHeight: number;
  autoStart?: boolean;
  onPlayingChange?: (playing: boolean) => void;
}

function formatTimecode(seconds: number) {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const rest = (seconds % 60).toString().padStart(2, "0");
  return `00:${minutes}:${rest}`;
}

export function TrailerPlayer({
  youtubeId,
  title,
  poster,
  posterAlt,
  posterWidth,
  posterHeight,
  autoStart = false,
  onPlayingChange,
}: TrailerPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (autoStart) setPlaying(true);
  }, [autoStart]);

  useEffect(() => {
    onPlayingChange?.(playing);
    if (!playing) {
      setSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setSeconds((value) => value + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, onPlayingChange]);

  return (
    <div className={`remnant-crt ${playing ? "is-playing" : ""}`}>
      <div className="remnant-crt-bezel">
        <div className="remnant-crt-screen">
          {playing ? (
            <iframe
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
              title={`${title} trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play the ${title} trailer`}
              className="group absolute inset-0 h-full w-full cursor-pointer text-left"
            >
              <img
                src={poster}
                alt={posterAlt}
                width={posterWidth}
                height={posterHeight}
                decoding="async"
                fetchPriority="high"
                className="absolute inset-0 h-full w-full object-cover brightness-[0.78] saturate-[0.9] transition-[filter,transform] duration-500 group-hover:scale-[1.01] group-hover:brightness-90"
              />
              <span className="absolute inset-0 bg-[#050607]/25" />
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                <span className="flex h-16 w-16 items-center justify-center border-2 border-[var(--accent)] bg-[#050607]/85 text-[var(--rm-amber)] shadow-[0_0_30px_-6px_rgba(180,69,60,0.7)] transition-transform duration-200 group-hover:scale-110 md:h-20 md:w-20">
                  <FiPlay className="h-7 w-7 translate-x-0.5 md:h-9 md:w-9" />
                </span>
                <span className="border-2 border-[#33373b] bg-[#050607]/85 px-4 py-1.5 font-body text-[10px] uppercase tracking-[0.3em] text-[var(--text)] md:text-xs">
                  Watch trailer
                </span>
              </span>
            </button>
          )}

          <div className="remnant-crt-overlay" aria-hidden="true">
            <span className="remnant-crt-scanlines" />
            <span className="remnant-crt-glare" />
            <span className="remnant-crt-hud">
              <span className="remnant-rec">
                <span className="remnant-rec-dot" />
                REC
              </span>
              <span>{formatTimecode(seconds)}</span>
            </span>
            <span className="absolute bottom-3 left-3 right-3 flex items-end justify-between font-body text-[9px] uppercase tracking-[0.3em] text-[var(--rm-amber)]/80">
              <span>REMNANT / TAPE 01</span>
              <span className="remnant-crt-play">PLAY ▶</span>
            </span>
          </div>
        </div>
      </div>

      <div className="remnant-crt-bar" aria-hidden="true">
        <span className="remnant-crt-play">PLAY</span>
        <span>SP · 00:00:00 · {playing ? "SIGNAL LIVE" : "STANDBY"}</span>
        <span>CH 01</span>
      </div>
    </div>
  );
}
