import type { BlogPost, Motif } from "@/content/blogs";

const TONES: Record<BlogPost["tone"], string> = {
  leaf: "from-emerald-100 via-lime-100 to-lime-200 text-emerald-900",
  sky: "from-sky-100 via-cyan-100 to-emerald-200 text-sky-900",
  rose: "from-rose-100 via-orange-100 to-amber-200 text-rose-900",
  amber: "from-amber-100 via-orange-100 to-orange-200 text-amber-900",
  lime: "from-lime-100 via-amber-100 to-amber-200 text-lime-900",
  stone: "from-stone-100 via-emerald-50 to-emerald-100 text-stone-800",
};

function MotifArt({ motif }: { motif: Motif }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true" {...common}>
      {motif === "leaf" && (
        <>
          <path d="M40 160C40 80 90 30 170 30c0 80-40 130-110 130" />
          <path d="M40 160C80 110 110 80 150 50" />
          <path d="M70 130h30M90 105h30M110 82h25" />
        </>
      )}
      {motif === "globe" && (
        <>
          <circle cx="100" cy="100" r="70" />
          <path d="M30 100h140M100 30c-30 30-30 110 0 140M100 30c30 30 30 110 0 140" />
          <path d="M45 65c35 12 75 12 110 0M45 135c35-12 75-12 110 0" />
        </>
      )}
      {motif === "heart" && (
        <>
          <path d="M100 165C40 120 30 80 55 55c20-18 40-8 45 10 5-18 25-28 45-10 25 25 15 65-45 110Z" />
          <path d="M55 105h25l12-22 18 38 12-16h25" />
        </>
      )}
      {motif === "paw" && (
        <>
          <ellipse cx="100" cy="125" rx="34" ry="28" />
          <ellipse cx="52" cy="90" rx="13" ry="18" />
          <ellipse cx="88" cy="62" rx="13" ry="18" />
          <ellipse cx="124" cy="62" rx="13" ry="18" />
          <ellipse cx="156" cy="90" rx="13" ry="18" />
        </>
      )}
      {motif === "bowl" && (
        <>
          <path d="M30 100h140c0 40-30 65-70 65s-70-25-70-65Z" />
          <path d="M65 165h70M70 80c-8-12 8-18 0-30M100 80c-8-12 8-18 0-30M130 80c-8-12 8-18 0-30" />
        </>
      )}
      {motif === "hanger" && (
        <>
          <path d="M100 70c0-14 18-18 18-34a18 18 0 1 0-36 0" />
          <path d="M100 70 30 140c-8 8-2 20 10 20h120c12 0 18-12 10-20L100 70Z" />
        </>
      )}
    </svg>
  );
}

/** Soft gradient cover with a line illustration and one big number. No photos needed. */
export function BlogCover({ post, size = "card" }: { post: BlogPost; size?: "card" | "hero" }) {
  return (
    <div
      className={`relative isolate flex overflow-hidden bg-gradient-to-br ${TONES[post.tone]} ${
        size === "hero" ? "aspect-[16/9] rounded-card sm:aspect-[21/9]" : "aspect-[4/3] rounded-card"
      }`}
    >
      <div className="absolute -right-6 -top-6 -z-10 h-[85%] w-auto aspect-square opacity-[0.18]">
        <MotifArt motif={post.motif} />
      </div>
      <div className="absolute -bottom-10 -left-10 -z-10 h-40 w-40 rounded-full bg-white/40 blur-2xl" aria-hidden="true" />
      {post.coverStat && (
        <div className="mt-auto p-5 sm:p-7">
          <p className={`font-display leading-none ${size === "hero" ? "text-6xl sm:text-8xl" : "text-5xl"}`}>{post.coverStat.value}</p>
          <p className="mt-2 text-xs uppercase tracking-[0.16em] opacity-70 sm:text-sm">{post.coverStat.label}</p>
        </div>
      )}
    </div>
  );
}
