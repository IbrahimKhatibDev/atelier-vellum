import { readFile } from "node:fs/promises";
import path from "node:path";
import { StorefrontShell } from "@/components/StorefrontShell";

const DEFAULT_FRAME_COUNT = 96;

interface FrameManifest {
  frameCount?: unknown;
}

async function readFrameCount(): Promise<number> {
  const manifestPath = path.join(
    process.cwd(),
    "public",
    "frames",
    "manifest.json"
  );

  try {
    const raw = await readFile(manifestPath, "utf8");
    const parsed = JSON.parse(raw) as FrameManifest;
    if (
      typeof parsed.frameCount === "number" &&
      Number.isFinite(parsed.frameCount) &&
      parsed.frameCount > 0
    ) {
      return Math.floor(parsed.frameCount);
    }
  } catch {
    // Fall back safely if manifest cannot be read or parsed
  }

  return DEFAULT_FRAME_COUNT;
}

export default async function HomePage() {
  const frameCount = await readFrameCount();

  return <StorefrontShell frameCount={frameCount} />;
}
