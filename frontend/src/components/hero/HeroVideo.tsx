"use client";

import { useEffect, useRef } from "react";
import { PillButton } from "@/components/ui/PillButton";
import { AMIPI_CATEGORY, AMIPI_FINE_JEWELRY } from "@/lib/amipi";

/* Served from public/videos. hero.mp4 is the 1920x900 film compressed with no
   audio track (H.264, faststart so it starts playing before it has fully
   downloaded); the poster is its first frame. */
const VIDEO_SRC = "/videos/hero.mp4";
const POSTER_SRC = "/videos/hero-poster.webp";

/* The film's speed, kept where Shruti set it (14 Dec 2026). Her clip of the
   banner is this same film slowed evenly: every cut lands at 1.6x its time
   in hero.mp4 (3.13s -> 5.0s, 6.3s -> 10.03s, 9.07s -> 14.5s), so it plays at
   1 / 1.6 = 0.625x, about 25s a loop instead of 15.5s. The chapter times
   below are positions in the file, so they need no change for this. */
const PLAYBACK_RATE = 0.625;

type Chapter = {
  /** Second of the film where this piece comes on screen. */
  from: number;
  kicker: string;
  title: string;
  /** The button's label; "Shop now" when left out. */
  cta?: string;
  /** Where the button goes while this piece is on screen: its page on
   *  amipi.com (lib/amipi.ts). */
  href: string;
  /** Caption colours: the title, the small line above it, and a dark glow
   *  that lifts both off the bright daylight footage. */
  tone: { title: string; kicker: string; glow: string };
};

/**
 * The film shows three pieces in turn and then a sliding gallery of the
 * wider collection; the caption and its button follow it. `from` values are
 * the cuts in hero.mp4, measured frame by frame (necklace 0-3.1s, bracelet
 * 3.1-6.3s, hoops 6.3-9.1s, the gallery 9.1s to the end at 15.5s; at
 * PLAYBACK_RATE each takes 1.6x as long on screen); re-measure them if the
 * film is replaced.
 */
export const CHAPTERS: Chapter[] = [
  {
    from: 0,
    kicker: "An everyday icon",
    title: "The Unflippable Necklace",
    href: AMIPI_CATEGORY.necklaces,
    tone: { title: "#f2c94c", kicker: "#ffffff", glow: "rgba(30, 14, 0, 0.8)" },
  },
  {
    from: 3.1,
    kicker: "Made to be worn every day",
    title: "The Tennis Bracelet",
    href: AMIPI_CATEGORY.bracelets,
    tone: { title: "#ffffff", kicker: "#ffffff", glow: "rgba(30, 14, 0, 0.95)" },
  },
  {
    from: 6.3,
    kicker: "Brilliance from every angle",
    title: "The Diamond Hoops",
    href: AMIPI_CATEGORY.earrings,
    tone: { title: "#ffffff", kicker: "#ffffff", glow: "rgba(30, 14, 0, 0.95)" },
  },
  {
    from: 9.1,
    kicker: "Fine jewelry for every moment",
    title: "Discover the Collection",
    href: AMIPI_FINE_JEWELRY,
    tone: { title: "#ffffff", kicker: "#ffffff", glow: "rgba(30, 14, 0, 0.95)" },
  },
];

function chapterAt(seconds: number) {
  let index = 0;
  CHAPTERS.forEach((c, i) => {
    if (seconds >= c.from) index = i;
  });
  return index;
}

/**
 * The hero's background film. Lives inside the intro's backdrop, so it is
 * what the third card shows and what that card opens out into.
 *
 * It holds on its first frame (the necklace) while the intro runs, as the
 * small third card, and starts from the beginning when the intro resolves
 * (`start`). It used to start on mount, but the ~3.6s intro then used up the
 * necklace's 3.1s and a first visit opened on the bracelet; when the film
 * was slow to load it opened on the necklace instead, so the opening piece
 * changed from visit to visit. Now it always opens on the necklace, with
 * its caption. Looped and muted for good. Reports which piece is on screen
 * through `onChapter`.
 *
 * Played from an effect instead of the `autoPlay` attribute, for two reasons:
 * visitors who asked for reduced motion get the still poster instead of the
 * film, and React does not reliably write `muted` into server-rendered HTML,
 * which browsers require before they will autoplay. Setting `muted` on the
 * element right before play() avoids that.
 *
 * Decorative: the caption carries the message, so the film is hidden from
 * assistive technology.
 */
export function HeroVideo({
  start,
  onChapter,
}: {
  /** False while the intro runs; the film starts when it turns true. */
  start: boolean;
  onChapter: (index: number) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* timeupdate fires about four times a second, close enough to the cut
       for a caption that fades in anyway. React skips the re-render when the
       chapter has not changed. */
    const sync = () => onChapter(chapterAt(video.currentTime));

    /* Start only once enough of the film is buffered, and pause cleanly if it
       ever runs dry. On a first visit the file is still downloading: started
       straight away, the film played a second, ran out of data, and when the
       data caught up Chrome dropped the frames it had missed to get back in
       time - it skipped ahead, which reads as the film playing fast. A
       second visit, from cache, never stalled, so it looked normal. Holding
       on the poster (the necklace, matching the first caption) until a few
       seconds are ready makes the first visit play exactly like the rest.
       The speed itself is pinned to PLAYBACK_RATE too, in case anything
       else set it. */
    const AHEAD = 4; // seconds of film to have ready before playing
    const bufferedAhead = () => {
      const t = video.currentTime;
      for (let i = 0; i < video.buffered.length; i++) {
        if (video.buffered.start(i) <= t + 0.1 && video.buffered.end(i) > t) {
          return video.buffered.end(i) - t;
        }
      }
      return 0;
    };
    /* A browser may stop preloading a paused video short of AHEAD seconds;
       after waiting this long, "enough to play through" is taken as enough,
       so the film can never be held on the poster for good. */
    const MAX_HOLD_MS = 6000;
    let holdingSince = performance.now();
    const ready = () =>
      video.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA &&
      (bufferedAhead() >= AHEAD ||
        performance.now() - holdingSince > MAX_HOLD_MS ||
        (Number.isFinite(video.duration) &&
          video.buffered.length > 0 &&
          video.buffered.end(video.buffered.length - 1) >= video.duration - 0.1));

    /* Not until the intro has resolved; and the very first play is from the
       top, whatever a browser may have done before. */
    let wanted = start;
    if (start && !video.dataset.started) {
      video.dataset.started = "1";
      if (video.currentTime > 0) video.currentTime = 0;
    }
    const tryPlay = () => {
      if (!wanted || !video.paused || !ready()) return;
      video.defaultPlaybackRate = PLAYBACK_RATE;
      video.playbackRate = PLAYBACK_RATE;
      /* Rejected when the browser blocks autoplay (e.g. some data-saver
         modes). The poster stays up, matching the first caption. */
      video.play().catch(() => {});
    };
    let poll = 0;
    const startPolling = () => {
      window.clearInterval(poll);
      poll = window.setInterval(() => {
        tryPlay();
        if (!video.paused) window.clearInterval(poll);
      }, 250);
    };
    /* Ran out of data mid-film: pause here and resume from this same frame
       once there is enough again, instead of letting it skip. */
    const onWaiting = () => {
      if (video.paused) return;
      video.pause();
      holdingSince = performance.now();
      startPolling();
    };

    video.muted = true;
    video.defaultPlaybackRate = PLAYBACK_RATE;
    video.playbackRate = PLAYBACK_RATE;

    const READY_EVENTS = ["progress", "canplay", "canplaythrough", "loadeddata"] as const;
    for (const type of READY_EVENTS) video.addEventListener(type, tryPlay);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("timeupdate", sync);
    /* progress events stop once the browser has the whole file, so a short
       poll covers the last stretch, and stops itself once the film runs. */
    startPolling();
    tryPlay();

    return () => {
      wanted = false;
      window.clearInterval(poll);
      for (const type of READY_EVENTS) video.removeEventListener(type, tryPlay);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("timeupdate", sync);
    };
  }, [onChapter, start]);

  return (
    <video
      ref={ref}
      className="hero-video"
      poster={POSTER_SRC}
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
    >
      <source src={VIDEO_SRC} type="video/mp4" />
    </video>
  );
}

const SERIF = "font-[family-name:var(--font-cormorant)]";

/**
 * The title of the piece on screen and the hero's one call to action,
 * bottom-left. Keyed on the chapter, so each title rises in again when the
 * film moves on to the next piece.
 */
export function HeroCaption({ index }: { index: number }) {
  const chapter = CHAPTERS[index];
  const { tone } = chapter;
  return (
    <div className="hero-slide-caption absolute inset-x-0 bottom-0 z-40 px-edge pb-7 sm:pb-10">
      <div key={index} className="hero-caption-in max-w-2xl">
        <p
          className="text-[11px] font-semibold tracking-[0.4em] uppercase sm:text-xs"
          style={{ color: tone.kicker, textShadow: `0 1px 10px ${tone.glow}` }}
        >
          {chapter.kicker}
        </p>
        <h2
          className={`${SERIF} mt-3 text-4xl leading-[1.05] italic sm:text-6xl lg:text-7xl`}
          style={{ color: tone.title, textShadow: `0 2px 24px ${tone.glow}, 0 1px 3px ${tone.glow}` }}
        >
          {chapter.title}
        </h2>
      </div>
      <div className="mt-7">
        <PillButton href={chapter.href} variant="brand" icon="arrow">
          {chapter.cta ?? "Shop now"}
        </PillButton>
      </div>
    </div>
  );
}
