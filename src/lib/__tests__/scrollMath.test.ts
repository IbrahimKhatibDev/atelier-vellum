import { describe, expect, it } from "vitest";
import {
  computeBeatOpacity,
  computeCoverRect,
  computeScrollProgress,
  progressToFrameIndex,
  resolveDrawableFrameIndex,
} from "@/lib/scrollMath";

describe("computeScrollProgress", () => {
  it("returns 0 when sectionHeight <= viewportHeight", () => {
    expect(computeScrollProgress(100, 800, 800)).toBe(0);
    expect(computeScrollProgress(100, 600, 800)).toBe(0);
  });

  it("clamps negative scroll values to 0 and values above maxScroll to 1", () => {
    expect(computeScrollProgress(-150, 3200, 800)).toBe(0);
    expect(computeScrollProgress(0, 3200, 800)).toBe(0);
    expect(computeScrollProgress(2400, 3200, 800)).toBe(1);
    expect(computeScrollProgress(3000, 3200, 800)).toBe(1);
  });

  it("returns 0.5 at the exact midpoint", () => {
    expect(computeScrollProgress(1200, 3200, 800)).toBe(0.5);
  });
});

describe("progressToFrameIndex", () => {
  it("maps 0 to 0 and 1 to frameCount - 1", () => {
    expect(progressToFrameIndex(0, 96)).toBe(0);
    expect(progressToFrameIndex(1, 96)).toBe(95);
  });

  it("clamps out-of-range progress", () => {
    expect(progressToFrameIndex(-0.25, 96)).toBe(0);
    expect(progressToFrameIndex(1.5, 96)).toBe(95);
  });

  it("handles frameCount <= 1", () => {
    expect(progressToFrameIndex(0.5, 1)).toBe(0);
    expect(progressToFrameIndex(0.8, 0)).toBe(0);
    expect(progressToFrameIndex(0.5, -3)).toBe(0);
  });

  it("interpolates intermediate progress to nearest valid frame index", () => {
    expect(progressToFrameIndex(0.5, 96)).toBe(48);
  });
});

describe("resolveDrawableFrameIndex", () => {
  it("returns targetIndex when that frame is loaded", () => {
    const loaded = [true, false, true, false];
    expect(resolveDrawableFrameIndex(2, loaded)).toBe(2);
  });

  it("falls back to nearest loaded neighbor and prefers earlier frame on ties", () => {
    const loaded = [false, true, false, true, false];
    expect(resolveDrawableFrameIndex(2, loaded)).toBe(1);
    expect(resolveDrawableFrameIndex(4, loaded)).toBe(3);
    expect(resolveDrawableFrameIndex(0, loaded)).toBe(1);
  });

  it("returns -1 when no frames are loaded or mask is empty", () => {
    expect(resolveDrawableFrameIndex(0, [false, false, false])).toBe(-1);
    expect(resolveDrawableFrameIndex(0, [])).toBe(-1);
  });
});

describe("computeCoverRect", () => {
  it("covers a 390x844 portrait viewport with a 1600x900 frame with zero exposed edge and preserved 16:9 aspect", () => {
    const rect = computeCoverRect(390, 844, 1600, 900);

    expect(rect.dx).toBeLessThanOrEqual(0);
    expect(rect.dy).toBeLessThanOrEqual(0);
    expect(rect.dx + rect.dWidth).toBeGreaterThanOrEqual(390);
    expect(rect.dy + rect.dHeight).toBeGreaterThanOrEqual(844);
    expect(rect.dWidth / rect.dHeight).toBeCloseTo(1600 / 900, 5);
  });

  it("covers a 2560x1080 ultrawide viewport with a 1600x900 frame with zero exposed edge and preserved 16:9 aspect", () => {
    const rect = computeCoverRect(2560, 1080, 1600, 900);

    expect(rect.dx).toBeLessThanOrEqual(0);
    expect(rect.dy).toBeLessThanOrEqual(0);
    expect(rect.dx + rect.dWidth).toBeGreaterThanOrEqual(2560);
    expect(rect.dy + rect.dHeight).toBeGreaterThanOrEqual(1080);
    expect(rect.dWidth / rect.dHeight).toBeCloseTo(1600 / 900, 5);
  });

  it("returns an exact fit when aspect ratios match", () => {
    expect(computeCoverRect(1600, 900, 1600, 900)).toEqual({
      dx: 0,
      dy: 0,
      dWidth: 1600,
      dHeight: 900,
    });
  });
});

describe("computeBeatOpacity", () => {
  it("returns 0 outside [start, end]", () => {
    expect(computeBeatOpacity(0.1, 0.25, 0.52, 0.06)).toBe(0);
    expect(computeBeatOpacity(0.25, 0.25, 0.52, 0.06)).toBe(0);
    expect(computeBeatOpacity(0.52, 0.25, 0.52, 0.06)).toBe(0);
    expect(computeBeatOpacity(0.8, 0.25, 0.52, 0.06)).toBe(0);
  });

  it("returns 1 in the middle plateau", () => {
    expect(computeBeatOpacity(0.38, 0.25, 0.52, 0.06)).toBe(1);
    expect(computeBeatOpacity(0.31, 0.25, 0.52, 0.06)).toBeCloseTo(1, 5);
    expect(computeBeatOpacity(0.46, 0.25, 0.52, 0.06)).toBeCloseTo(1, 5);
  });

  it("ramps smoothly within fadeWidth", () => {
    expect(computeBeatOpacity(0.28, 0.25, 0.52, 0.06)).toBeCloseTo(0.5, 5);
    expect(computeBeatOpacity(0.49, 0.25, 0.52, 0.06)).toBeCloseTo(0.5, 5);
  });
});
