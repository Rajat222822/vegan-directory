#!/usr/bin/env node
/**
 * Renders one daily reel from a spec.   node scripts/motion/daily/render-daily.mjs <spec.json> [--format reel|post|both] [--fps 60]
 * Output: out/daily/<slug>/ (reel mp4, post mp4, cover png, caption.txt). Nothing is posted anywhere.
 * Premium look: same engine as the launch film (blur-ins, glass tile, counter, logo build) + a synthesised soundtrack.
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
const specPath = args.find((a) => a.endsWith(".json"));
if (!specPath) throw new Error("usage: render-daily.mjs <spec.json>");
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const fmt = opt("--format", "both"), FPS = +opt("--fps", 60), SUB = +opt("--sub", 2), only = opt("--only", null);
const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
const SIZES = { reel: [1080, 1920], post: [1080, 1350] };
const formats = fmt === "both" ? ["reel", "post"] : [fmt];
const outDir = path.join(root, "out/daily", spec.slug);
fs.mkdirSync(outDir, { recursive: true });
const launchAssets = path.join(here, "../launch/assets");
const browser = await chromium.launch();
for (const f of formats) {
  const [w, h] = SIZES[f];
  const work = fs.mkdtempSync(path.join(outDir, `.work-${f}-`));
  fs.copyFileSync(path.join(here, "daily.html"), path.join(work, "index.html"));
  fs.copyFileSync(path.join(root, "public/logo.png"), path.join(work, "logo.png"));
  fs.copyFileSync(path.join(root, "src/app/icon.png"), path.join(work, "logo-mark.png")); // the real Vegan Duniya logo mark (globe + leaf)
  for (const a of fs.readdirSync(launchAssets)) fs.copyFileSync(path.join(launchAssets, a), path.join(work, a));
  fs.writeFileSync(path.join(work, "spec.js"), `window.SPEC = ${JSON.stringify(spec)};`);
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(pathToFileURL(path.join(work, "index.html")).href + `?w=${w}&h=${h}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  if (errs.length) throw new Error("page errors: " + errs.join("; "));
  const { dur, cues, lock, scenes } = await page.evaluate(() => ({ dur: window.DURATION, cues: window.SFX, lock: window.LOCK, scenes: window.SCENES }));
  const [a, b] = only ? only.split("-").map(Number) : [0, dur];
  const R = FPS * SUB, n0 = Math.round(a * R), n1 = Math.round(b * R);
  for (let n = n0; n < n1; n++) {
    await page.evaluate((t) => window.__seek(t), n / R);
    await page.screenshot({ path: path.join(work, `f${String(n - n0).padStart(5, "0")}.jpg`), type: "jpeg", quality: 93 });
  }
  await page.evaluate((t) => window.__seek(t), dur - 0.4);
  await page.screenshot({ path: path.join(outDir, `cover-${f}.png`) });
  for (const [i, t] of (scenes || []).entries()) { // one still per scene, so the result can be checked by eye
    await page.evaluate((x) => window.__seek(x), t + 1.4);
    await page.screenshot({ path: path.join(outDir, `check-${f}-${i}.png`) });
  }
  await page.close();
  const cueFile = path.join(work, "cues.json"), wav = path.join(outDir, `soundtrack-${f}.wav`);
  fs.writeFileSync(cueFile, JSON.stringify({ duration: dur, lock, scenes, cues }));
  let r = spawnSync("python3", ["-I", path.join(here, "daily-audio.py"), cueFile, wav], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("audio failed");
  const mp4 = path.join(outDir, `${spec.slug}-${f}${only ? "-slice" : ""}.mp4`);
  r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(R), "-i", path.join(work, "f%05d.jpg"),
    "-ss", String(a), "-t", String(b - a), "-i", wav, "-map", "0:v", "-map", "1:a",
    "-vf", SUB > 1 ? `tmix=frames=${SUB},fps=${FPS}` : `fps=${FPS}`,
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-r", String(FPS), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k",
    "-shortest", "-movflags", "+faststart", mp4], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("ffmpeg failed");
  fs.rmSync(work, { recursive: true, force: true });
  fs.rmSync(wav, { force: true });
  console.log(`${f}: ${path.relative(root, mp4)} (${dur.toFixed(1)}s)`);
}
fs.writeFileSync(path.join(outDir, "caption.txt"), `${spec.caption}\n\n${(spec.hashtags || []).map((h) => "#" + h).join(" ")}\n\nSources:\n${(spec.sources || []).join("\n")}\n`);
await browser.close();
