"use client";

import React, { useEffect, useRef } from "react";

interface ConfettiPiece {
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  vx: number;
  rot: number;
  vrot: number;
  color: string;
  alpha: number;
}

const CONFETTI_COLORS = ["#dcb858", "#FACC15", "#FDE68A", "#E2E8F0", "#F43F5E", "#38BDF8"];

/**
 * Zero-DOM 60fps Pooled 2D Canvas of metallic gold & champagne confetti for New Year Mode.
 */
export function NewYearConfettiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const count = window.innerWidth < 768 ? 28 : 48;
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

    const pieces: ConfettiPiece[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      w: 5 + Math.random() * 5,
      h: 2.5 + Math.random() * 3,
      vy: 0.55 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.45,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.06,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      alpha: 0.4 + Math.random() * 0.45,
    }));

    let rafId = 0;
    let paused = document.hidden;

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused && rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (paused) {
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.rot) * 0.25;
        p.rot += p.vrot;

        if (p.y > height + 14) {
          p.y = -14;
          p.x = Math.random() * width;
        }
        if (p.x < -14) p.x = width + 14;
        if (p.x > width + 14) p.x = -14;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-30"
    />
  );
}
