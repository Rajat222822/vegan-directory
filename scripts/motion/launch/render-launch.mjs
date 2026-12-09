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
const FPS = +opt("--fps", 30);
const only = opt("--only", null); // e.g. "9-15" renders a slice for checking
const SIZES = { reel: [1080, 1920], post: [1080, 1350] };
const formats = fmt === "both" ? ["reel", "post"] : [fmt];
const outDir = path.join(root, "out/motion/launch-film");
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
for (const f of formats) {
  const [w, h] = SIZES[f];
  const work = fs.mkdtempSync(path.join(outDir, `.work-${f}-`));
  fs.copyFileSync(path.join(here, "launch.html"), path.join(work, "index.html"));
  fs.copyFileSync(path.join(root, "public/logo.png"), path.join(work, "logo.png"));
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(path.join(work, "index.html")).href + `?w=${w}&h=${h}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  const dur = await page.evaluate(() => window.DURATION);
  const cues = await page.evaluate(() => window.SFX);
  const [a, b] = only ? only.split("-").map(Number) : [0, dur];
  const n0 = Math.round(a * FPS), n1 = Math.round(b * FPS);
  for (let n = n0; n < n1; n++) {
    await page.evaluate((t) => window.__seek(t), n / FPS);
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
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(work, "f%05d.jpg"),
    "-ss", String(a), "-t", String(b - a), "-i", wav, "-map", "0:v", "-map", "1:a",
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k",
    "-shortest", "-movflags", "+faststart", mp4], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("ffmpeg failed");
  fs.rmSync(work, { recursive: true, force: true });
  console.log(`${f}: ${path.relative(root, mp4)}`);
}
await browser.close();
