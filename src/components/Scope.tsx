import { useEffect, useRef } from "react";
import { fillWaveform, hasActiveAudio } from "../audio/engine";

/**
 * The hero oscilloscope. It idles as a slow synthetic wave and switches to the
 * live analyser output whenever any sound on the page is playing. Rendering is
 * paused while offscreen or when reduced motion is requested.
 */
export function Scope({ className = "h-44 md:h-56" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let visible = true;
    let w = 0;
    let h = 0;
    const buf = new Uint8Array(1024);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduce = motion.matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(performance.now());
    };

    const drawFrame = (timeMs: number) => {
      const t = timeMs / 1000;
      ctx.clearRect(0, 0, w, h);

      // frame ticks
      ctx.strokeStyle = "rgba(236,231,218,0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < 12; i++) {
        const x = Math.round((w * i) / 12) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, i % 3 === 0 ? 10 : 5);
      }
      ctx.moveTo(0, h / 2 + 0.5);
      ctx.lineTo(w, h / 2 + 0.5);
      ctx.stroke();

      const live = hasActiveAudio() && fillWaveform(buf);
      const mid = h / 2;
      const amp = h * 0.36;

      const points: [number, number][] = [];
      const n = Math.max(120, Math.floor(w / 3));
      for (let i = 0; i <= n; i++) {
        const x = (i / n) * w;
        let v = 0;
        if (live) {
          const idx = Math.min(buf.length - 1, Math.floor((i / n) * buf.length));
          v = (buf[idx] - 128) / 128;
          v *= 2.4;
        } else {
          const p = i / n;
          const fade = Math.sin(Math.PI * p);
          const tt = reduce ? 0 : t;
          v =
            (Math.sin(p * 18 + tt * 1.1) * 0.45 +
              Math.sin(p * 7.3 - tt * 0.6) * 0.35 +
              Math.sin(p * 34 + tt * 1.9) * 0.12) *
            fade *
            0.42;
        }
        const y = mid - Math.max(-1.4, Math.min(1.4, v)) * amp;
        points.push([x, y]);
      }

      // soft fill under the curve
      const grad = ctx.createLinearGradient(0, mid - amp, 0, h);
      grad.addColorStop(0, live ? "rgba(215,255,62,0.16)" : "rgba(236,231,218,0.05)");
      grad.addColorStop(1, "rgba(215,255,62,0)");
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // the wave
      ctx.beginPath();
      points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.strokeStyle = live ? "#d7ff3e" : "rgba(236,231,218,0.34)";
      ctx.lineWidth = live ? 1.8 : 1.2;
      ctx.lineJoin = "round";
      ctx.shadowColor = live ? "rgba(215,255,62,0.55)" : "transparent";
      ctx.shadowBlur = live ? 14 : 0;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // glowing head
      const head = points[points.length - 1];
      if (head) {
        ctx.beginPath();
        ctx.arc(head[0] - 2, head[1], live ? 2.6 : 1.8, 0, Math.PI * 2);
        ctx.fillStyle = live ? "#d7ff3e" : "rgba(236,231,218,0.5)";
        ctx.fill();
      }
    };

    const loop = (time: number) => {
      drawFrame(time);
      raf = visible && !reduce ? requestAnimationFrame(loop) : 0;
    };

    const start = () => {
      if (!raf && visible && !reduce) raf = requestAnimationFrame(loop);
    };

    resize();
    start();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          drawFrame(performance.now());
          start();
        } else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: "80px 0px" },
    );
    io.observe(canvas);

    const onMotion = () => {
      reduce = motion.matches;
      if (reduce && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      drawFrame(performance.now());
      start();
    };
    motion.addEventListener("change", onMotion);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className={`block w-full ${className}`} aria-hidden="true" />;
}
