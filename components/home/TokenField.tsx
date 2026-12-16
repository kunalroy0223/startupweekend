"use client";

import { useEffect, useRef } from "react";

const CHARS = "01aiAI{}<>/\\=+*#%&?ideabuildshiplearn".split("");

/**
 * Generative "latent field": a grid of tokens that the cursor (or a finger)
 * disturbs — tokens near it re-sample, brighten and lift, like a model
 * attending to a region. Canvas 2D, ~1 draw per frame, paused off-screen.
 */
export function TokenField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, cols = 0, rows = 0, cell = 22;
    let grid: { c: string; e: number }[] = [];
    const pointer = { x: -999, y: -999, tx: -999, ty: -999 };
    let raf = 0;
    let visible = false;
    let t = 0;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      cell = w < 500 ? 18 : 22;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / cell);
      grid = Array.from({ length: cols * rows }, () => ({ c: CHARS[(Math.random() * CHARS.length) | 0], e: 0 }));
    };

    const draw = (step = 1) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.font = `500 ${cell * 0.62}px ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const follow = 1 - Math.pow(0.88, step);
      const decay = 1 - Math.pow(0.9, step);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;
      t += 0.012 * step;
      for (let y = 0; y < rows; y++) {
        const rowWave = Math.cos(y * 0.3 - t * 1.6);
        for (let x = 0; x < cols; x++) {
          const g = grid[y * cols + x];
          const px = x * cell + cell / 2;
          const py = y * cell + cell / 2;
          const d2 = (px - pointer.x) ** 2 + (py - pointer.y) ** 2;
          const wave = (Math.sin(x * 0.35 + t * 2) + rowWave) * 0.5;
          const near = d2 >= 22500 ? 0 : 1 - Math.sqrt(d2) / 150;
          if (near > 0.2 && Math.random() < near * 0.25) g.c = CHARS[(Math.random() * CHARS.length) | 0];
          g.e += (near - g.e) * decay;
          const a = 0.22 + Math.max(0, wave) * 0.3 + g.e * 0.7;
          ctx.fillStyle = g.e > 0.35 ? `rgba(255,255,255,${Math.min(1, a)})` : `rgba(57,196,99,${a})`;
          ctx.fillText(g.c, px, py - g.e * 6);
        }
      }
    };

    // Limit idle drawing to 30 fps. Keep the wave speed independent of refresh rate.
    let last = 0;
    const loop = (now: number) => {
      const interval = pointer.tx < 0 ? 1000 / 30 : 1000 / 60;
      if (now - last >= interval - 1) {
        draw(Math.min(3, (now - last) * 0.06));
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden && !reduce.matches) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
    };
    const onLeave = () => {
      pointer.tx = -999;
      pointer.ty = -999;
    };

    resize();
    draw();
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
