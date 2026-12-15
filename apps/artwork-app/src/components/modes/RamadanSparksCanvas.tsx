"use client";

import React, { useEffect, useRef } from "react";

interface GoldenSpark {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
  alpha: number;
}

/**
 * Zero-DOM 60fps Canvas of warm ascending golden lantern embers & twinkling starlight for Ramadan Mode.
 */
export function RamadanSparksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const count = window.innerWidth < 768 ? 24 : 42;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const sparks: GoldenSpark[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.4,
      vy: 0.25 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    let rafId = 0;
    let paused = document.hidden;

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused && rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    let isDark = document.documentElement.classList.contains("dark");
    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains("dark");
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const tick = () => {
      if (paused) {
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = isDark ? "#f5c860" : "#c49120";
      const themeAlpha = isDark ? 0.9 : 0.65;

      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.phase += 0.02;
        s.y -= s.vy;
        s.x += Math.sin(s.phase) * 0.28;

        if (s.y + s.r < 0) {
          s.y = height + s.r * 2;
          s.x = Math.random() * width;
        }

        const twinkle = 0.55 + 0.45 * Math.sin(s.phase * 1.7);
        ctx.globalAlpha = s.alpha * twinkle * themeAlpha;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      {/* Subtle Ambient Golden Crescent Backdrop Watermark */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none overflow-hidden select-none z-[15]"
      >
        <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-b from-amber-400/12 via-transparent to-transparent dark:from-amber-400/10" />
        <svg
          viewBox="0 0 180 180"
          className="hidden sm:block absolute top-28 right-8 w-32 h-32 opacity-[0.14] dark:opacity-[0.18]"
        >
          <path
            d="M108 26 A58 58 0 1 0 152 122 A45 45 0 1 1 108 26 Z"
            fill="#dcb858"
          />
          <polygon
            points="132,48 136,59 148,59 138,66 142,78 132,71 122,78 126,66 116,59 128,59"
            fill="#f59e0b"
          />
        </svg>
      </div>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-30"
      />
    </>
  );
}
