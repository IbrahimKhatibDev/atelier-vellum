"use client";

import { type MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { HERO_SUITE_PRODUCT } from "@/lib/catalog";
import {
  computeBeatOpacity,
  computeCoverRect,
  computeScrollProgress,
  progressToFrameIndex,
  resolveDrawableFrameIndex,
} from "@/lib/scrollMath";

export interface ScrollUnboxingHeroProps {
  frameCount: number;
  onAddSuite: () => void;
}

const PRELOAD_CONCURRENCY = 6;
const LERP_FACTOR = 0.14;
const SNAP_EPSILON = 0.0005;
const INTERACTIVE_OPACITY_THRESHOLD = 0.15;

const BEAT_INTRO = { start: -0.06, end: 0.24, fade: 0.06 } as const;
const BEAT_PAPER = { start: 0.26, end: 0.54, fade: 0.06 } as const;
const BEAT_HARDWARE = { start: 0.56, end: 0.82, fade: 0.06 } as const;
const BEAT_DOCK = { start: 0.84, end: 1.06, fade: 0.06 } as const;

function getFrameUrl(index: number): string {
  const frameNumber = String(index + 1).padStart(4, "0");
  return `/frames/frame_${frameNumber}.webp`;
}

export function ScrollUnboxingHero({
  frameCount,
  onAddSuite,
}: ScrollUnboxingHeroProps) {
  const safeFrameCount = Math.max(1, Math.floor(frameCount || 1));

  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const beat1Ref = useRef<HTMLDivElement | null>(null);
  const beat1CueRef = useRef<HTMLButtonElement | null>(null);
  const beat2Ref = useRef<HTMLDivElement | null>(null);
  const beat3Ref = useRef<HTMLDivElement | null>(null);
  const beat4Ref = useRef<HTMLDivElement | null>(null);

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);

  const framesRef = useRef<Array<HTMLImageElement | null>>([]);
  const loadedMaskRef = useRef<boolean[]>([]);
  const lastDrawnFrameRef = useRef(-1);
  const lastDrawnWidthRef = useRef(0);
  const lastDrawnHeightRef = useRef(0);

  const beat1ActiveRef = useRef(true);
  const beat4ActiveRef = useRef(false);

  const [loadPercent, setLoadPercent] = useState(0);
  const [isPreloadComplete, setIsPreloadComplete] = useState(false);
  const [isBeat1Active, setIsBeat1Active] = useState(true);
  const [isBeat4Active, setIsBeat4Active] = useState(false);

  const handleScrollCueClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.currentTarget.blur();
      const sectionEl = sectionRef.current;
      const stickyEl = stickyRef.current;
      if (!sectionEl || !stickyEl) {
        return;
      }

      const sectionTop = sectionEl.getBoundingClientRect().top + window.scrollY;
      const travel = Math.max(0, sectionEl.offsetHeight - stickyEl.offsetHeight);
      const destination = sectionTop + travel * 0.36;

      window.scrollTo({
        top: destination,
        behavior: reducedMotionRef.current ? "auto" : "smooth",
      });
    },
    []
  );

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const stickyEl = stickyRef.current;
    const canvasEl = canvasRef.current;
    if (!sectionEl || !stickyEl || !canvasEl) {
      return;
    }

    const ctx = canvasEl.getContext("2d");
    if (!ctx) {
      return;
    }

    let disposed = false;

    framesRef.current = new Array<HTMLImageElement | null>(safeFrameCount).fill(
      null
    );
    loadedMaskRef.current = new Array<boolean>(safeFrameCount).fill(false);
    const requestedMask = new Array<boolean>(safeFrameCount).fill(false);
    const pendingImages = new Set<HTMLImageElement>();
    let settledCount = 0;
    let preloadStarted = false;
    let lastReportedPercent = 0;

    lastDrawnFrameRef.current = -1;
    lastDrawnWidthRef.current = 0;
    lastDrawnHeightRef.current = 0;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mediaQuery.matches;

    const measureTargetProgress = (): number => {
      const sectionRect = sectionEl.getBoundingClientRect();
      const stickyHeight =
        stickyEl.clientHeight || window.innerHeight || sectionRect.height;
      return computeScrollProgress(
        -sectionRect.top,
        sectionRect.height,
        stickyHeight
      );
    };

    const syncCanvasSize = (): boolean => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.max(1, Math.round(canvasEl.clientWidth * dpr));
      const nextHeight = Math.max(1, Math.round(canvasEl.clientHeight * dpr));

      if (canvasEl.width !== nextWidth || canvasEl.height !== nextHeight) {
        canvasEl.width = nextWidth;
        canvasEl.height = nextHeight;
        return true;
      }

      return false;
    };

    const syncOverlays = (progress: number) => {
      const o1 = computeBeatOpacity(
        progress,
        BEAT_INTRO.start,
        BEAT_INTRO.end,
        BEAT_INTRO.fade
      );
      const o2 = computeBeatOpacity(
        progress,
        BEAT_PAPER.start,
        BEAT_PAPER.end,
        BEAT_PAPER.fade
      );
      const o3 = computeBeatOpacity(
        progress,
        BEAT_HARDWARE.start,
        BEAT_HARDWARE.end,
        BEAT_HARDWARE.fade
      );
      const o4 = computeBeatOpacity(
        progress,
        BEAT_DOCK.start,
        BEAT_DOCK.end,
        BEAT_DOCK.fade
      );

      if (beat1Ref.current) {
        beat1Ref.current.style.opacity = o1.toFixed(3);
      }

      const nextBeat1Active = o1 > INTERACTIVE_OPACITY_THRESHOLD;
      if (beat1CueRef.current) {
        beat1CueRef.current.style.pointerEvents = nextBeat1Active
          ? "auto"
          : "none";
      }
      if (nextBeat1Active !== beat1ActiveRef.current) {
        beat1ActiveRef.current = nextBeat1Active;
        setIsBeat1Active(nextBeat1Active);
      }

      if (beat2Ref.current) {
        beat2Ref.current.style.opacity = o2.toFixed(3);
        beat2Ref.current.style.pointerEvents =
          o2 > INTERACTIVE_OPACITY_THRESHOLD ? "auto" : "none";
      }

      if (beat3Ref.current) {
        beat3Ref.current.style.opacity = o3.toFixed(3);
        beat3Ref.current.style.pointerEvents =
          o3 > INTERACTIVE_OPACITY_THRESHOLD ? "auto" : "none";
      }

      const nextBeat4Active = o4 > INTERACTIVE_OPACITY_THRESHOLD;
      if (beat4Ref.current) {
        beat4Ref.current.style.opacity = o4.toFixed(3);
        beat4Ref.current.style.pointerEvents = nextBeat4Active
          ? "auto"
          : "none";
      }
      if (nextBeat4Active !== beat4ActiveRef.current) {
        beat4ActiveRef.current = nextBeat4Active;
        setIsBeat4Active(nextBeat4Active);
      }
    };

    const drawCurrentFrame = (progress: number) => {
      const desiredIndex = reducedMotionRef.current
        ? safeFrameCount - 1
        : progressToFrameIndex(progress, safeFrameCount);
      const drawableIndex = resolveDrawableFrameIndex(
        desiredIndex,
        loadedMaskRef.current
      );

      if (drawableIndex === -1) {
        return;
      }

      const canvasWidth = canvasEl.width;
      const canvasHeight = canvasEl.height;
      if (
        drawableIndex === lastDrawnFrameRef.current &&
        canvasWidth === lastDrawnWidthRef.current &&
        canvasHeight === lastDrawnHeightRef.current
      ) {
        return;
      }

      const img = framesRef.current[drawableIndex];
      if (!img || !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
        return;
      }

      const { dx, dy, dWidth, dHeight } = computeCoverRect(
        canvasWidth,
        canvasHeight,
        img.naturalWidth,
        img.naturalHeight
      );
      if (dWidth <= 0 || dHeight <= 0) {
        return;
      }

      ctx.drawImage(img, dx, dy, dWidth, dHeight);
      lastDrawnFrameRef.current = drawableIndex;
      lastDrawnWidthRef.current = canvasWidth;
      lastDrawnHeightRef.current = canvasHeight;
    };

    const tick = () => {
      rafIdRef.current = null;
      if (disposed) {
        return;
      }

      const target = targetProgressRef.current;
      let current = currentProgressRef.current;

      if (reducedMotionRef.current) {
        current = target;
      } else {
        const delta = target - current;
        if (Math.abs(delta) < SNAP_EPSILON) {
          current = target;
        } else {
          current += delta * LERP_FACTOR;
        }
      }

      currentProgressRef.current = current;
      syncOverlays(current);
      drawCurrentFrame(current);

      if (
        !reducedMotionRef.current &&
        Math.abs(target - current) >= SNAP_EPSILON
      ) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      }
    };

    const scheduleRender = () => {
      if (disposed || rafIdRef.current !== null) {
        return;
      }
      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    const updateLoadProgress = () => {
      if (disposed) {
        return;
      }

      if (reducedMotionRef.current && !preloadStarted) {
        const finalIndex = safeFrameCount - 1;
        if (requestedMask[finalIndex] && settledCount >= 1) {
          lastReportedPercent = 100;
          setLoadPercent(100);
          setIsPreloadComplete(true);
        }
        return;
      }

      const nextPercent = Math.min(
        100,
        Math.round((settledCount / safeFrameCount) * 100)
      );
      if (nextPercent !== lastReportedPercent) {
        lastReportedPercent = nextPercent;
        setLoadPercent(nextPercent);
      }
      if (settledCount >= safeFrameCount) {
        setIsPreloadComplete(true);
      }
    };

    const loadFrame = (index: number): Promise<void> => {
      if (disposed || index < 0 || index >= safeFrameCount) {
        return Promise.resolve();
      }
      if (requestedMask[index]) {
        return Promise.resolve();
      }

      requestedMask[index] = true;

      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = "async";
        pendingImages.add(img);

        const finish = (loaded: boolean) => {
          pendingImages.delete(img);
          img.onload = null;
          img.onerror = null;

          if (disposed) {
            resolve();
            return;
          }

          if (loaded && img.naturalWidth > 0) {
            framesRef.current[index] = img;
            loadedMaskRef.current[index] = true;
            scheduleRender();
          }

          settledCount += 1;
          updateLoadProgress();
          resolve();
        };

        img.onload = () => finish(true);
        img.onerror = () => finish(false);
        img.src = getFrameUrl(index);
      });
    };

    const startRemainingPreload = async () => {
      if (disposed || preloadStarted) {
        return;
      }
      preloadStarted = true;

      const queue: number[] = [];
      for (let i = 0; i < safeFrameCount; i += 1) {
        if (!requestedMask[i]) {
          queue.push(i);
        }
      }

      if (queue.length === 0) {
        updateLoadProgress();
        return;
      }

      const workerCount = Math.min(PRELOAD_CONCURRENCY, queue.length);
      const workers = Array.from({ length: workerCount }, async () => {
        while (!disposed && queue.length > 0) {
          const nextIndex = queue.shift();
          if (nextIndex === undefined) {
            break;
          }
          await loadFrame(nextIndex);
        }
      });

      await Promise.all(workers);
    };

    const handleScroll = () => {
      targetProgressRef.current = measureTargetProgress();
      scheduleRender();
    };

    const handleResize = () => {
      syncCanvasSize();
      targetProgressRef.current = measureTargetProgress();
      scheduleRender();
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      lastDrawnFrameRef.current = -1;

      if (event.matches) {
        void loadFrame(safeFrameCount - 1).then(() => {
          updateLoadProgress();
        });
      } else {
        setIsPreloadComplete(settledCount >= safeFrameCount);
        updateLoadProgress();
        void startRemainingPreload();
      }

      scheduleRender();
    };

    syncCanvasSize();
    const initialProgress = measureTargetProgress();
    targetProgressRef.current = initialProgress;
    currentProgressRef.current = initialProgress;
    syncOverlays(initialProgress);

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleMotionChange);
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(handleMotionChange);
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            handleResize();
          })
        : null;
    resizeObserver?.observe(canvasEl);

    const priorityIndex = reducedMotionRef.current ? safeFrameCount - 1 : 0;
    void loadFrame(priorityIndex).then(() => {
      if (!disposed && !reducedMotionRef.current) {
        void startRemainingPreload();
      }
    });

    return () => {
      disposed = true;

      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);

      if (typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", handleMotionChange);
      } else if (typeof mediaQuery.removeListener === "function") {
        mediaQuery.removeListener(handleMotionChange);
      }

      resizeObserver?.disconnect();

      for (const img of pendingImages) {
        img.onload = null;
        img.onerror = null;
      }
      pendingImages.clear();
    };
  }, [safeFrameCount]);

  return (
    <section
      ref={sectionRef}
      id="suites"
      aria-label="The Pressed Botanical Suite Unboxing"
      className="relative h-[400vh] bg-[#f5f2eb]"
    >
      <div
        ref={stickyRef}
        className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#f5f2eb]"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block h-full w-full"
        />

        {/* Beat 1: Opening linen header + scroll prompt (0.00–0.24) */}
        <div
          ref={beat1Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-between opacity-100"
        >
          <div className="w-full bg-gradient-to-b from-[#f5f2eb]/85 via-[#f5f2eb]/40 to-transparent px-6 pt-20 pb-8 text-center sm:pt-20">
            <div className="mx-auto max-w-4xl">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-[#8b7246] sm:text-xs">
                Sun &amp; Moon · Autumn Press
              </p>
              <h1 className="mt-1.5 font-serif text-3xl font-normal leading-[1.08] tracking-[-0.015em] text-[#2c2420] sm:text-5xl md:text-[3.35rem]">
                Unseal Something Worth Keeping
              </h1>
            </div>
          </div>

          <div className="px-6 pb-6 sm:pb-8">
            <button
              ref={beat1CueRef}
              type="button"
              onClick={handleScrollCueClick}
              tabIndex={isBeat1Active ? 0 : -1}
              aria-hidden={!isBeat1Active}
              className="pointer-events-auto inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#2c2420]/12 bg-[#fbf9f5]/80 px-4 py-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#6b5e57] backdrop-blur-sm transition-colors hover:border-[#2c2420]/25 hover:text-[#2c2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
            >
              <span>Scroll to Unseal</span>
              <span aria-hidden="true" className="text-[#8b7246]">
                ↓
              </span>
            </button>
          </div>
        </div>

        {/* Beat 2: Handmade cotton paper callout (0.26–0.54) */}
        <div
          ref={beat2Ref}
          className="pointer-events-none absolute right-4 bottom-6 left-4 z-10 rounded-2xl border border-[#2c2420]/10 bg-[#fbf9f5]/85 px-6 py-5 opacity-0 shadow-[0_8px_32px_rgba(44,36,32,0.08)] backdrop-blur-md sm:right-auto sm:bottom-10 sm:left-10 sm:max-w-[350px]"
        >
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#8b7246]">
            01 / Handmade Paper
          </p>
          <h2 className="mt-1.5 font-serif text-xl font-normal leading-snug text-[#2c2420] sm:text-2xl">
            300gsm Deckle-Edge Cotton
          </h2>
          <p className="mt-2 font-sans text-xs leading-relaxed text-[#6b5e57] sm:text-sm">
            Mold-made 100% cotton rag sheets hand-torn to an organic edge and
            paired with dusty mauve envelopes.
          </p>
        </div>

        {/* Beat 3: Solid brass & pressed botanicals callout (0.56–0.82) */}
        <div
          ref={beat3Ref}
          className="pointer-events-none absolute right-4 bottom-6 left-4 z-10 rounded-2xl border border-[#2c2420]/10 bg-[#fbf9f5]/85 px-6 py-5 opacity-0 shadow-[0_8px_32px_rgba(44,36,32,0.08)] backdrop-blur-md sm:bottom-10 sm:right-10 sm:left-auto sm:max-w-[350px]"
        >
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#8b7246]">
            02 / Tactile Hardware
          </p>
          <h2 className="mt-1.5 font-serif text-xl font-normal leading-snug text-[#2c2420] sm:text-2xl">
            Solid Brass Seal &amp; Pressed Botanicals
          </h2>
          <p className="mt-2 font-sans text-xs leading-relaxed text-[#6b5e57] sm:text-sm">
            Engraved unlacquered brass sealing tools nestled beside frayed
            habotai silk ribbon and kiln-pressed blooms.
          </p>
        </div>

        {/* Beat 4: Frosted-linen quick-buy dock (0.84–1.00) */}
        <div
          ref={beat4Ref}
          aria-hidden={!isBeat4Active}
          className="pointer-events-none absolute right-4 bottom-6 left-4 z-10 flex max-w-xl flex-col gap-3 rounded-2xl border border-[#2c2420]/12 bg-[#fbf9f5]/90 px-5 py-3.5 opacity-0 shadow-[0_12px_36px_rgba(44,36,32,0.10)] backdrop-blur-md sm:bottom-10 sm:left-1/2 sm:right-auto sm:w-max sm:min-w-[460px] sm:-translate-x-1/2 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:rounded-full sm:py-2.5 sm:pr-3 sm:pl-7"
        >
          <div>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#8b7246]">
              {HERO_SUITE_PRODUCT.subtitle}
            </p>
            <p className="font-serif text-lg font-normal text-[#2c2420] sm:text-xl">
              {HERO_SUITE_PRODUCT.name} · ${HERO_SUITE_PRODUCT.price}
            </p>
          </div>
          <button
            type="button"
            onClick={onAddSuite}
            tabIndex={isBeat4Active ? 0 : -1}
            className="cursor-pointer rounded-full bg-[#2c2420] px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.16em] whitespace-nowrap text-[#fbf9f5] transition-colors hover:bg-[#433731] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbf9f5]"
          >
            Add to Bag
          </button>
        </div>

        {/* Hairline bottom preload progress bar */}
        <div
          role="progressbar"
          aria-label="Loading unboxing sequence"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={loadPercent}
          aria-hidden={isPreloadComplete}
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-[#2c2420]/10 transition-opacity duration-500 ${
            isPreloadComplete ? "opacity-0" : "opacity-100"
          }`}
        >
          <div
            className="h-full bg-[#8b7246] transition-[width] duration-150 ease-out"
            style={{ width: `${loadPercent}%` }}
          />
        </div>
      </div>
    </section>
  );
}

export default ScrollUnboxingHero;
