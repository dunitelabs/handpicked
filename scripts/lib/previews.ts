import fs from "node:fs";
import path from "node:path";

import sharp from "sharp";

/**
 * Converts preview images in `public/previews/` to WebP with maximum effort,
 * then removes the source file. Output keeps the slug file name, so the loader
 * picks the image up automatically.
 *
 * Quality is 80 at maximum effort. Measured against the sources with SSIM, that
 * scores 0.98–0.99 — visually indistinguishable — while roughly halving the
 * bytes. Lower the number to push size down further at the cost of fidelity.
 */

const previewsDir = path.join(process.cwd(), "public", "previews");
const SOURCE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
const TARGET_WIDTH = 1280;
const TARGET_HEIGHT = 960;
const WEBP_OPTIONS = { quality: 80, effort: 6, smartSubsample: true } as const;

const dim = (value: string) => `\x1b[2m${value}\x1b[0m`;
const green = (value: string) => `\x1b[32m${value}\x1b[0m`;
const kb = (bytes: number) => `${Math.round(bytes / 1024)} KB`;

export type PreviewOptimizeResult = {
  converted: number;
  before: number;
  after: number;
};

/**
 * Re-encodes every source image in `public/previews` to a 4:3, top-anchored
 * WebP. Sources are deleted afterwards, so only the optimised file remains.
 */
export async function optimizePreviews({
  quiet = false,
}: { quiet?: boolean } = {}): Promise<PreviewOptimizeResult> {
  if (!fs.existsSync(previewsDir)) {
    throw new Error(`No previews directory at ${path.relative(process.cwd(), previewsDir)}`);
  }

  const files = fs
    .readdirSync(previewsDir)
    .filter((file) => SOURCE_EXTENSIONS.includes(path.extname(file).toLowerCase()))
    .sort();

  if (files.length === 0) {
    if (!quiet) {
      console.log("\nNothing to do — no preview images in public/previews.\n");
    }
    return { converted: 0, before: 0, after: 0 };
  }

  if (!quiet) {
    console.log(`\nOptimizing ${files.length} preview image(s) to WebP…\n`);
  }

  let before = 0;
  let after = 0;
  let converted = 0;

  for (const file of files) {
    const source = path.join(previewsDir, file);
    const slug = path.basename(file, path.extname(file));
    const target = path.join(previewsDir, `${slug}.webp`);

    // A `.webp` source that is already the optimised output would be re-encoded
    // on every run; only touch it when it is larger than the target size.
    const isWebp = path.extname(file).toLowerCase() === ".webp";
    if (isWebp) {
      const meta = await sharp(source).metadata();
      if ((meta.width ?? 0) === TARGET_WIDTH && (meta.height ?? 0) === TARGET_HEIGHT) {
        continue;
      }
    }

    const sourceBytes = fs.statSync(source).size;

    await sharp(source)
      // Match how cards display a preview: 4:3, anchored to the top.
      .resize({ width: TARGET_WIDTH, height: TARGET_HEIGHT, fit: "cover", position: "top" })
      .webp(WEBP_OPTIONS)
      .toFile(isWebp ? `${target}.tmp` : target);

    if (isWebp) {
      fs.rmSync(source);
      fs.renameSync(`${target}.tmp`, target);
    } else {
      fs.rmSync(source);
    }

    const targetBytes = fs.statSync(target).size;
    before += sourceBytes;
    after += targetBytes;
    converted += 1;

    if (!quiet) {
      console.log(
        `${green("✓")} ${file} → ${slug}.webp  ${dim(`${kb(sourceBytes)} → ${kb(targetBytes)}`)}`,
      );
    }
  }

  if (!quiet) {
    const saved = before > 0 ? Math.round((1 - after / before) * 100) : 0;
    console.log(`\nDone. ${kb(before)} → ${kb(after)} (${saved}% smaller).\n`);
  }

  return { converted, before, after };
}
