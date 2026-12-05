import Link from "next/link";
import { HeroGlobe } from "./HeroGlobe";

/**
 * Home page hero: a compact teaser banner for the /why-vegan story.
 * Kept short on purpose so the product search below stays in the first screen.
 * The 3D globe (three.js) loads only on tablet/desktop, after the page is ready.
 */
export function WhyVeganHero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-[#070504] text-white">
      <style>{`
        @keyframes wvh-rise { from { opacity: 0; transform: translateY(12px); filter: blur(5px); } to { opacity: 1; transform: none; filter: blur(0); } }
        .wvh-rise { animation: wvh-rise 1s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .wvh-anim, .wvh-rise { animation: none !important; } }
      `}</style>

      {/* background: today's dusk on the left, a green-blue dawn on the right */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_10%_80%,#3b160d_0%,transparent_60%),radial-gradient(ellipse_at_90%_30%,#0b4a46_0%,transparent_60%)]" />
      <div className="absolute inset-0 -z-10 opacity-30 [background-image:radial-gradient(rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:36px_36px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      <div className="mx-auto flex max-w-page items-center gap-8 px-gutter py-8 sm:py-10">
        <div className="min-w-0 flex-1">
          <p className="wvh-rise flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-white/65 sm:text-[11px]">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-orange-400 shadow-[0_0_10px_#fb923c]" />A 3-minute story · best with sound
          </p>
          <h1 id="hero-title" className="wvh-rise mt-3 font-display text-[1.75rem] font-normal leading-[1.1] text-white sm:text-4xl lg:text-[2.75rem]" style={{ animationDelay: "100ms" }}>
            Why does the world need to go{" "}
            <span className="bg-gradient-to-r from-orange-300 via-amber-200 to-emerald-300 bg-clip-text italic text-transparent">vegan?</span>
          </h1>
          <p className="wvh-rise mt-3 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base" style={{ animationDelay: "200ms" }}>
            Every glass of milk, every leather bag has a story most of us were never told. See both worlds: the one we live in, and the one we could choose.
          </p>
          <div className="wvh-rise mt-5 flex flex-wrap items-center gap-x-5 gap-y-3" style={{ animationDelay: "300ms" }}>
            <Link
              href="/why-vegan"
              className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-orange-300 via-amber-200 to-emerald-300 py-2 pl-2 pr-5 text-sm font-semibold text-black no-underline shadow-[0_0_30px_rgba(251,191,36,0.25)] transition hover:scale-[1.03] hover:shadow-[0_0_45px_rgba(110,231,183,0.4)]"
            >
              <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-black text-[9px] text-white">
                <span className="wvh-anim absolute inset-0 animate-ping rounded-full bg-black/40" aria-hidden="true" />
                &#9654;
              </span>
              Watch the story
            </Link>
            <span className="hidden text-xs text-white/55 sm:inline">What happens to the calf? How is leather linked to milk?</span>
          </div>
        </div>

        {/* Two-worlds planet: dusk on one side, dawn on the other */}
        {/* Rotating 3D globe: today's world on the left, a vegan world on the right */}
        <Link href="/why-vegan" aria-label="Watch the story: Why vegan?" className="relative -my-6 hidden aspect-square w-60 shrink-0 md:block lg:w-64">
          <span className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle_at_30%_50%,rgba(251,146,60,.35),transparent_60%),radial-gradient(circle_at_70%_50%,rgba(56,189,248,.35),transparent_60%)] blur-2xl" aria-hidden="true" />
          <HeroGlobe />
          <span className="pointer-events-none absolute inset-x-6 bottom-3 flex justify-between text-[9px] font-semibold uppercase tracking-[0.3em]" aria-hidden="true">
            <span className="text-orange-300/70">Today</span>
            <span className="text-emerald-300/70">Vegan</span>
          </span>
        </Link>
      </div>
    </section>
  );
}
