"use client";

import React from "react";
import { ArrowUp, Orbit } from "lucide-react";
import { useCosmic } from "@/context/CosmicContext";

export function Footer() {
  const { webglStatus, reducedMotion, particleCount } = useCosmic();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#020308]/80 px-4 py-10 backdrop-blur-xl sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5 text-white">
            <Orbit className="h-4 w-4 text-cyan-400" />
            <span className="font-display text-sm font-bold tracking-[0.2em]">
              AETHER <span className="text-cyan-400">AI</span>
            </span>
          </div>
          <p className="mt-2 font-mono text-[11px] text-slate-400">
            Next.js · React Three Fiber · GLSL Particle Morphing · Framer
            Motion · Gemini 4
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-400">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
            Renderer:{" "}
            <strong className="text-cyan-300">
              {webglStatus === "fallback" ? "2D Fallback" : "WebGL GPU"}
            </strong>
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
            Particles:{" "}
            <strong className="text-violet-300">
              {particleCount.toLocaleString()}
            </strong>
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
            Motion:{" "}
            <strong className="text-slate-200">
              {reducedMotion ? "Reduced" : "Full"}
            </strong>
          </span>
          <a
            href="#hero"
            aria-label="Back to top"
            className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-cyan-200 transition hover:border-cyan-300"
          >
            <ArrowUp className="h-3 w-3" />
            <span>Top</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
