import { GameStatus } from "../types";
import type { Game } from "../types";

export const remnantTrailerYoutubeId = "nxccjpZO_uI";
export const trailerUploadDate = "2026-12-04";
export const remnantItchUrl = "https://dimlitgames.itch.io/remnant";
export const remnantDevlogUrl =
  "https://dimlitgames.itch.io/remnant/devlog";
export const launchDevlogUrl = "https://dimlitgames.itch.io/remnant/devlog/1848129/remnant-is-out-now";
export const remnantTagline = "The maze remembers.";
export const remnantStatus = "Out now";
export const remnantDescription =
  "A first-person horror game. You wake up inside a maze that rebuilds itself. Something is hunting you, and your flashlight is already failing.";

export const remnantPoster = "/remnant/remnant-01.webp";
export const remnantPosterWidth = 1153;
export const remnantPosterHeight = 643;

export interface RemnantScreenshot {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export const remnantScreenshots: RemnantScreenshot[] = [
  {
    src: "/remnant/remnant-01.webp",
    alt: "REMNANT — first in-game screenshot",
    width: 1153,
    height: 643,
  },
  {
    src: "/remnant/remnant-02.webp",
    alt: "REMNANT — second in-game screenshot",
    width: 1146,
    height: 643,
  },
  {
    src: "/remnant/remnant-03.webp",
    alt: "REMNANT — third in-game screenshot",
    width: 1144,
    height: 648,
  },
];

export interface RemnantFeature {
  title: string;
  description: string;
  icon: string;
}

export const remnantFeatures: RemnantFeature[] = [
  {
    title: "Procedural maze",
    description: "The layout changes every run.",
    icon: "FiGrid",
  },
  {
    title: "A failing flashlight",
    description: "The dark keeps closing in as your light gives out.",
    icon: "FiBattery",
  },
  {
    title: "Something is hunting you",
    description: "You are not alone in the corridors.",
    icon: "FiEye",
  },
  {
    title: "Retro PS1 look",
    description: "Low-fi textures and jagged edges, on purpose.",
    icon: "FiTv",
  },
];

export const games: Game[] = [
  {
    id: "remnant",
    slug: "remnant",
    title: "REMNANT",
    description: remnantDescription,
    cover: remnantPoster,
    coverWidth: remnantPosterWidth,
    coverHeight: remnantPosterHeight,
    gallery: remnantScreenshots.map((screenshot) => screenshot.src),
    itchUrl: remnantItchUrl,
    status: GameStatus.Released,
    genre: "First-Person Horror",
    featured: true,
  },
];
