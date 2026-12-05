"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { chapters, sources, type Chapter } from "@/content/why-vegan";
import type { GlobeHandle } from "./globe";

const sourceById = new Map(sources.map((s) => [s.id, s]));

function formatStat(v: number, c: NonNullable<Chapter["stat"]>) {
  return `${c.prefix ?? ""}${v.toFixed(c.decimals ?? 0)}${c.suffix}`;
}

const worldLabel: Record<Chapter["world"], string> = {
  intro: "Start",
  today: "Today",
  turn: "The turn",
  vegan: "Vegan world",
  action: "Your choice",
};

export function WhyVeganStory() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [glFailed, setGlFailed] = useState(false);

  // ---- three.js globe + scroll progress ----
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let globe: GlobeHandle | null = null;
    let disposed = false;

    const progressNow = () => {
      const r = wrap.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    };
    const onScroll = () => {
      const p = progressNow();
      wrap.style.setProperty("--mix", String(Math.min(1, Math.max(0, (p - 0.44) / 0.2))));
      globe?.setProgress(p);
    };

    import("./globe")
      .then(({ createGlobe }) => {
        if (disposed) return;
        try {
          globe = createGlobe(canvas, { reducedMotion: reduced });
          onScroll();
        } catch {
          setGlFailed(true);
        }
      })
      .catch(() => setGlFailed(true));

    // pause rendering when the story is off-screen
    const io = new IntersectionObserver(([e]) => globe?.setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(wrap);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      disposed = true;
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      globe?.dispose();
    };
  }, []);

  // ---- anime.js reveals, word-by-word titles and counting numbers ----
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = Array.from(wrap.querySelectorAll<HTMLElement>("[data-chapter]"));

    // which chapter is in view (for the progress rail)
    const spy = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveIdx(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    cards.forEach((c) => spy.observe(c));
    if (reduced) return () => spy.disconnect();

    let cancelled = false;
    let io: IntersectionObserver | null = null;
    cards.forEach((c) => c.style.setProperty("opacity", "0"));

    import("animejs").then(({ animate, stagger, splitText }) => {
      if (cancelled) return;
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            const card = e.target as HTMLElement;
            io?.unobserve(card);
            animate(card, { opacity: { from: 0, to: 1 }, y: { from: 56, to: 0 }, duration: 1100, ease: "outExpo" });
            const line = card.querySelector<HTMLElement>("[data-line]");
            if (line) animate(line, { scaleX: { from: 0, to: 1 }, duration: 900, delay: 150, ease: "outQuart" });
            const title = card.querySelector<HTMLElement>("[data-title]");
            if (title && !title.dataset.split) {
              title.dataset.split = "1";
              const { words } = splitText(title, { words: true });
              animate(words, {
                opacity: { from: 0, to: 1 },
                y: { from: "0.55em", to: "0em" },
                filter: { from: "blur(6px)", to: "blur(0px)" },
                delay: stagger(55, { start: 120 }),
                duration: 900,
                ease: "outQuart",
              });
            }
            const num = card.querySelector<HTMLElement>("[data-stat]");
            if (num) {
              const ch = chapters[Number(card.dataset.index)];
              const stat = ch.stat!;
              const counter = { v: 0 };
              animate(counter, {
                v: stat.value,
                duration: 2000,
                delay: 300,
                ease: "outExpo",
                onUpdate: () => {
                  num.textContent = formatStat(counter.v, stat);
                },
              });
            }
          }
        },
        { threshold: 0.3 },
      );
      cards.forEach((c) => io!.observe(c));
    });

    return () => {
      cancelled = true;
      spy.disconnect();
      io?.disconnect();
    };
  }, []);

  const scrollTo = (i: number) => {
    const el = wrapRef.current?.querySelector<HTMLElement>(`[data-index="${i}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div
      ref={wrapRef}
      className="relative isolate overflow-clip text-white"
      style={{ ["--mix" as string]: 0 }}
    >
      {/* Two background worlds, cross-faded by --mix */}
      <div className="pointer-events-none sticky top-0 -z-10 -mb-[100svh] h-[100svh]" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,#3a1a12_0%,#1a0d0a_45%,#0b0706_100%)]" />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,#0e5a4a_0%,#06324a_45%,#021422_100%)]"
          style={{ opacity: "var(--mix)" }}
        />
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        {glFailed && (
          <div className="absolute right-[10%] top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#8fd16a,#1d6b8f_60%,#06243a)] opacity-80" />
        )}
        {/* soft vignette so text stays readable */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent max-md:bg-gradient-to-t max-md:from-black/70 max-md:via-black/20" />
      </div>

      {/* Progress rail */}
      <nav
        aria-label="Story progress"
        className="pointer-events-none sticky top-0 z-20 -mb-[100svh] hidden h-[100svh] items-center justify-end pr-5 lg:flex"
      >
        <ol className="pointer-events-auto flex flex-col gap-3">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => scrollTo(i)}
                aria-label={`${worldLabel[c.world]}: ${c.kicker}`}
                aria-current={i === activeIdx ? "step" : undefined}
                className={`group flex items-center justify-end gap-2 text-xs transition ${i === activeIdx ? "text-white" : "text-white/45 hover:text-white/80"}`}
              >
                <span className="pointer-events-none translate-x-2 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100">
                  {c.kicker}
                </span>
                <span
                  className={`block h-2 w-2 rounded-full transition-all duration-300 ${i === activeIdx ? "scale-150" : ""} ${
                    c.world === "today" ? "bg-orange-400" : c.world === "intro" ? "bg-white/70" : "bg-emerald-300"
                  }`}
                />
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {/* Skip link for shoppers */}
      <div className="pointer-events-none sticky top-28 z-20 -mb-12 flex h-12 items-start justify-end px-4 md:top-20">
        <Link
          href="/c/accessories"
          className="pointer-events-auto rounded-full border border-white/25 bg-black/30 px-4 py-2 text-xs text-white/85 backdrop-blur transition hover:bg-white hover:text-ink"
        >
          Skip to products &rarr;
        </Link>
      </div>

      {/* Chapters */}
      <div className="relative z-10">
        {chapters.map((c, i) => {
          const isTurn = c.world === "turn";
          const isIntro = c.world === "intro";
          return (
            <section
              key={c.id}
              data-chapter
              data-index={i}
              aria-labelledby={`ch-${c.id}`}
              className={`flex min-h-[100svh] px-gutter py-24 ${
                isTurn || isIntro ? "items-center" : "items-end md:items-center"
              }`}
            >
              <div
                className={
                  isTurn || isIntro
                    ? "w-full max-w-2xl md:ml-[6vw]"
                    : "w-full max-w-xl rounded-3xl border border-white/10 bg-black/30 p-7 shadow-2xl backdrop-blur-md md:ml-[6vw] md:p-9"
                }
              >
                <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/70">
                  <span
                    data-line
                    className={`inline-block h-px w-10 origin-left ${c.world === "today" ? "bg-orange-400" : "bg-emerald-300"}`}
                  />
                  {c.kicker}
                </p>
                <h2
                  id={`ch-${c.id}`}
                  data-title
                  className={`mt-4 font-display font-normal leading-[1.1] text-white ${isIntro || isTurn ? "text-4xl sm:text-6xl" : "text-3xl sm:text-4xl"}`}
                >
                  {c.title}
                </h2>
                {c.stat && (
                  <div className="mt-6">
                    <p
                      data-stat
                      className={`font-display text-6xl leading-none sm:text-7xl ${c.world === "today" ? "text-orange-300" : "text-emerald-300"}`}
                    >
                      {formatStat(c.stat.value, c.stat)}
                    </p>
                    <p className="mt-2 text-sm text-white/70">{c.stat.caption}</p>
                  </div>
                )}
                <p className={`mt-5 text-base leading-relaxed text-white/85 sm:text-lg ${isIntro || isTurn ? "max-w-xl" : ""}`}>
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
                          <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-white/30 underline-offset-2 hover:text-white">
                            {s.short}
                          </a>
                        </span>
                      ) : null;
                    })}
                  </p>
                )}
                {isIntro && (
                  <p className="mt-12 animate-bounce text-sm text-white/60" aria-hidden="true">
                    Scroll &darr;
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
                    <Link
                      href="/how-we-verify"
                      className="rounded-full border border-white/30 px-6 py-3 text-sm text-white transition hover:bg-white/10"
                    >
                      How we verify
                    </Link>
                  </div>
                )}
              </div>
            </section>
          );
        })}

        {/* Sources */}
        <section aria-labelledby="sources" className="px-gutter pb-24">
          <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-black/35 p-7 backdrop-blur-md">
            <h2 id="sources" className="font-display text-2xl">Sources</h2>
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
              This page is general information, not medical or nutrition advice. If you change your diet, especially for
              children, during pregnancy or with a health condition, talk to a doctor or dietitian.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
