"use client";

import React, { useEffect, useRef } from "react";
import type { ChristmasSnowIntensity } from "@art-work/types";

interface SnowFlake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  swayAmp: number;
  alpha: number;
  isGold: boolean;
}

interface ChristmasSnowCanvasProps {
  intensity: ChristmasSnowIntensity;
}

/**
 * Zero-DOM Pooled 60fps 2D Canvas Snowfall.
 * Adapts snowflake contrast automatically to Dark & Light themes,
 * pauses when tab is hidden, and respects `prefers-reduced-motion`.
 */
export function ChristmasSnowCanvas({ intensity }: ChristmasSnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const baseCount = intensity === "medium" ? 72 : 44;
    const flakeCount = isMobile ? Math.round(baseCount * 0.6) : baseCount;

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

    // Pre-allocate fixed snowflake pool (Zero-GC during render loop)
    const flakes: SnowFlake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.4 + Math.random() * 2.8,
      vy: 0.45 + Math.random() * 0.95,
      vx: (Math.random() - 0.5) * 0.25,
      phase: Math.random() * Math.PI * 2,
      swayAmp: 0.25 + Math.random() * 0.55,
      alpha: 0.35 + Math.random() * 0.5,
      isGold: Math.random() < 0.2,
    }));

    let rafId = 0;
    let paused = document.hidden;
    let isDark = document.documentElement.classList.contains("dark");

    // Precompute fillStyle strings per theme so the 60fps loop does ZERO DOM reads & ZERO string allocations
    const flakeColors: string[] = new Array(flakes.length);
    const rebuildColors = () => {
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (f.isGold) {
          flakeColors[i] = isDark
            ? `rgba(220, 184, 88, ${(f.alpha * 0.85).toFixed(3)})`
            : `rgba(196, 154, 48, ${(f.alpha * 0.65).toFixed(3)})`;
        } else {
          flakeColors[i] = isDark
            ? `rgba(248, 250, 252, ${(f.alpha * 0.85).toFixed(3)})`
            : `rgba(125, 165, 205, ${(f.alpha * 0.55).toFixed(3)})`;
        }
      }
    };
    rebuildColors();

    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark");
      if (nextDark !== isDark) {
        isDark = nextDark;
        rebuildColors();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const onVisibilityChange = () => {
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

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += 0.012;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * f.swayAmp;

        if (f.y - f.r > height) {
          f.y = -f.r * 2;
          f.x = Math.random() * width;
        }
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = flakeColors[i];
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-30"
    />
  );
}
