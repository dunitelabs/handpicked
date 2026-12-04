import fs from "node:fs";
import path from "node:path";

import sharp from "sharp";

/**
 * Converts preview images in `public/previews/` to WebP with maximum effort,
 * then removes the source file. Output keeps the slug file name, so the loader
 * picks the image up automatically.
 *
 * Run it whenever you add or capture a preview:
 *
 *   pnpm previews:optimize
 *
 * Quality is 80 at maximum effort. Measured against the sources with SSIM, that
 * scores 0.98–0.99 — visually indistinguishable — while roughly halving the
 * bytes. Lower the number to push size down further at the cost of fidelity.
 */

const previewsDir = path.join(process.cwd(), "public", "previews");
const SOURCE_EXTENSIONS = [".jpg", ".jpeg", ".png"];
const TARGET_WIDTH = 1280;
const TARGET_HEIGHT = 960;
const WEBP_OPTIONS = { quality: 80, effort: 6, smartSubsample: true } as const;

const dim = (value: string) => `\x1b[2m${value}\x1b[0m`;
const green = (value: string) => `\x1b[32m${value}\x1b[0m`;
const kb = (bytes: number) => `${Math.round(bytes / 1024)} KB`;

async function main() {
  if (!fs.existsSync(previewsDir)) {
    console.error(`No previews directory at ${path.relative(process.cwd(), previewsDir)}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(previewsDir)
    .filter((file) => SOURCE_EXTENSIONS.includes(path.extname(file).toLowerCase()))
    .sort();

  if (files.length === 0) {
    console.log("\nNothing to do — no .jpg, .jpeg, or .png files in public/previews.\n");
    return;
  }

  console.log(`\nOptimizing ${files.length} preview image(s) to WebP…\n`);

  let before = 0;
  let after = 0;

  for (const file of files) {
    const source = path.join(previewsDir, file);
    const slug = path.basename(file, path.extname(file));
    const target = path.join(previewsDir, `${slug}.webp`);
    const sourceBytes = fs.statSync(source).size;

    await sharp(source)
      // Match how cards display a preview: 4:3, anchored to the top.
      .resize({ width: TARGET_WIDTH, height: TARGET_HEIGHT, fit: "cover", position: "top" })
      .webp(WEBP_OPTIONS)
      .toFile(target);

    const targetBytes = fs.statSync(target).size;
    before += sourceBytes;
    after += targetBytes;

    fs.rmSync(source);
    console.log(
      `${green("✓")} ${file} → ${slug}.webp  ${dim(`${kb(sourceBytes)} → ${kb(targetBytes)}`)}`,
    );
  }

  const saved = before > 0 ? Math.round((1 - after / before) * 100) : 0;
  console.log(`\nDone. ${kb(before)} → ${kb(after)} (${saved}% smaller).\n`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
