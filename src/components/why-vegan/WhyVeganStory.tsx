"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { chapters, sources, type Chapter } from "@/content/why-vegan";
import type { GlobeHandle } from "./globe";
import type { Cue, StoryAudio } from "./sound";

type Anime = typeof import("animejs");

const sourceById = new Map(sources.map((s) => [s.id, s]));

function formatStat(v: number, c: NonNullable<Chapter["stat"]>) {
  return `${c.prefix ?? ""}${v.toFixed(c.decimals ?? 0)}${c.suffix}`;
}

/** Which sounds and camera moves accompany each chapter. */
function cuesFor(c: Chapter): { cues: Cue[]; camera?: "shake" | "kick"; flash?: boolean } {
  if (c.world === "turn") return { cues: ["swell"], camera: "kick", flash: true };
  if (c.id === "calf") return { cues: ["whoosh", "heartbeat"] };
  if (c.world === "today" && c.stat) return { cues: ["whoosh", "boom"], camera: "shake" };
  if ((c.world === "vegan" && c.stat) || c.world === "action") return { cues: ["whoosh", "chime"] };
  if (c.world === "intro") return { cues: [] };
  return { cues: ["whoosh"] };
}

const COLD_OPEN = ["Every glass of milk has a story.", "Most of us were never told it.", "In the next few minutes, you'll see two worlds."];

// Fine film grain (SVG noise), no image download.
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.55'/></svg>\")";

const noopSubscribe = () => () => {};

export function WhyVeganStory() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gateRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const barsRef = useRef<HTMLDivElement[]>([]);
  const globeRef = useRef<GlobeHandle | null>(null);
  const audioRef = useRef<StoryAudio | null>(null);
  const animeRef = useRef<Anime | null>(null);
  const reducedRef = useRef(false);

  // true in the browser, false during the server render (no setState-in-effect needed)
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [gate, setGate] = useState(true);
  const [gateReady, setGateReady] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [muted, setMuted] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [glFailed, setGlFailed] = useState(false);

  // ---- mount: globe, scroll progress, anime.js ----
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reducedRef.current = reduced;
    let disposed = false;

    const progressNow = () => {
      const r = wrap.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    };
    const onScroll = () => {
      const p = progressNow();
      const mix = Math.min(1, Math.max(0, (p - 0.44) / 0.2));
      wrap.style.setProperty("--mix", String(mix));
      globeRef.current?.setProgress(p);
      audioRef.current?.setMix(mix);
    };

    import("./globe")
      .then(({ createGlobe }) => {
        if (disposed) return;
        try {
          globeRef.current = createGlobe(canvas, { reducedMotion: reduced });
          onScroll();
        } catch {
          setGlFailed(true);
        }
      })
      .catch(() => setGlFailed(true));

    import("animejs").then((a) => {
      if (!disposed) animeRef.current = a;
    });

    const io = new IntersectionObserver(([e]) => globeRef.current?.setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(wrap);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    // which chapter is centred (progress rail)
    const cards = Array.from(wrap.querySelectorAll<HTMLElement>("[data-chapter]"));
    const spy = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActiveIdx(Number((e.target as HTMLElement).dataset.index));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    cards.forEach((c) => spy.observe(c));

    return () => {
      disposed = true;
      io.disconnect();
      spy.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      globeRef.current?.dispose();
      audioRef.current?.dispose();
      document.documentElement.style.overflow = "";
    };
  }, []);

  // ---- cold open: lock scroll and reveal the title lines one by one ----
  useEffect(() => {
    if (!mounted || !gate) return;
    document.documentElement.style.overflow = "hidden";
    window.scrollTo(0, 0);
    const lines = Array.from(gateRef.current?.querySelectorAll<HTMLElement>("[data-open-line]") ?? []);
    if (reducedRef.current) {
      setGateReady(true);
      return;
    }
    lines.forEach((l) => (l.style.opacity = "0"));
    let cancelled = false;
    import("animejs").then(({ animate, stagger }) => {
      if (cancelled) return;
      animate(lines, {
        opacity: { from: 0, to: 1 },
        filter: { from: "blur(10px)", to: "blur(0px)" },
        letterSpacing: { from: "0.12em", to: "0em" },
        delay: stagger(1300, { start: 300 }),
        duration: 1600,
        ease: "outQuart",
        onComplete: () => setGateReady(true),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [mounted, gate]);

  // ---- reveal a chapter: words, narration, numbers, sound, camera ----
  const revealCard = useCallback((card: HTMLElement) => {
    const a = animeRef.current;
    const ch = chapters[Number(card.dataset.index)];
    const { cues, camera, flash } = cuesFor(ch);
    cues.forEach((c, i) => setTimeout(() => audioRef.current?.cue(c), i * 180));
    if (camera) globeRef.current?.impulse(camera);
    if (!a || reducedRef.current) {
      card.style.opacity = "1";
      return;
    }
    const { animate, stagger, splitText } = a;
    animate(card, { opacity: { from: 0, to: 1 }, y: { from: 70, to: 0 }, scale: { from: 0.97, to: 1 }, duration: 1300, ease: "outExpo" });
    const line = card.querySelector<HTMLElement>("[data-line]");
    if (line) animate(line, { scaleX: { from: 0, to: 1 }, duration: 1000, delay: 200, ease: "outQuart" });
    const label = card.querySelector<HTMLElement>("[data-label]");
    if (label) animate(label, { opacity: { from: 0, to: 1 }, letterSpacing: { from: "0.6em", to: "0.25em" }, duration: 1200, ease: "outQuart" });
    const title = card.querySelector<HTMLElement>("[data-title]");
    if (title && !title.dataset.split) {
      title.dataset.split = "1";
      const { words } = splitText(title, { words: true });
      animate(words, {
        opacity: { from: 0, to: 1 },
        y: { from: "0.6em", to: "0em" },
        filter: { from: "blur(8px)", to: "blur(0px)" },
        delay: stagger(70, { start: 250 }),
        duration: 1000,
        ease: "outQuart",
      });
    }
    // narration: the body appears word by word, like someone telling it
    const body = card.querySelector<HTMLElement>("[data-body]");
    if (body && !body.dataset.split) {
      body.dataset.split = "1";
      const { words } = splitText(body, { words: true });
      animate(words, { opacity: { from: 0, to: 1 }, delay: stagger(38, { start: 700 }), duration: 500, ease: "outQuad" });
    }
    const num = card.querySelector<HTMLElement>("[data-stat]");
    if (num && ch.stat) {
      const stat = ch.stat;
      const counter = { v: 0 };
      animate(counter, {
        v: stat.value,
        duration: 2400,
        delay: 500,
        ease: "outExpo",
        onUpdate: () => {
          num.textContent = formatStat(counter.v, stat);
        },
      });
      animate(num, { scale: { from: 0.8, to: 1 }, opacity: { from: 0, to: 1 }, duration: 1400, delay: 450, ease: "outBack" });
    }
    if (flash && flashRef.current) {
      animate(flashRef.current, { opacity: [0, 0.75, 0], duration: 2200, ease: "inOutSine" });
    }
  }, []);

  // ---- start the film ----
  const begin = useCallback(
    async (withSound: boolean) => {
      if (withSound) {
        const { StoryAudio } = await import("./sound");
        const audio = new StoryAudio();
        audio.start();
        audioRef.current = audio;
        setSoundOn(true);
        audio.setMix(Number(wrapRef.current?.style.getPropertyValue("--mix") || 0));
      }
      const a = animeRef.current;
      const finish = () => {
        setGate(false);
        document.documentElement.style.overflow = "";
      };
      if (a && gateRef.current && !reducedRef.current) {
        a.animate(gateRef.current, { opacity: { to: 0 }, duration: 1400, ease: "inOutQuad", onComplete: finish });
        a.animate(barsRef.current, { scaleY: { from: 2.5, to: 1 }, duration: 1800, ease: "inOutExpo" });
      } else finish();

      // reveal chapters as they come into view
      const wrap = wrapRef.current!;
      const cards = Array.from(wrap.querySelectorAll<HTMLElement>("[data-chapter]"));
      if (!reducedRef.current) cards.forEach((c) => (c.style.opacity = "0"));
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            io.unobserve(e.target);
            revealCard(e.target as HTMLElement);
          }
        },
        { threshold: 0.35 },
      );
      setTimeout(() => cards.forEach((c) => io.observe(c)), reducedRef.current ? 0 : 900);
    },
    [revealCard],
  );

  const toggleMute = () => {
    const a = audioRef.current;
    if (!a) return;
    a.setMuted(!a.isMuted);
    setMuted(a.isMuted);
  };

  const scrollTo = (i: number) => {
    wrapRef.current?.querySelector<HTMLElement>(`[data-index="${i}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div ref={wrapRef} className="relative isolate overflow-clip bg-black text-white" style={{ ["--mix" as string]: 0 }}>
      <h1 className="sr-only">Why vegan: a story of two worlds</h1>
      <style>{`
        @keyframes wv-grain { 0%{transform:translate(0,0)} 25%{transform:translate(-3%,2%)} 50%{transform:translate(2%,-3%)} 75%{transform:translate(-2%,-1%)} 100%{transform:translate(0,0)} }
        @keyframes wv-eq { from{transform:scaleY(.35)} to{transform:scaleY(1)} }
        @media (prefers-reduced-motion: reduce) { .wv-grain, .wv-eq { animation: none !important; } }
      `}</style>

      {/* ===== Stage: worlds, globe, grain, letterbox ===== */}
      <div className="pointer-events-none sticky top-0 -z-10 -mb-[100svh] h-[100svh] overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_65%_35%,#3a1a12_0%,#1a0d0a_45%,#060404_100%)]" />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_65%_35%,#0f6b52_0%,#073a55_45%,#021422_100%)]"
          style={{ opacity: "var(--mix)" }}
        />
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        {glFailed && (
          <div className="absolute right-[10%] top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#8fd16a,#1d6b8f_60%,#06243a)] opacity-80" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/10 to-transparent max-md:bg-gradient-to-t max-md:from-black/75 max-md:via-black/20" />
        <div
          className="wv-grain absolute -inset-[10%] opacity-[0.09] mix-blend-overlay"
          style={{ backgroundImage: GRAIN, animation: "wv-grain 0.6s steps(3) infinite" }}
        />
        <div className="absolute inset-0 shadow-[inset_0_0_180px_60px_rgba(0,0,0,0.85)]" />
        {[0, 1].map((i) => (
          <div
            key={i}
            ref={(el) => {
              if (el) barsRef.current[i] = el;
            }}
            className={`absolute inset-x-0 h-[5.5vh] bg-black ${i === 0 ? "top-0 origin-top" : "bottom-0 origin-bottom"}`}
          />
        ))}
        <div ref={flashRef} className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#e9fff4,#9fe6c9_40%,transparent_75%)] opacity-0" />
      </div>

      {/* ===== Controls ===== */}
      <div className="pointer-events-none sticky top-0 z-20 -mb-[100svh] h-[100svh]">
        <Link
          href="/c/accessories"
          className="pointer-events-auto absolute right-4 top-[calc(5.5vh+0.75rem)] rounded-full border border-white/25 bg-black/40 px-4 py-2 text-xs text-white/85 backdrop-blur transition hover:bg-white hover:text-ink"
        >
          Skip to products &rarr;
        </Link>
        {soundOn && (
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={muted}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            className="pointer-events-auto absolute bottom-[calc(5.5vh+0.75rem)] left-4 flex items-center gap-2 rounded-full border border-white/25 bg-black/40 px-4 py-2 text-xs text-white/85 backdrop-blur transition hover:bg-white/15"
          >
            <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
              {[0, 1, 2, 3].map((b) => (
                <span
                  key={b}
                  className="wv-eq w-[3px] origin-bottom rounded-sm bg-emerald-300"
                  style={{
                    height: muted ? "3px" : `${6 + ((b * 5) % 7)}px`,
                    animation: muted ? "none" : `wv-eq ${0.6 + b * 0.15}s ease-in-out ${b * 0.1}s infinite alternate`,
                  }}
                />
              ))}
            </span>
            {muted ? "Sound off" : "Sound on"}
          </button>
        )}
        <nav aria-label="Story chapters" className="absolute right-5 top-1/2 hidden -translate-y-1/2 lg:block">
          <ol className="pointer-events-auto flex flex-col gap-3">
            {chapters.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => scrollTo(i)}
                  aria-label={`Chapter ${i + 1}: ${c.kicker}`}
                  aria-current={i === activeIdx ? "step" : undefined}
                  className={`group flex items-center justify-end gap-2 text-xs transition ${i === activeIdx ? "text-white" : "text-white/45 hover:text-white/80"}`}
                >
                  <span className="translate-x-2 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100">{c.kicker}</span>
                  <span
                    className={`block h-2 w-2 rounded-full transition-all duration-500 ${i === activeIdx ? "scale-150 shadow-[0_0_12px_currentColor]" : ""} ${
                      c.world === "today" ? "bg-orange-400 text-orange-400" : c.world === "intro" ? "bg-white/70 text-white" : "bg-emerald-300 text-emerald-300"
                    }`}
                  />
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* ===== Chapters ===== */}
      <div className="relative z-10">
        {chapters.map((c, i) => {
          const isTurn = c.world === "turn";
          const isIntro = c.world === "intro";
          const accent = c.world === "today" ? "text-orange-300" : isIntro ? "text-white/70" : "text-emerald-300";
          return (
            <section
              key={c.id}
              data-chapter
              data-index={i}
              aria-labelledby={`ch-${c.id}`}
              className={`flex px-gutter py-[18vh] ${
                isTurn ? "min-h-[140svh] items-center justify-center text-center" : isIntro ? "min-h-[110svh] items-center" : "min-h-[110svh] items-end md:items-center"
              }`}
            >
              <div
                className={
                  isTurn
                    ? "mx-auto max-w-3xl"
                    : isIntro
                      ? "w-full max-w-2xl md:ml-[6vw]"
                      : "w-full max-w-xl rounded-3xl border border-white/10 bg-black/35 p-7 shadow-[0_30px_80px_rgba(0,0,0,0.5)] backdrop-blur-md md:ml-[6vw] md:p-9"
                }
              >
                <p data-label className={`text-[11px] font-semibold uppercase tracking-[0.25em] ${accent}`}>
                  Chapter {String(i + 1).padStart(2, "0")}
                </p>
                <p
                  className={`mt-3 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/70 ${isTurn ? "justify-center" : ""}`}
                >
                  <span
                    data-line
                    className={`inline-block h-px w-10 ${isTurn ? "origin-center" : "origin-left"} ${c.world === "today" ? "bg-orange-400" : "bg-emerald-300"}`}
                  />
                  {c.kicker}
                </p>
                <h2
                  id={`ch-${c.id}`}
                  data-title
                  className={`mt-4 font-display font-normal leading-[1.08] text-white ${isTurn || isIntro ? "text-4xl sm:text-6xl" : "text-3xl sm:text-4xl"}`}
                >
                  {c.title}
                </h2>
                {c.stat && (
                  <div className="mt-6">
                    <p data-stat className={`origin-left font-display text-6xl leading-none sm:text-7xl ${accent}`}>
                      {formatStat(c.stat.value, c.stat)}
                    </p>
                    <p className="mt-2 text-sm text-white/70">{c.stat.caption}</p>
                  </div>
                )}
                <p
                  data-body
                  className={`mt-5 text-base leading-relaxed text-white/85 sm:text-lg ${isTurn ? "mx-auto max-w-xl" : isIntro ? "max-w-xl" : ""}`}
                >
                  {c.body}
                </p>
                {c.sourceIds && (
                  <p className="mt-5 text-xs text-white/55">
                    Source:{" "}
                    {c.sourceIds.map((id, k) => {
                      const s = sourceById.get(id);
                      return s ? (
                        <span key={id}>
                          {k > 0 && " · "}
                          <a
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline decoration-white/30 underline-offset-2 hover:text-white"
                          >
                            {s.short}
                          </a>
                        </span>
                      ) : null;
                    })}
                  </p>
                )}
                {isIntro && (
                  <p className="mt-12 text-sm text-white/60" aria-hidden="true">
                    <span className="inline-block animate-bounce">Scroll &darr;</span>
                  </p>
                )}
                {c.world === "action" && (
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link
                      href="/c/accessories"
                      className="rounded-full bg-gradient-to-r from-emerald-300 to-sky-300 px-6 py-3 text-sm font-semibold text-[#06243a] shadow-lg transition hover:-translate-y-0.5 hover:shadow-emerald-500/30"
                    >
                      Browse animal-free products
                    </Link>
                    <Link href="/how-we-verify" className="rounded-full border border-white/30 px-6 py-3 text-sm text-white transition hover:bg-white/10">
                      How we verify
                    </Link>
                  </div>
                )}
              </div>
            </section>
          );
        })}

        <section aria-labelledby="sources" className="px-gutter pb-[12vh]">
          <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-black/40 p-7 backdrop-blur-md">
            <h2 id="sources" className="font-display text-2xl text-white">
              Sources
            </h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-white/75">
              {sources.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-white/30 underline-offset-2 hover:text-white">
                    {s.label}
                  </a>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-xs text-white/55">
              This page is general information, not medical or nutrition advice. If you change your diet, especially for children, during
              pregnancy or with a health condition, talk to a doctor or dietitian. Sounds are generated in your browser.
            </p>
          </div>
        </section>
      </div>

      {/* ===== Cold open (only after JavaScript runs, so the page still works without it) ===== */}
      {/* Rendered into <body> so it covers the site header too. */}
      {mounted &&
        gate &&
        createPortal(

        <div
          ref={gateRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="wv-open-title"
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black px-6 text-center"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgba(120,40,20,0.35),transparent_60%)]" />
          <div className="relative max-w-2xl">
            <p id="wv-open-title" className="sr-only">
              Why vegan: a story of two worlds
            </p>
            {COLD_OPEN.map((l, i) => (
              <p
                key={l}
                data-open-line
                className={`font-display text-white ${i === 2 ? "mt-8 text-2xl text-white/80 sm:text-3xl" : "mt-3 text-3xl sm:text-5xl"}`}
              >
                {l}
              </p>
            ))}
            <div
              className={`mt-12 flex flex-col items-center gap-3 transition-opacity duration-700 ${gateReady ? "opacity-100" : "pointer-events-none opacity-0"}`}
            >
              <button
                type="button"
                onClick={() => void begin(true)}
                className="group flex items-center gap-3 rounded-full bg-gradient-to-r from-orange-300 via-amber-200 to-emerald-300 px-8 py-4 text-sm font-semibold text-black shadow-[0_0_40px_rgba(251,191,36,0.35)] transition hover:scale-[1.03] hover:shadow-[0_0_60px_rgba(110,231,183,0.5)]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/85 text-[10px] text-white transition group-hover:scale-110">
                  &#9654;
                </span>
                Begin with sound
              </button>
              <button type="button" onClick={() => void begin(false)} className="text-xs text-white/60 underline-offset-4 hover:text-white hover:underline">
                Begin without sound
              </button>
              <p className="mt-2 text-[11px] uppercase tracking-[0.3em] text-white/35">Headphones recommended</p>
            </div>
          </div>
        </div>,
          document.body,
        )}
    </div>
  );
}
