import Link from "next/link";

/**
 * Home page hero: a compact teaser banner for the /why-vegan story.
 * Kept short on purpose so the product search below stays in the first screen.
 * Pure CSS (no three.js here) so the home page stays fast.
 */
export function WhyVeganHero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-[#070504] text-white">
      <style>{`
        @keyframes wvh-spin { to { transform: rotate(360deg); } }
        @keyframes wvh-rise { from { opacity: 0; transform: translateY(12px); filter: blur(5px); } to { opacity: 1; transform: none; filter: blur(0); } }
        @keyframes wvh-float { 0% { transform: translateY(0); opacity: 0; } 20% { opacity: .9; } 100% { transform: translateY(-60px); opacity: 0; } }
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
        <Link href="/why-vegan" aria-label="Watch the story: Why vegan?" className="relative hidden aspect-square w-44 shrink-0 md:block lg:w-52">
          <span
            className="wvh-anim absolute inset-[-14%] rounded-full bg-[conic-gradient(from_200deg,rgba(251,146,60,.45),rgba(251,146,60,0)_30%,rgba(110,231,183,0)_55%,rgba(110,231,183,.5)_75%,rgba(56,189,248,.35)_90%,rgba(251,146,60,.45))] blur-xl"
            style={{ animation: "wvh-spin 18s linear infinite" }}
            aria-hidden="true"
          />
          <span className="absolute inset-0 overflow-hidden rounded-full shadow-[inset_-16px_-16px_40px_rgba(0,0,0,.65)]" aria-hidden="true">
            <span className="absolute inset-0 bg-[linear-gradient(115deg,#2b120b_0%,#5a2414_38%,#8a3a1c_47%,#1d6b6a_53%,#0d5b8f_70%,#063353_100%)]" />
            <span className="absolute inset-0 opacity-70 [background-image:radial-gradient(rgba(255,255,255,.55)_1px,transparent_1.2px)] [background-size:6px_6px] [mask-image:radial-gradient(circle_at_30%_35%,black_0_18%,transparent_19%),radial-gradient(circle_at_68%_30%,black_0_14%,transparent_15%),radial-gradient(circle_at_62%_68%,black_0_20%,transparent_21%),radial-gradient(circle_at_25%_72%,black_0_12%,transparent_13%)]" />
            <span className="absolute inset-0 bg-[radial-gradient(circle_at_75%_30%,rgba(255,255,255,.25),transparent_45%)]" />
          </span>
          {[18, 30, 70, 82].map((left, i) => (
            <span
              key={left}
              className={`wvh-anim absolute bottom-[20%] h-1 w-1 rounded-full ${i < 2 ? "bg-orange-400 shadow-[0_0_6px_#fb923c]" : "bg-emerald-300 shadow-[0_0_6px_#6ee7b7]"}`}
              style={{ left: `${left}%`, animation: `wvh-float ${3.5 + (i % 2)}s ease-out ${i * 0.8}s infinite` }}
              aria-hidden="true"
            />
          ))}
        </Link>
      </div>
    </section>
  );
}
