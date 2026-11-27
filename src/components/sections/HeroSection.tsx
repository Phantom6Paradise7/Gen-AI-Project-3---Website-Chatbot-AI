"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  Cpu,
  RotateCcw,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useCosmic } from "@/context/CosmicContext";

export function HeroSection() {
  const {
    morphPercent,
    activeGalaxy,
    morphMode,
    toggleMorph,
    enableScrollSync,
    askAether,
    reducedMotion,
    webglStatus,
    particleCount,
    fps,
  } = useCosmic();

  return (
    <section
      id="hero"
      className="relative z-10 flex min-h-screen flex-col justify-between px-4 pb-8 pt-28 sm:px-8 lg:px-12"
    >
      {/* Top Status Telemetry Bar */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3"
      >
        <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-400/25 bg-[#060916]/65 px-4 py-1.5 backdrop-blur-xl">
          <span
            className={`h-2 w-2 rounded-full ${
              activeGalaxy === 1
                ? "bg-cyan-400 shadow-[0_0_12px_#22d3ee]"
                : "bg-violet-400 shadow-[0_0_12px_#a855f7]"
            }`}
          />
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-200">
            {activeGalaxy === 1
              ? "GALAXY I · SPIRAL NEXUS"
              : "GALAXY II · BIPOLAR RIFT"}
          </span>
          <span className="text-white/20">|</span>
          <span className="font-mono text-[11px] text-cyan-300">
            MORPH {morphPercent}%
          </span>
        </div>

        <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-[#060916]/65 px-4 py-1.5 font-mono text-[11px] text-slate-300 backdrop-blur-xl">
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-cyan-400" />
            {webglStatus === "fallback"
              ? "2D Cosmic Fallback"
              : `${(particleCount / 1000).toFixed(0)}k GPU Particles`}
          </span>
          {webglStatus === "active" && (
            <>
              <span className="text-white/20">·</span>
              <span className="text-violet-300">{fps} FPS</span>
            </>
          )}
        </div>
      </motion.div>

      {/* Center Hero Headline & Primary CTAs */}
      <div className="mx-auto my-auto flex w-full max-w-7xl flex-col items-start py-12">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <p className="mb-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.32em] text-cyan-300/90">
            <span className="h-px w-8 bg-gradient-to-r from-cyan-400 to-transparent" />
            GPU PARTICLE MORPHING · GEMINI 4 INTELLIGENCE
          </p>

          <h1 className="font-display text-4xl font-bold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Where{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              Galaxies Morph
            </span>{" "}
            in Real-Time Space.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300/90 sm:text-lg">
            Witness {particleCount.toLocaleString()} stellar particles and
            volumetric nebula clouds transform seamlessly on the GPU from a
            logarithmic spiral nexus into a bipolar cosmic singularity—guided by{" "}
            <span className="font-medium text-cyan-200">Aether</span>, your
            multi-turn Gemini astrophysics companion.
          </p>

          {/* Primary Action Row */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={toggleMorph}
              data-testid="morph-galaxy-btn"
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full border border-cyan-300/50 bg-gradient-to-r from-cyan-500/25 via-blue-600/35 to-violet-600/35 px-7 py-3.5 text-sm font-bold uppercase tracking-[0.16em] text-white shadow-[0_0_36px_rgba(34,211,238,0.32)] backdrop-blur-xl transition-all hover:scale-[1.02] hover:border-cyan-200 hover:shadow-[0_0_48px_rgba(139,92,246,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Wand2 className="h-4 w-4 text-cyan-300 transition-transform group-hover:rotate-12" />
              <span>MORPH GALAXY</span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                {activeGalaxy === 1 ? "I → II" : "II → I"}
              </span>
            </button>

            <a
              href="#journey"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xl transition hover:border-blue-400/50 hover:bg-white/[0.1]"
            >
              <span>Start Space Journey</span>
              <ArrowDown className="h-4 w-4 text-cyan-300" />
            </a>

            <button
              type="button"
              onClick={() =>
                askAether(
                  "Welcome! Give me a brief tour of Galaxy I and Galaxy II in this observatory."
                )
              }
              className="inline-flex items-center gap-2 rounded-full border border-violet-400/35 bg-violet-500/15 px-6 py-3.5 text-sm font-semibold text-violet-100 backdrop-blur-xl transition hover:border-violet-300/70 hover:bg-violet-500/25"
            >
              <Sparkles className="h-4 w-4 text-violet-300" />
              <span>Ask Aether</span>
            </button>
          </div>

          {/* Sync Mode Indicator */}
          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span className="font-mono uppercase tracking-wider text-slate-300">
              Sync Mode:{" "}
              <span className="text-cyan-300">
                {morphMode === "manual" ? "Manual Override" : "Scroll Coupled"}
              </span>
            </span>
            {morphMode === "manual" && (
              <button
                type="button"
                onClick={enableScrollSync}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-cyan-200 transition hover:border-cyan-400/40"
              >
                <RotateCcw className="h-3 w-3" />
                Resume Scroll Sync
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom Scroll Cue + Morph Progress Bar */}
      <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-4">
        <div className="hidden max-w-xs flex-col gap-1.5 sm:flex">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-slate-400">
            <span>Galaxy I</span>
            <span className="text-cyan-300">{morphPercent}%</span>
            <span>Galaxy II</span>
          </div>
          <div className="h-1.5 w-60 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-[width] duration-150"
              style={{ width: `${morphPercent}%` }}
            />
          </div>
        </div>

        <a
          href="#explore"
          className="ml-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#060916]/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-slate-300 backdrop-blur-lg transition hover:border-cyan-400/40 hover:text-white"
        >
          <span>Scroll to Morph</span>
          <ArrowDown className="h-3.5 w-3.5 text-cyan-400" />
        </a>
      </div>
    </section>
  );
}
