import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiBattery,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
  FiGrid,
  FiPlay,
  FiTv,
  FiX,
} from "react-icons/fi";
import { FaGithub, FaTiktok } from "react-icons/fa";
import { SiItchdotio } from "react-icons/si";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { TrailerPlayer } from "../components/TrailerPlayer";
import { FlashlightHero } from "../components/remnant/FlashlightHero";
import { CaseFile } from "../components/remnant/CaseFile";
import { AmbientSound } from "../components/remnant/AmbientSound";
import { RemnantAtmosphere } from "../components/remnant/RemnantAtmosphere";
import { useTheme } from "../hooks/useTheme";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { site } from "../config/site";
import { fadeUp, staggerContainer } from "../config/theme";
import {
  launchDevlogUrl,
  remnantFeatures,
  remnantItchUrl,
  remnantPoster,
  remnantPosterHeight,
  remnantPosterWidth,
  remnantScreenshots,
  remnantTagline,
  remnantTrailerYoutubeId,
} from "../data/games";
import type { RemnantScreenshot } from "../data/games";
import "../styles/remnant.css";

const featureIcons: Record<string, ReactNode> = {
  FiGrid: <FiGrid className="h-5 w-5" />,
  FiBattery: <FiBattery className="h-5 w-5" />,
  FiEye: <FiEye className="h-5 w-5" />,
  FiTv: <FiTv className="h-5 w-5" />,
};

const viewport = { once: true, margin: "-100px" } as const;

const screenshotPositions = [
  "md:col-span-7 md:col-start-1",
  "md:col-span-7 md:col-start-6 md:mt-24",
  "md:col-span-7 md:col-start-3 md:mt-8",
];

interface ScreenshotFrameProps {
  screenshot: RemnantScreenshot;
  index: number;
  reduced: boolean;
  onOpen: (index: number) => void;
}

function ScreenshotFrame({
  screenshot,
  index,
  reduced,
  onOpen,
}: ScreenshotFrameProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(mediaRef, { once: true, margin: "-60px" });
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start end", "end start"],
  });
  const direction = index % 2 === 0 ? 1 : -1;
  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [14 * direction, -14 * direction],
  );

  return (
    <motion.div
      ref={wrapperRef}
      style={reduced ? undefined : { y: parallaxY }}
      className={`${screenshotPositions[index % screenshotPositions.length]}`}
    >
      <motion.button
        type="button"
        initial={reduced ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewport}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        onClick={() => onOpen(index)}
        aria-label={`Enlarge screenshot: ${screenshot.alt}`}
        className="remnant-shot group"
      >
        <span
          ref={mediaRef}
          className={`remnant-shot-media remnant-pixel-reveal ${
            inView ? "is-inview" : ""
          }`}
        >
          <img
            src={screenshot.src}
            alt={screenshot.alt}
            width={screenshot.width}
            height={screenshot.height}
            loading="lazy"
            decoding="async"
            className="remnant-shot-img"
          />
          <span
            className="remnant-pixel-block"
            style={{ backgroundImage: `url(${screenshot.src})` }}
            aria-hidden="true"
          />
          <span className="remnant-wipe" aria-hidden="true" />
        </span>

        <span className="remnant-shot-label">
          <span>Frame {String(index + 1).padStart(2, "0")}</span>
          <span className="text-[var(--rm-tagline)]">Open</span>
        </span>
      </motion.button>
    </motion.div>
  );
}

export function RemnantPage() {
  const { theme, toggle } = useTheme();
  const reduced = useReducedMotion();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [trailerRequested, setTrailerRequested] = useState(false);

  const tiktokUrl = site.socials.find((social) => social.label === "TikTok")?.url;

  useEffect(() => {
    document.title = "REMNANT — Dimlit Games";
    const previousBodyBackground = document.body.style.backgroundColor;
    const previousColorScheme = document.documentElement.style.colorScheme;
    document.body.style.backgroundColor = "#08090a";
    document.documentElement.style.colorScheme = "dark";

    return () => {
      document.title = "Dimlit Games";
      document.body.style.backgroundColor = previousBodyBackground;
      document.documentElement.style.colorScheme = previousColorScheme;
    };
  }, []);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrevious = useCallback(() => {
    setLightboxIndex((index) =>
      index === null
        ? null
        : (index + remnantScreenshots.length - 1) % remnantScreenshots.length,
    );
  }, []);

  const showNext = useCallback(() => {
    setLightboxIndex((index) =>
      index === null ? null : (index + 1) % remnantScreenshots.length,
    );
  }, []);

  const openScreenshot = useCallback((index: number) => {
    setLightboxIndex(index);
  }, []);

  const handleWatchTrailer = useCallback(() => {
    setTrailerRequested(true);
    document.getElementById("remnant-trailer")?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "center",
    });
  }, [reduced]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      else if (event.key === "ArrowLeft") showPrevious();
      else if (event.key === "ArrowRight") showNext();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [lightboxIndex, closeLightbox, showPrevious, showNext]);

  const activeScreenshot =
    lightboxIndex === null ? undefined : remnantScreenshots[lightboxIndex];

  return (
    <div className="remnant-page min-h-screen">
      <RemnantAtmosphere />

      <Navbar theme={theme} onToggleTheme={toggle} />

      <main className="relative z-10">
        <FlashlightHero onWatchTrailer={handleWatchTrailer} />

        <section
          id="remnant-trailer"
          aria-labelledby="remnant-trailer-title"
          className="remnant-section scroll-mt-24"
        >
          <div className="mx-auto max-w-4xl px-6">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              variants={fadeUp}
              className="mb-8 text-center"
            >
              <p className="remnant-kicker">Signal</p>
              <h2
                id="remnant-trailer-title"
                className="mt-3 font-title text-3xl font-bold uppercase tracking-[0.14em] text-[var(--text)] md:text-4xl"
              >
                The trailer
              </h2>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              variants={fadeUp}
            >
              <TrailerPlayer
                youtubeId={remnantTrailerYoutubeId}
                title="REMNANT"
                poster={remnantPoster}
                posterAlt="REMNANT — trailer poster"
                posterWidth={remnantPosterWidth}
                posterHeight={remnantPosterHeight}
                autoStart={trailerRequested}
              />
            </motion.div>

            <p className="mt-5 text-center font-body text-[10px] uppercase tracking-[0.32em] text-[var(--muted)]">
              Headphones recommended · {remnantTagline}
            </p>
          </div>
        </section>

        <div className="remnant-rule mx-auto max-w-6xl" />

        <section
          id="remnant-screenshots"
          aria-labelledby="remnant-screenshots-title"
          className="remnant-section scroll-mt-24"
        >
          <div className="mx-auto max-w-6xl px-6">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              variants={fadeUp}
              className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between"
            >
              <div>
                <p className="remnant-kicker">Archive</p>
                <h2
                  id="remnant-screenshots-title"
                  className="mt-3 font-title text-3xl font-bold uppercase tracking-[0.12em] text-[var(--text)] md:text-4xl"
                >
                  Screenshots
                </h2>
              </div>
              <p className="max-w-sm font-body text-sm leading-relaxed text-[var(--muted)]">
                Recovered frames. Select one to hold it under the light.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-6">
              {remnantScreenshots.map((screenshot, index) => (
                <ScreenshotFrame
                  key={screenshot.src}
                  screenshot={screenshot}
                  index={index}
                  reduced={reduced}
                  onOpen={openScreenshot}
                />
              ))}
            </div>
          </div>
        </section>

        <div className="remnant-rule mx-auto max-w-6xl" />

        <section
          id="remnant-files"
          aria-labelledby="remnant-files-title"
          className="remnant-section"
        >
          <div className="mx-auto max-w-6xl px-6">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              variants={fadeUp}
              className="mb-10"
            >
              <p className="remnant-kicker">Case files</p>
              <h2
                id="remnant-files-title"
                className="mt-3 font-title text-3xl font-bold uppercase tracking-[0.12em] text-[var(--text)] md:text-4xl"
              >
                What&apos;s inside
              </h2>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              variants={staggerContainer}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {remnantFeatures.map((feature, index) => (
                <motion.div key={feature.title} variants={fadeUp} className="h-full">
                  <CaseFile
                    index={index}
                    title={feature.title}
                    description={feature.description}
                    icon={featureIcons[feature.icon] ?? <FiPlay className="h-5 w-5" />}
                  />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="pb-16 md:pb-20">
          <div className="mx-auto max-w-6xl px-6">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              variants={fadeUp}
              className="mx-auto flex max-w-3xl items-start gap-3 border-2 border-[var(--border)] bg-[var(--surface)]/90 p-4 shadow-inner shadow-black/40 md:p-5"
            >
              <FiAlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
              <p className="font-body text-sm leading-relaxed text-[var(--muted)]">
                <span className="font-bold text-[var(--text)]">
                  Content notice:
                </span>{" "}
                Contains horror, jump scares, loud sounds, and flashing lights.
              </p>
            </motion.div>
          </div>
        </section>

        <section className="remnant-closing relative overflow-hidden border-t border-[var(--border)] py-20 md:py-28">
          <div className="relative mx-auto max-w-4xl px-6 text-center">
            <p className="remnant-kicker">End of tape</p>
            <h2 className="mt-4 font-title text-3xl font-bold uppercase tracking-[0.08em] text-[var(--text)] md:text-5xl">
              Don&apos;t let the light die.
            </h2>
            <p className="mx-auto mt-4 max-w-md font-body text-sm leading-relaxed text-[var(--muted)]">
              Follow the studio for the next transmission.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href={remnantItchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 border-2 border-[var(--border)] px-5 py-2.5 font-body text-xs uppercase tracking-[0.2em] text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--rm-amber)]"
              >
                <SiItchdotio className="h-4 w-4" aria-hidden="true" />
                Play on itch.io
              </a>
              <a
                href={launchDevlogUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 border-2 border-[var(--border)] px-5 py-2.5 font-body text-xs uppercase tracking-[0.2em] text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--rm-amber)]"
              >
                Read the launch post
              </a>
              <a
                href={site.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 border-2 border-[var(--border)] px-5 py-2.5 font-body text-xs uppercase tracking-[0.2em] text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--rm-amber)]"
              >
                <FaGithub className="h-4 w-4" aria-hidden="true" />
                GitHub
              </a>
              {tiktokUrl && (
                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 border-2 border-[var(--border)] px-5 py-2.5 font-body text-xs uppercase tracking-[0.2em] text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--rm-amber)]"
                >
                  <FaTiktok className="h-4 w-4" aria-hidden="true" />
                  TikTok
                </a>
              )}
              <AmbientSound />
            </div>

            <Link
              to="/"
              className="mt-10 inline-flex items-center gap-2 font-body text-xs uppercase tracking-[0.24em] text-[var(--muted)] transition-colors hover:text-[var(--text)]"
            >
              <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Dimlit Games
            </Link>
          </div>
        </section>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>

      <AnimatePresence>
        {lightboxIndex !== null && activeScreenshot && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Screenshot viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 p-4 md:p-8"
          >
            <div
              className="relative flex w-full max-w-6xl flex-col items-center"
              onClick={(event) => event.stopPropagation()}
            >
              <span
                key={activeScreenshot.src}
                className="remnant-pixel-reveal is-inview relative inline-block max-w-full"
              >
                <img
                  src={activeScreenshot.src}
                  alt={activeScreenshot.alt}
                  width={activeScreenshot.width}
                  height={activeScreenshot.height}
                  className="block max-h-[78vh] w-auto max-w-full border-2 border-[var(--border)] object-contain"
                />
                <span
                  className="remnant-pixel-block"
                  style={{ backgroundImage: `url(${activeScreenshot.src})` }}
                  aria-hidden="true"
                />
                <span className="remnant-wipe" aria-hidden="true" />
              </span>

              <div className="mt-4 flex items-center gap-4">
                <button
                  type="button"
                  onClick={showPrevious}
                  aria-label="Previous screenshot"
                  className="flex h-10 w-10 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                >
                  <FiChevronLeft className="h-5 w-5" />
                </button>

                <span className="font-body text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                  {lightboxIndex + 1} / {remnantScreenshots.length}
                </span>

                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next screenshot"
                  className="flex h-10 w-10 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                >
                  <FiChevronRight className="h-5 w-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                autoFocus
                aria-label="Close screenshot viewer"
                className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--accent)] md:-top-14"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
