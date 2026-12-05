import Link from "next/link";

const QUESTIONS = ["Why does a cow give milk?", "What happens to the male calves?", "How is leather linked to dairy?"];

/**
 * Home page hero: a teaser for the /why-vegan story.
 * Pure CSS (no three.js here) so the home page stays fast.
 */
export function WhyVeganHero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-[#070504] text-white">
      <style>{`
        @keyframes wvh-spin { to { transform: rotate(360deg); } }
        @keyframes wvh-breathe { 0%,100% { transform: scale(1); opacity: .85; } 50% { transform: scale(1.06); opacity: 1; } }
        @keyframes wvh-rise { from { opacity: 0; transform: translateY(18px); filter: blur(6px); } to { opacity: 1; transform: none; filter: blur(0); } }
        @keyframes wvh-float { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: .9; } 100% { transform: translateY(-120px); opacity: 0; } }
        .wvh-rise { animation: wvh-rise 1.1s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .wvh-anim, .wvh-rise { animation: none !important; } }
      `}</style>

      {/* background: today's dusk on the left, a green-blue dawn on the right */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_60%,#3b160d_0%,transparent_55%),radial-gradient(ellipse_at_85%_40%,#0b4a46_0%,transparent_55%)]" />
      <div className="absolute inset-0 -z-10 opacity-40 [background-image:radial-gradient(rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />

      <div className="mx-auto grid max-w-page items-center gap-10 px-gutter pb-16 pt-14 sm:pb-24 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="wvh-rise flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/70">
            <span className="inline-flex h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_12px_#fb923c]" />A 3-minute story · best with sound
          </p>
          <h1 id="hero-title" className="wvh-rise mt-5 max-w-3xl font-display text-[2.5rem] font-normal leading-[1.05] text-white sm:text-6xl lg:text-7xl" style={{ animationDelay: "120ms" }}>
            Every glass of milk has a story <span className="bg-gradient-to-r from-orange-300 via-amber-200 to-emerald-300 bg-clip-text italic text-transparent">you were never told.</span>
          </h1>
          <p className="wvh-rise mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg" style={{ animationDelay: "260ms" }}>
            How are milk, meat and leather connected? What does it cost animals, and the planet? Travel through two worlds: the one we live in, and the one we could choose.
          </p>

          <div className="wvh-rise mt-9 flex flex-wrap items-center gap-4" style={{ animationDelay: "400ms" }}>
            <Link
              href="/why-vegan"
              className="group relative inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-orange-300 via-amber-200 to-emerald-300 py-3 pl-3 pr-7 text-sm font-semibold text-black no-underline shadow-[0_0_40px_rgba(251,191,36,0.3)] transition hover:scale-[1.03] hover:shadow-[0_0_60px_rgba(110,231,183,0.45)]"
            >
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-black text-[11px] text-white">
                <span className="wvh-anim absolute inset-0 animate-ping rounded-full bg-black/40" aria-hidden="true" />
                &#9654;
              </span>
              Watch the story: Why vegan?
            </Link>
            <a href="#find" className="text-sm text-white/70 underline-offset-4 transition hover:text-white hover:underline">
              Or browse vegan products &darr;
            </a>
          </div>

          <ul className="wvh-rise mt-10 flex flex-wrap gap-2" style={{ animationDelay: "540ms" }} aria-label="Questions the story answers">
            {QUESTIONS.map((q) => (
              <li key={q}>
                <Link
                  href="/why-vegan"
                  className="inline-block rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-white/75 no-underline backdrop-blur transition hover:border-emerald-300/60 hover:bg-emerald-300/10 hover:text-white"
                >
                  {q}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Two-worlds planet: dusk on one side, dawn on the other */}
        <Link href="/why-vegan" aria-label="Watch the story: Why vegan?" className="group relative mx-auto block aspect-square w-[min(80vw,460px)]">
          <span
            className="wvh-anim absolute inset-[-12%] rounded-full bg-[conic-gradient(from_200deg,rgba(251,146,60,.45),rgba(251,146,60,0)_30%,rgba(110,231,183,0)_55%,rgba(110,231,183,.5)_75%,rgba(56,189,248,.35)_90%,rgba(251,146,60,.45))] blur-2xl"
            style={{ animation: "wvh-spin 18s linear infinite" }}
            aria-hidden="true"
          />
          <span
            className="absolute inset-0 overflow-hidden rounded-full shadow-[inset_-30px_-30px_80px_rgba(0,0,0,.65),0_0_80px_rgba(0,0,0,.6)]"
            aria-hidden="true"
          >
            <span className="absolute inset-0 bg-[linear-gradient(115deg,#2b120b_0%,#5a2414_38%,#8a3a1c_47%,#1d6b6a_53%,#0d5b8f_70%,#063353_100%)]" />
            {/* dotted continents */}
            <span className="wvh-anim absolute inset-0 opacity-70 [background-image:radial-gradient(rgba(255,255,255,.55)_1.2px,transparent_1.4px)] [background-size:9px_9px] [mask-image:radial-gradient(circle_at_30%_35%,black_0_18%,transparent_19%),radial-gradient(circle_at_68%_30%,black_0_14%,transparent_15%),radial-gradient(circle_at_62%_68%,black_0_20%,transparent_21%),radial-gradient(circle_at_25%_72%,black_0_12%,transparent_13%)]" style={{ animation: "wvh-breathe 7s ease-in-out infinite" }} />
            {/* light from the right (the new dawn) */}
            <span className="absolute inset-0 bg-[radial-gradient(circle_at_75%_30%,rgba(255,255,255,.25),transparent_45%)]" />
          </span>
          {/* embers rising on the dark side, sparks on the bright side */}
          {[12, 22, 30, 64, 74, 84].map((left, i) => (
            <span
              key={left}
              className={`wvh-anim absolute bottom-[18%] h-1.5 w-1.5 rounded-full ${i < 3 ? "bg-orange-400 shadow-[0_0_8px_#fb923c]" : "bg-emerald-300 shadow-[0_0_8px_#6ee7b7]"}`}
              style={{ left: `${left}%`, animation: `wvh-float ${4 + (i % 3)}s ease-out ${i * 0.7}s infinite` }}
              aria-hidden="true"
            />
          ))}
          <span className="absolute inset-x-0 -bottom-2 flex justify-between px-6 text-[10px] font-semibold uppercase tracking-[0.3em]" aria-hidden="true">
            <span className="text-orange-300/80">Today</span>
            <span className="text-emerald-300/80">Tomorrow</span>
          </span>
        </Link>
      </div>
    </section>
  );
}
