#!/usr/bin/env node
/**
 * Vegan Duniya motion-video renderer (Instagram Reels and feed posts).
 *
 *   node scripts/motion/render.mjs scripts/motion/specs/intro.json --format both
 *
 * Reads a JSON spec, draws each scene in a headless browser, steps the animations frame by frame
 * (deterministic, no real-time capture) and encodes MP4 with ffmpeg. Output: out/motion/<slug>/.
 * Nothing is ever posted. The owner uploads the files to Instagram by hand.
 *
 * Spec: { slug, title, caption, hashtags[], scenes[] }
 *   scene.type: title | stat | point | list | outro
 *   title: { kicker, headline, sub }       headline may use *emphasis*
 *   stat:  { number, label, source }       "source" is REQUIRED: it is shown on screen
 *   point: { headline, sub }
 *   list:  { headline, items[] }           3 to 5 short items
 *   outro: { cta }                         logo and veganduniya.com are added automatically
 *   scene.seconds (optional, default 3.2)
 *
 * Sound: small effects made by scripts/motion/make-sfx.py (generated here, no licences) are mixed in
 * automatically (whoosh on scene changes, pop/tick/thump on text, chime on the end card). Set
 * "sound": false in the spec for a silent video. Add trending music in Instagram itself.
 *
 * No brand photos are used. Only text, our logo and our colours.
 */
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Playwright is not a project dependency; load it from wherever it is installed (global or local).
const { chromium } = createRequire(import.meta.url)("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const FORMATS = {
  reel: { w: 1080, h: 1920, padTop: 260, padBottom: 380 }, // clear of Instagram's top and bottom UI
  post: { w: 1080, h: 1350, padTop: 90, padBottom: 90 }, // 4:5 feed size
};
const FPS = 30;

const args = process.argv.slice(2);
const specPath = args.find((a) => !a.startsWith("--"));
const fmtArg = (args[args.indexOf("--format") + 1] ?? "both").toLowerCase();
if (!specPath) {
  console.error("Usage: node scripts/motion/render.mjs <spec.json> [--format reel|post|both]");
  process.exit(1);
}
const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
const formats = fmtArg === "both" ? ["reel", "post"] : [fmtArg];
for (const f of formats) if (!FORMATS[f]) throw new Error(`Unknown format ${f}`);

// ---- checks that protect the "no invented facts" rule --------------------------------------------
if (!spec.slug || !/^[a-z0-9-]+$/.test(spec.slug)) throw new Error("spec.slug is required (a-z, 0-9, -)");
if (!Array.isArray(spec.scenes) || spec.scenes.length < 2) throw new Error("Need at least 2 scenes");
spec.scenes.forEach((s, i) => {
  if (s.type === "stat" && !String(s.source ?? "").trim()) throw new Error(`Scene ${i + 1}: a stat needs a "source"`);
  if (s.type === "list" && !(s.items?.length >= 2 && s.items.length <= 5)) throw new Error(`Scene ${i + 1}: list needs 2 to 5 items`);
});
if (JSON.stringify(spec).match(/https?:\/\/[^"]*\.(jpe?g|png|webp)/i)) throw new Error("Remote images are not allowed in specs");

// ---- HTML ----------------------------------------------------------------------------------------
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const emph = (s = "") => esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>");

function sceneHtml(s, i, start, dur) {
  const d = (k) => `style="animation-delay:${(start + 0.25 + k * 0.18).toFixed(2)}s"`;
  let inner = "";
  if (s.type === "title") {
    inner = `${s.kicker ? `<p class="kicker in" ${d(0)}>${esc(s.kicker)}</p>` : ""}
      <h1 class="in" ${d(1)}>${emph(s.headline)}</h1>${s.sub ? `<p class="sub in" ${d(2)}>${esc(s.sub)}</p>` : ""}`;
  } else if (s.type === "stat") {
    inner = `<p class="num in" ${d(0)}>${esc(s.number)}</p><h2 class="in" ${d(1)}>${emph(s.label)}</h2>
      <p class="src in" ${d(2)}>Source: ${esc(s.source)}</p>`;
  } else if (s.type === "point") {
    inner = `<h1 class="in" ${d(0)}>${emph(s.headline)}</h1>${s.sub ? `<p class="sub in" ${d(1)}>${esc(s.sub)}</p>` : ""}`;
  } else if (s.type === "list") {
    inner = `<h2 class="in" ${d(0)}>${emph(s.headline)}</h2><ul>${s.items
      .map((t, k) => `<li class="in" ${d(k + 1)}><span></span>${esc(t)}</li>`)
      .join("")}</ul>`;
  } else if (s.type === "outro") {
    inner = `<img class="logo in" ${d(0)} src="logo.png"><h2 class="in" ${d(1)}>${emph(s.cta ?? "Find *vegan* products from Indian brands")}</h2>
      <p class="url in" ${d(2)}>veganduniya.com</p>`;
  } else throw new Error(`Scene ${i + 1}: unknown type ${s.type}`);
  const last = i === spec.scenes.length - 1;
  return `<section class="scene ${s.type}" style="animation-delay:${start}s;animation-duration:${dur}s;${last ? "--keep:1" : ""}" data-last="${last}">${inner}</section>`;
}

function pageHtml(fmt, total) {
  let t = 0;
  const scenes = spec.scenes
    .map((s, i) => {
      const dur = s.seconds ?? 3.2;
      const h = sceneHtml(s, i, t, dur);
      t += dur;
      return h;
    })
    .join("\n");
  const f = FORMATS[fmt];
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  :root{--b50:#f3f5f0;--b100:#e6ebe1;--b200:#cfd9c7;--b500:#6b8a5e;--b600:#4f6e44;--b700:#3e5836;--b800:#2e4229;--ink:#1b1d19;--mute:#5c6058;--surface:#fbfaf6;}
  *{box-sizing:border-box;margin:0}
  html,body{width:${f.w}px;height:${f.h}px;overflow:hidden;background:var(--surface);font-family:"Inter","Inter Display",system-ui,sans-serif;color:var(--ink)}
  .bg{position:absolute;inset:-20%;background:radial-gradient(60% 40% at 20% 15%,var(--b100),transparent 70%),radial-gradient(50% 40% at 85% 85%,var(--b200),transparent 70%);
     animation:drift ${total}s linear both}
  @keyframes drift{from{transform:translate(0,0) scale(1)}to{transform:translate(-4%,3%) scale(1.12)}}
  .bar{position:absolute;left:0;top:0;height:8px;background:var(--b600);width:100%;transform-origin:left;animation:bar ${total}s linear both}
  @keyframes bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .scene{position:absolute;inset:0;padding:${f.padTop}px 90px ${f.padBottom}px;display:flex;flex-direction:column;justify-content:center;gap:34px;
     opacity:0;animation-name:scene;animation-fill-mode:both;animation-timing-function:ease}
  @keyframes scene{0%{opacity:0}7%{opacity:1}90%{opacity:1}100%{opacity:0}}
  .scene[data-last="true"]{animation-name:scenelast}
  @keyframes scenelast{0%{opacity:0}7%{opacity:1}100%{opacity:1}}
  .in{opacity:0;animation:rise .7s cubic-bezier(.2,.8,.2,1) both}
  @keyframes rise{from{opacity:0;transform:translateY(46px)}to{opacity:1;transform:none}}
  h1{font-size:${fmt === "reel" ? 118 : 104}px;line-height:1.04;letter-spacing:-.03em;font-weight:700}
  h2{font-size:${fmt === "reel" ? 84 : 76}px;line-height:1.1;letter-spacing:-.025em;font-weight:650}
  em{font-style:italic;color:var(--b600);font-weight:600}
  .kicker{font-size:34px;letter-spacing:.2em;text-transform:uppercase;color:var(--b700);font-weight:600}
  .sub{font-size:46px;line-height:1.35;color:var(--mute);max-width:90%}
  .num{font-size:${fmt === "reel" ? 300 : 250}px;line-height:.95;letter-spacing:-.05em;font-weight:800;color:var(--b700)}
  .src{font-size:30px;line-height:1.4;color:var(--mute);border-top:2px solid var(--b200);padding-top:22px}
  ul{list-style:none;padding:0;display:flex;flex-direction:column;gap:30px}
  li{font-size:54px;line-height:1.2;display:flex;gap:28px;align-items:flex-start;font-weight:550}
  li span{flex:none;width:26px;height:26px;border-radius:50%;background:var(--b600);margin-top:20px}
  .outro{align-items:flex-start}
  .logo{height:150px;width:auto;align-self:flex-start;margin-bottom:20px}
  .url{font-size:52px;font-weight:700;color:var(--b700);background:var(--b100);padding:18px 38px;border-radius:999px;align-self:flex-start}
  </style></head><body><div class="bg"></div><div class="bar"></div>${scenes}</body></html>`;
}

// ---- sound ---------------------------------------------------------------------------------------
function soundEvents() {
  const ev = [{ file: "riser", at: 0 }];
  let t = 0;
  spec.scenes.forEach((s, i) => {
    const at = (k) => t + 0.25 + k * 0.18; // same timing as the on-screen text
    if (i > 0) ev.push({ file: "whoosh", at: Math.max(0, t - 0.05) });
    if (s.type === "stat") ev.push({ file: "thump", at: at(0) });
    else if (s.type === "list") s.items.forEach((_, k) => ev.push({ file: "tick", at: at(k + 1) }));
    else if (s.type === "outro") ev.push({ file: "chime", at: at(2) });
    else ev.push({ file: "pop", at: at(s.type === "title" && s.kicker ? 1 : 0) });
    t += s.seconds ?? 3.2;
  });
  return ev;
}

// ---- render --------------------------------------------------------------------------------------
const total = spec.scenes.reduce((n, s) => n + (s.seconds ?? 3.2), 0);
const outDir = path.join(root, "out", "motion", spec.slug);
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();

for (const fmt of formats) {
  const f = FORMATS[fmt];
  const work = fs.mkdtempSync(path.join(outDir, `.work-${fmt}-`));
  fs.copyFileSync(path.join(root, "public/logo.png"), path.join(work, "logo.png"));
  const htmlFile = path.join(work, "index.html");
  fs.writeFileSync(htmlFile, pageHtml(fmt, total));
  const page = await browser.newPage({ viewport: { width: f.w, height: f.h }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(htmlFile).href);
  await page.evaluate(() => document.fonts.ready);
  const frames = Math.round(total * FPS);
  for (let n = 0; n < frames; n++) {
    await page.evaluate((ms) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; }), (n / FPS) * 1000);
    await page.screenshot({ path: path.join(work, `f${String(n).padStart(5, "0")}.jpg`), type: "jpeg", quality: 92 });
  }
  // cover image: the first scene once its text has settled
  await page.evaluate((ms) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; }), 1600);
  await page.screenshot({ path: path.join(outDir, `${spec.slug}-${fmt}-cover.png`) });
  await page.close();
  const mp4 = path.join(outDir, `${spec.slug}-${fmt}.mp4`);
  const ev = spec.sound === false ? [] : soundEvents();
  const audioIn = ev.length
    ? ev.flatMap((e) => ["-i", path.join(here, "sfx", `${e.file}.wav`)])
    : ["-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo"];
  const filter = ev.length
    ? ["-filter_complex",
        ev.map((e, k) => `[${k + 1}:a]adelay=${Math.round(e.at * 1000)}:all=1[a${k}]`).join(";") + ";" +
        ev.map((_, k) => `[a${k}]`).join("") + `amix=inputs=${ev.length}:normalize=0:dropout_transition=0,volume=0.9,apad,atrim=0:${total},afade=t=out:st=${total - 0.6}:d=0.6[aout]`,
       "-map", "0:v", "-map", "[aout]"]
    : [];
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(work, "f%05d.jpg"),
    ...audioIn, ...filter, "-shortest", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", mp4], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("ffmpeg failed");
  fs.rmSync(work, { recursive: true, force: true });
  console.log(`${fmt}: ${path.relative(root, mp4)} (${total.toFixed(1)}s, ${f.w}x${f.h})`);
}
await browser.close();

const tags = (spec.hashtags ?? []).map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ");
const sources = spec.scenes.filter((s) => s.source).map((s) => `- ${s.source}`).join("\n");
fs.writeFileSync(path.join(outDir, "caption.txt"),
  `${spec.caption ?? ""}\n\n${tags}\n\n---\nFor the owner (not for Instagram):\nSources used on screen:\n${sources || "- none"}\n`);
console.log(`caption: out/motion/${spec.slug}/caption.txt`);
