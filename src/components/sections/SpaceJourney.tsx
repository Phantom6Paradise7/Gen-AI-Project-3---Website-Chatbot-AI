"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Layers, RotateCcw, Sparkles, Wand2 } from "lucide-react";
import { useCosmic } from "@/context/CosmicContext";

const JOURNEY_STAGES = [
  {
    step: "01",
    range: "0% – 25%",
    title: "Galactic Equilibrium",
    subtitle: "Logarithmic Spiral Cohesion",
    description:
      "At uMorph = 0.00, 52,000 star particles lock onto four logarithmic spiral arms around a cyan-white stellar bulge, rotating smoothly in gravitational balance.",
    telemetry: "pos = aPositionA · color = #22D3EE → #3B82F6",
  },
  {
    step: "02",
    range: "25% – 55%",
    title: "Gravitational Shear",
    subtitle: "Helical Curl & Staggered Cascade",
    description:
      "As you scroll deeper, per-particle stagger offsets trigger a cascading orbital vortex. A sinusoidal curl displacement lifts stars out of the galactic plane.",
    telemetry: "arc = sin(t * PI) · swirl = rot2D(1.55 * arc)",
  },
  {
    step: "03",
    range: "55% – 85%",
    title: "Chromatic Inversion",
    subtitle: "GPU Color-Space Recombination",
    description:
      "Electric blue arm stars ionize through cyan-violet plasma before re-condensing along opposing diagonal outflow lobes and an inclined asteroid ring.",
    telemetry: "vColor = mix(aColorA, aColorB, smoothstep(t))",
  },
  {
    step: "04",
    range: "85% – 100%",
    title: "Singularity Horizon",
    subtitle: "Bipolar Rift & Exoplanet Formation",
    description:
      "At uMorph = 1.00, Galaxy II stabilizes: a luminous central singularity flanked by opposing blue and violet nebula wings and three crescent-lit exoplanets.",
    telemetry: "pos = aPositionB · target = AE-RIFT (100%)",
  },
];

export function SpaceJourney() {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    updateScrollProgress,
    morphPercent,
    morphMode,
    activeGalaxy,
    toggleMorph,
    enableScrollSync,
    reducedMotion,
  } = useCosmic();

  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const clamped = Math.max(0, Math.min(1, latest));
    updateScrollProgress(clamped);

    if (clamped < 0.25) setActiveStageIdx(0);
    else if (clamped < 0.55) setActiveStageIdx(1);
    else if (clamped < 0.85) setActiveStageIdx(2);
    else setActiveStageIdx(3);
  });

  // Also ensure initial sync if user loads halfway down
  useEffect(() => {
    const val = scrollYProgress.get();
    if (val > 0) updateScrollProgress(val);
  }, [scrollYProgress, updateScrollProgress]);

  const currentStage = JOURNEY_STAGES[activeStageIdx];

  return (
    <section
      id="journey"
      ref={containerRef}
      className="relative z-10 mx-auto max-w-7xl px-4 py-24 sm:px-8 lg:px-12"
    >
      <div className="mb-12 max-w-2xl">
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.28em] text-violet-300">
          <Layers className="h-3.5 w-3.5" />
          CINEMATIC SPACE JOURNEY
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Scroll-Synchronized GPU Transformation
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-slate-300/85 sm:text-base">
          Scrolling through these four chapters continuously interpolates every
          particle’s 3D coordinates, orbital velocity, and RGB spectrum inside
          the vertex shader—no crossfades, pure GPU geometry morphing.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Sticky HUD Telemetry Console */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-cyan-400/25 bg-[#060916]/75 p-6 shadow-[0_0_50px_rgba(37,99,235,0.18)] backdrop-blur-2xl">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300">
                GPU MORPH TELEMETRY
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
                {morphMode === "scroll" ? "SCROLL-SYNCED" : "MANUAL LOCK"}
              </span>
            </div>

            <div className="mt-5 flex items-baseline justify-between">
              <div>
                <p className="font-mono text-xs text-slate-400">
                  CURRENT FORMATION
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-white">
                  {activeGalaxy === 1
                    ? "Galaxy I · Spiral"
                    : "Galaxy II · Rift"}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-xs text-slate-400">uMorph</p>
                <p className="font-mono text-3xl font-bold text-cyan-300">
                  {(morphPercent / 100).toFixed(2)}
                </p>
              </div>
            </div>

            {/* Live Progress Bar */}
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between font-mono text-[10px] uppercase tracking-widest text-slate-400">
                <span>Spiral Nexus (0.00)</span>
                <span>{morphPercent}%</span>
                <span>Bipolar Rift (1.00)</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10 p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-[width] duration-150"
                  style={{ width: `${morphPercent}%` }}
                />
              </div>
            </div>

            {/* Active Shader Stage Box */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-black/45 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-violet-300">
                  STAGE {currentStage.step} · {currentStage.title}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {currentStage.range}
                </span>
              </div>
              <p className="mt-2 font-mono text-[11px] text-cyan-200/90">
                {currentStage.telemetry}
              </p>
            </div>

            {/* Controls */}
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={toggleMorph}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-cyan-300/45 bg-gradient-to-r from-cyan-500/25 via-blue-600/30 to-violet-600/30 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-white transition hover:border-cyan-200 hover:brightness-110"
              >
                <Wand2 className="h-3.5 w-3.5 text-cyan-300" />
                <span>MORPH GALAXY</span>
              </button>

              {morphMode === "manual" && (
                <button
                  type="button"
                  onClick={enableScrollSync}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Sync Scroll</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Journey Narrative Chapters */}
        <div className="space-y-8 lg:col-span-7">
          {JOURNEY_STAGES.map((stage, idx) => {
            const highlighted = activeStageIdx === idx;
            return (
              <motion.div
                key={stage.step}
                initial={reducedMotion ? false : { opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.5 }}
                className={`rounded-3xl border p-7 backdrop-blur-xl transition-all duration-300 ${
                  highlighted
                    ? "border-cyan-400/50 bg-[#070B1C]/80 shadow-[0_0_36px_rgba(34,211,238,0.16)]"
                    : "border-white/10 bg-[#050814]/55"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                    <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                    CHAPTER {stage.step}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] text-slate-300">
                    {stage.range}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                  {stage.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-violet-300">
                  {stage.subtitle}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {stage.description}
                </p>
                <div className="mt-5 rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 font-mono text-xs text-cyan-200/85">
                  {stage.telemetry}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
