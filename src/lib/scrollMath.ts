export interface CoverRect {
  dx: number;
  dy: number;
  dWidth: number;
  dHeight: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Computes normalized [0, 1] scroll progress inside a tall sticky scroll section.
 */
export function computeScrollProgress(
  scrollTopInSection: number,
  sectionHeight: number,
  viewportHeight: number
): number {
  const maxScroll = sectionHeight - viewportHeight;
  if (maxScroll <= 0 || !Number.isFinite(scrollTopInSection)) {
    return 0;
  }

  return clamp(scrollTopInSection / maxScroll, 0, 1);
}

/**
 * Maps normalized [0, 1] scroll progress to a valid frame index in [0, frameCount - 1].
 */
export function progressToFrameIndex(progress: number, frameCount: number): number {
  if (!Number.isFinite(frameCount) || frameCount <= 1) {
    return 0;
  }

  const normalized = Number.isFinite(progress) ? clamp(progress, 0, 1) : 0;
  return Math.round(normalized * (frameCount - 1));
}

/**
 * Resolves the target frame index if loaded, or the nearest loaded frame (preferring earlier on ties).
 * Returns -1 when no frame is loaded.
 */
export function resolveDrawableFrameIndex(
  targetIndex: number,
  loadedMask: ReadonlyArray<boolean>
): number {
  const length = loadedMask.length;
  if (length === 0) {
    return -1;
  }

  const safeTarget = Number.isFinite(targetIndex) ? targetIndex : 0;
  const clampedTarget = clamp(Math.round(safeTarget), 0, length - 1);
  if (loadedMask[clampedTarget]) {
    return clampedTarget;
  }

  for (let offset = 1; offset < length; offset += 1) {
    const earlier = clampedTarget - offset;
    if (earlier >= 0 && loadedMask[earlier]) {
      return earlier;
    }

    const later = clampedTarget + offset;
    if (later < length && loadedMask[later]) {
      return later;
    }
  }

  return -1;
}

/**
 * Computes CSS object-cover equivalent draw coordinates for a 2D canvas.
 */
export function computeCoverRect(
  canvasWidth: number,
  canvasHeight: number,
  imageWidth: number,
  imageHeight: number
): CoverRect {
  if (
    canvasWidth <= 0 ||
    canvasHeight <= 0 ||
    imageWidth <= 0 ||
    imageHeight <= 0 ||
    !Number.isFinite(canvasWidth) ||
    !Number.isFinite(canvasHeight) ||
    !Number.isFinite(imageWidth) ||
    !Number.isFinite(imageHeight)
  ) {
    return { dx: 0, dy: 0, dWidth: 0, dHeight: 0 };
  }

  const canvasAspect = canvasWidth / canvasHeight;
  const imageAspect = imageWidth / imageHeight;

  if (canvasAspect >= imageAspect) {
    const dWidth = canvasWidth;
    const dHeight = Math.max(canvasHeight, canvasWidth / imageAspect);
    return {
      dx: 0,
      dy: (canvasHeight - dHeight) / 2,
      dWidth,
      dHeight,
    };
  }

  const dHeight = canvasHeight;
  const dWidth = Math.max(canvasWidth, canvasHeight * imageAspect);
  return {
    dx: (canvasWidth - dWidth) / 2,
    dy: 0,
    dWidth,
    dHeight,
  };
}

/**
 * Computes smooth [0, 1] opacity for a scroll-synced beat inside [start, end].
 */
export function computeBeatOpacity(
  progress: number,
  start: number,
  end: number,
  fadeWidth = 0.06
): number {
  if (
    !Number.isFinite(progress) ||
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start ||
    progress <= start ||
    progress >= end
  ) {
    return 0;
  }

  if (!Number.isFinite(fadeWidth) || fadeWidth <= 0) {
    return 1;
  }

  const effectiveFade = Math.min(fadeWidth, (end - start) / 2);

  if (progress < start + effectiveFade) {
    return (progress - start) / effectiveFade;
  }

  if (progress > end - effectiveFade) {
    return (end - progress) / effectiveFade;
  }

  return 1;
}
