import { useCallback, useEffect, useRef, useState } from "react";
import { FiVolume2, FiVolumeX } from "react-icons/fi";

const AUDIO_SRC = "/audio/remnant_ambient_web.ogg";
const TARGET_VOLUME = 0.25;

export function AmbientSound() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const [enabled, setEnabled] = useState(false);

  const cancelFade = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const fadeTo = useCallback(
    (target: number, duration: number, onDone?: () => void) => {
      const audio = audioRef.current;
      if (!audio) return;

      cancelFade();
      const startVolume = audio.volume;
      const startedAt = performance.now();

      const step = (now: number) => {
        const progress = Math.min((now - startedAt) / duration, 1);
        audio.volume = Math.max(
          0,
          Math.min(1, startVolume + (target - startVolume) * progress),
        );
        if (progress < 1) {
          frameRef.current = requestAnimationFrame(step);
        } else {
          frameRef.current = null;
          onDone?.();
        }
      };

      frameRef.current = requestAnimationFrame(step);
    },
    [cancelFade],
  );

  const toggle = useCallback(() => {
    if (!enabled) {
      let audio = audioRef.current;
      if (!audio) {
        audio = new Audio(AUDIO_SRC);
        audio.loop = true;
        audio.preload = "auto";
        audio.volume = 0;
        audioRef.current = audio;
      }

      void audio
        .play()
        .then(() => {
          fadeTo(TARGET_VOLUME, 3000);
          setEnabled(true);
        })
        .catch(() => {
          // Playback can be blocked; leave the control off and silent.
          if (audio && !audio.paused) audio.pause();
        });
      return;
    }

    fadeTo(0, 1500, () => {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.volume = 0;
      }
    });
    setEnabled(false);
  }, [enabled, fadeTo]);

  useEffect(() => {
    return () => {
      cancelFade();
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
      }
      audioRef.current = null;
    };
  }, [cancelFade]);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Turn ambient sound off" : "Turn ambient sound on"}
      className="remnant-sound"
    >
      {enabled ? (
        <FiVolume2 className="h-4 w-4" aria-hidden="true" />
      ) : (
        <FiVolumeX className="h-4 w-4" aria-hidden="true" />
      )}
      SOUND: {enabled ? "ON" : "OFF"}
    </button>
  );
}
