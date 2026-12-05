"use client";

import { useEffect, useRef } from "react";

/** Rotating 3D "two worlds" globe for the home hero. three.js loads only in the browser, after the page. */
export function HeroGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    // Hidden on small screens: don't download three.js there.
    if (!canvas || canvas.offsetParent === null) return;
    let disposed = false;
    let cleanup = () => {};

    import("./why-vegan/miniGlobe")
      .then(({ createMiniGlobe }) => {
        if (disposed) return;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const g = createMiniGlobe(canvas, { reducedMotion });
        canvas.style.opacity = "1";
        let visible = true;
        const sync = () => g.setActive(visible && !document.hidden);
        const io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          sync();
        });
        io.observe(canvas);
        document.addEventListener("visibilitychange", sync);
        cleanup = () => {
          io.disconnect();
          document.removeEventListener("visibilitychange", sync);
          g.dispose();
        };
      })
      .catch(() => {
        // WebGL not available: the CSS glow behind the canvas stays as a fallback.
      });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000" />;
}
