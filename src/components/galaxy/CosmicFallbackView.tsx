"use client";

import React, { useEffect, useRef } from "react";
import { useCosmic } from "@/context/CosmicContext";

/**
 * Interactive 2D Canvas + Dual-Galaxy Cosmic Fallback when WebGL is disabled,
 * unsupported, or fails initialization. Keeps MORPH GALAXY, scroll sync,
 * and pointer parallax fully functional without crashing.
 */
export function CosmicFallbackView({ onReady }: { onReady: () => void }) {
  const { effectiveMorphRef, pointerRef, reducedMotion, morphPercent } =
    useCosmic();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    onReady();
  }, [onReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const stars = Array.from({ length: 180 }, (_, idx) => ({
      angle: (idx * 137.5 * Math.PI) / 180,
      radius: 0.08 + ((idx * 19) % 100) / 110,
      size: 0.8 + (idx % 4) * 0.55,
      color:
        idx % 3 === 0
          ? "rgba(56,189,248,0.85)"
          : idx % 3 === 1
          ? "rgba(139,92,246,0.85)"
          : "rgba(34,211,238,0.85)",
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let time = 0;
    const render = () => {
      if (!reducedMotion) time += 0.008;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const m = effectiveMorphRef.current;
      const px = pointerRef.current.x * 16 * (reducedMotion ? 0 : 1);
      const py = pointerRef.current.y * 12 * (reducedMotion ? 0 : 1);

      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5 + px;
      const cy = h * 0.5 - py;
      const maxR = Math.min(w, h) * 0.44;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        // Spiral coordinates vs bipolar coordinates
        const a1 = s.angle + time * (1.2 - s.radius * 0.5);
        const x1 = cx + Math.cos(a1) * s.radius * maxR;
        const y1 = cy + Math.sin(a1) * s.radius * maxR * 0.56;

        const side = i % 2 === 0 ? 1 : -1;
        const a2 = side > 0 ? 0.52 : 0.52 + Math.PI;
        const spread = Math.sin(s.angle * 3) * 0.55;
        const x2 = cx + Math.cos(a2 + spread) * s.radius * maxR * 1.15;
        const y2 = cy + Math.sin(a2 + spread) * s.radius * maxR * 0.78;

        const x = x1 + (x2 - x1) * m;
        const y = y1 + (y2 - y1) * m;

        ctx.beginPath();
        ctx.arc(x, y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [effectiveMorphRef, pointerRef, reducedMotion]);

  const opacity2 = Math.min(1, Math.max(0, morphPercent / 100));
  const opacity1 = 1 - opacity2;

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden bg-[#020308]"
      aria-label="Cosmic visual fallback mode"
    >
      {/* Galaxy 1 reference layer */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-300"
        style={{
          backgroundImage: "url('/images/galaxy-1.jpg')",
          opacity: opacity1 * 0.78,
          transform: reducedMotion ? "none" : "scale(1.04)",
        }}
      />
      {/* Galaxy 2 reference layer */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-300"
        style={{
          backgroundImage: "url('/images/galaxy-2.jpg')",
          opacity: opacity2 * 0.82,
          transform: reducedMotion ? "none" : "scale(1.04)",
        }}
      />
      {/* Interactive 2D particle field overlay */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full pointer-events-none"
      />
      {/* Deep space vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,#020308_90%)]" />
    </div>
  );
}
