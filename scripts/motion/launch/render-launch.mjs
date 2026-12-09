#!/usr/bin/env node
/**
 * Renders the Vegan Duniya launch film (scripts/motion/launch/launch.html) to MP4.
 *   node scripts/motion/launch/render-launch.mjs [--format reel|post|both] [--fps 30] [--only 0-30]
 * Output: out/motion/launch-film/. Soundtrack (music + SFX) is synthesised by make-audio.py from the
 * cue list the page exports, so every sound lands on its frame. Nothing here is posted anywhere.
 */
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const fmt = opt("--format", "both");
const FPS = +opt("--fps", 60);
const SUB = +opt("--sub", 2); // sub-frames blended per output frame = motion blur
const only = opt("--only", null); // e.g. "9-15" renders a slice for checking
const SIZES = { reel: [1080, 1920], post: [1080, 1350] };
const formats = fmt === "both" ? ["reel", "post"] : [fmt];
const outDir = path.join(root, "out/motion/launch-film");
fs.mkdirSync(outDir, { recursive: true });

// Real product photos (cdn.shopify.com) — downloaded once and cropped 4:5 like the website's cards.
// NOTE: brands have not yet given photo permission; see products.json _note.
const products = JSON.parse(fs.readFileSync(path.join(here, "products.json"), "utf8")).products;
const imgDir = path.join(outDir, "img");
if (!products.every((p) => fs.existsSync(path.join(imgDir, `${p.slug}.jpg`)))) {
  const r = spawnSync("python3", ["-I", path.join(here, "prep-images.py"), path.join(here, "products.json"), imgDir], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("image prep failed");
}

const browser = await chromium.launch();
for (const f of formats) {
  const [w, h] = SIZES[f];
  const work = fs.mkdtempSync(path.join(outDir, `.work-${f}-`));
  fs.copyFileSync(path.join(here, "launch.html"), path.join(work, "index.html"));
  fs.copyFileSync(path.join(root, "public/logo.png"), path.join(work, "logo.png"));
  for (const f2 of fs.readdirSync(path.join(here, "assets"))) fs.copyFileSync(path.join(here, "assets", f2), path.join(work, f2));
  fs.writeFileSync(path.join(work, "products.js"), `window.PRODUCTS = ${JSON.stringify(products)};`);
  fs.cpSync(imgDir, path.join(work, "img"), { recursive: true });
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(path.join(work, "index.html")).href + `?w=${w}&h=${h}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  const dur = await page.evaluate(() => window.DURATION);
  const cues = await page.evaluate(() => window.SFX);
  const [a, b] = only ? only.split("-").map(Number) : [0, dur];
  const R = FPS * SUB, n0 = Math.round(a * R), n1 = Math.round(b * R);
  for (let n = n0; n < n1; n++) {
    await page.evaluate((t) => window.__seek(t), n / R);
    await page.screenshot({ path: path.join(work, `f${String(n - n0).padStart(5, "0")}.jpg`), type: "jpeg", quality: 93 });
  }
  await page.evaluate(() => window.__seek(26.9));
  await page.screenshot({ path: path.join(outDir, `launch-${f}-cover.png`) });
  await page.close();
  const cueFile = path.join(work, "cues.json"), wav = path.join(outDir, "soundtrack.wav");
  fs.writeFileSync(cueFile, JSON.stringify({ duration: dur, cues }));
  if (!fs.existsSync(wav) || f === formats[0]) {
    const r = spawnSync("python3", [path.join(here, "make-audio.py"), cueFile, wav], { stdio: "inherit" });
    if (r.status !== 0) throw new Error("audio failed");
  }
  const mp4 = path.join(outDir, only ? `launch-${f}-slice.mp4` : `launch-${f}.mp4`);
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(R), "-i", path.join(work, "f%05d.jpg"),
    "-ss", String(a), "-t", String(b - a), "-i", wav, "-map", "0:v", "-map", "1:a", "-vf", SUB > 1 ? `tmix=frames=${SUB},fps=${FPS}` : `fps=${FPS}`,
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-r", String(FPS), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k",
    "-shortest", "-movflags", "+faststart", mp4], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("ffmpeg failed");
  fs.rmSync(work, { recursive: true, force: true });
  console.log(`${f}: ${path.relative(root, mp4)}`);
}
await browser.close();
