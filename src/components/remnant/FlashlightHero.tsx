import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { FiArrowDown, FiPlay } from "react-icons/fi";
import { SiItchdotio } from "react-icons/si";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import {
  launchDevlogUrl,
  remnantDescription,
  remnantItchUrl,
  remnantPoster,
  remnantPosterHeight,
  remnantPosterWidth,
  remnantStatus,
  remnantTagline,
} from "../../data/games";

interface FlashlightHeroProps {
  onWatchTrailer: () => void;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const randomBetween = (min: number, max: number) =>
  min + Math.random() * (max - min);

export function FlashlightHero({ onWatchTrailer }: FlashlightHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const coarsePointer = window.matchMedia("(hover: none)").matches;
    const heroRect = () => hero.getBoundingClientRect();

    let width = heroRect().width || window.innerWidth;
    let height = heroRect().height || window.innerHeight;
    hero.style.setProperty("--rm-h", `${height}px`);
    hero.style.setProperty("--rm-w", `${width}px`);

    let targetX = width * 0.5;
    let targetY = height * 0.38;
    let currentX = targetX;
    let currentY = targetY;

    let cachedScale = "";
    let cachedAlpha = "";
    const setLight = (scale = 1, alpha = 1) => {
      const nextScale = scale.toFixed(3);
      const nextAlpha = alpha.toFixed(3);
      if (nextScale !== cachedScale) {
        cachedScale = nextScale;
        hero.style.setProperty("--rm-light-scale", nextScale);
      }
      if (nextAlpha !== cachedAlpha) {
        cachedAlpha = nextAlpha;
        hero.style.setProperty("--rm-light-a", nextAlpha);
      }
    };

    const setPosition = (x: number, y: number) => {
      hero.style.setProperty("--rm-mx", `${x.toFixed(1)}px`);
      hero.style.setProperty("--rm-my", `${y.toFixed(1)}px`);
    };

    if (reduced) {
      setPosition(currentX, currentY);
      setLight(1, 1);
      return;
    }

    let raf = 0;
    let running = false;
    let visible = true;
    let lastFrame = performance.now();
    let lastMove = lastFrame;
    let lastIdle = 0;
    let uneasyUntil = 0;
    let nextFlicker = lastFrame + randomBetween(2600, 7000);
    let flickerUntil = 0;
    let flickerScale = 1;
    let flickerAlpha = 1;
    let nextWander = lastFrame + 1400;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const delta = Math.min(now - lastFrame, 48);
      lastFrame = now;

      if (coarsePointer && now >= nextWander) {
        targetX = randomBetween(0.16, 0.84) * width;
        targetY = randomBetween(0.2, 0.72) * height;
        nextWander = now + randomBetween(2600, 4600);
      }

      const deltaX = targetX - currentX;
      const deltaY = targetY - currentY;
      if (Math.abs(deltaX) > 0.06 || Math.abs(deltaY) > 0.06) {
        const ease = 1 - Math.pow(0.0016, delta / 1000);
        currentX += deltaX * ease;
        currentY += deltaY * ease;
        setPosition(currentX, currentY);
      } else if (currentX !== targetX || currentY !== targetY) {
        currentX = targetX;
        currentY = targetY;
        setPosition(currentX, currentY);
      }

      if (now >= nextFlicker) {
        flickerUntil = now + randomBetween(45, 140);
        flickerScale = randomBetween(0.72, 0.9);
        flickerAlpha = randomBetween(0.35, 0.72);
        nextFlicker =
          now +
          (now < uneasyUntil
            ? randomBetween(240, 620)
            : randomBetween(3000, 9000));
      }

      const flickering = now < flickerUntil;
      setLight(
        flickering ? flickerScale : 1,
        flickering ? flickerAlpha : 1,
      );

      if (
        !coarsePointer &&
        now - lastMove > 8000 &&
        now - lastIdle > 8000
      ) {
        lastIdle = now;
        lastMove = now;
        uneasyUntil = now + 2000;
        hero.classList.add("remnant-hero--uneasy");
        nextFlicker = now + 120;
      }

      if (uneasyUntil !== 0 && now > uneasyUntil) {
        uneasyUntil = 0;
        hero.classList.remove("remnant-hero--uneasy");
      }
    };

    const start = () => {
      if (running) return;
      running = true;
      lastFrame = performance.now();
      hero.classList.remove("is-paused");
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
      hero.classList.add("is-paused");
    };

    const sync = () => {
      if (visible && !document.hidden) start();
      else stop();
    };

    const pointAt = (event: PointerEvent, jump: boolean) => {
      // The hero is the first in-flow block, so viewport + scroll gives its
      // local coordinates without forcing a layout read on every move.
      targetX = clamp(event.clientX, 0, width);
      targetY = clamp(event.clientY + window.scrollY, 0, height);
      lastMove = performance.now();
      if (jump) {
        currentX = targetX;
        currentY = targetY;
        setPosition(currentX, currentY);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointAt(event, false);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      pointAt(event, true);
    };

    const handleResize = () => {
      const rect = heroRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      hero.style.setProperty("--rm-h", `${height}px`);
      hero.style.setProperty("--rm-w", `${width}px`);
      targetX = clamp(targetX, 0, width);
      targetY = clamp(targetY, 0, height);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        sync();
      },
      { threshold: 0.02 },
    );
    observer.observe(hero);

    hero.addEventListener("pointermove", handlePointerMove);
    hero.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", sync);

    setPosition(currentX, currentY);
    sync();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      hero.removeEventListener("pointermove", handlePointerMove);
      hero.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", sync);
      hero.classList.remove("is-paused", "remnant-hero--uneasy");
    };
  }, [reduced]);

  const taglineCharacters = Array.from(remnantTagline);

  return (
    <section
      id="remnant-hero"
      ref={heroRef}
      aria-labelledby="remnant-title"
      className="remnant-hero flex flex-col"
    >
      <div className="remnant-hero-bg" aria-hidden="true">
        <img
          src={remnantPoster}
          alt=""
          width={remnantPosterWidth}
          height={remnantPosterHeight}
          fetchPriority="high"
          decoding="async"
          className="remnant-hero-base remnant-drift absolute inset-0 h-full w-full object-cover"
        />

        <div className="remnant-light">
          <div className="remnant-light-pan">
            <div className="remnant-drift absolute inset-0">
              <img
                src={remnantPoster}
                alt=""
                width={remnantPosterWidth}
                height={remnantPosterHeight}
                loading="lazy"
                decoding="async"
                className="remnant-light-img absolute inset-0 h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="remnant-hero-ambient" />
        <div className="remnant-grain remnant-hero-grain" />
        <div className="remnant-hero-vignette" />
      </div>

      <div className="remnant-bloom" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 pb-20 pt-28 text-center md:pb-24 md:pt-32">
        <p className="remnant-badge mb-6 inline-flex items-center gap-2 border-2 border-[var(--accent)] bg-[#08090a]/70 px-3 py-1 font-body text-[10px] font-bold uppercase tracking-[0.34em] text-[var(--rm-tagline)] md:text-xs">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          {remnantStatus}
        </p>

        <h1
          id="remnant-title"
          data-text="REMNANT"
          className="remnant-title"
        >
          REMNANT
        </h1>

        <p className="mt-5 font-title text-lg font-bold uppercase tracking-[0.22em] text-[var(--rm-tagline)] md:mt-6 md:text-2xl">
          <span className="sr-only">{remnantTagline}</span>
          <span aria-hidden="true">
            {taglineCharacters.map((character, index) => (
              <span
                key={`${character}-${index}`}
                aria-hidden="true"
                className="remnant-char"
                style={{ "--i": index } as CSSProperties}
              >
                {character === " " ? "\u00A0" : character}
              </span>
            ))}
          </span>
        </p>

        <p className="mt-3 font-body text-xs uppercase tracking-[0.24em] text-[var(--rm-amber)]">
          Free for Windows.
        </p>

        <p className="mt-6 max-w-xl font-body text-sm leading-relaxed text-[var(--muted)] md:text-base">
          {remnantDescription}
        </p>

        <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
          <button
            type="button"
            onClick={onWatchTrailer}
            className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-[var(--accent)] bg-[var(--accent)] px-6 py-3 font-body text-sm font-medium uppercase tracking-[0.16em] text-[var(--button-text)] transition-[background-color,border-color,filter] duration-200 hover:border-[#d4665b] hover:bg-[#c45046] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--rm-amber)]"
          >
            <FiPlay className="h-4 w-4" aria-hidden="true" />
            Watch the trailer
          </button>

          <a
            href={remnantItchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-[var(--rm-amber)] bg-[#08090a]/50 px-6 py-3 font-body text-sm font-medium uppercase tracking-[0.16em] text-[var(--rm-amber)] transition-colors duration-200 hover:bg-[var(--rm-amber)] hover:text-[#08090a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--rm-amber)]"
          >
            <SiItchdotio className="h-4 w-4" aria-hidden="true" />
            Play on itch.io
          </a>

          <a
            href="#remnant-screenshots"
            className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-[var(--border)] bg-[#08090a]/50 px-6 py-3 font-body text-sm font-medium uppercase tracking-[0.16em] text-[var(--text)] transition-colors duration-200 hover:border-[var(--rm-amber)] hover:text-[var(--rm-amber)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--rm-amber)]"
          >
            See the screenshots
            <FiArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <a
          href={launchDevlogUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex min-h-11 items-center justify-center font-body text-xs uppercase tracking-[0.24em] text-[var(--muted)] underline decoration-[var(--border)] underline-offset-4 transition-colors hover:text-[var(--rm-amber)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--rm-amber)]"
        >
          Read the launch post
        </a>

        <p
          aria-hidden="true"
          className="mt-8 hidden font-body text-[10px] uppercase tracking-[0.4em] text-[var(--muted)]/70 sm:block"
        >
          Move your light
        </p>
      </div>
    </section>
  );
}
