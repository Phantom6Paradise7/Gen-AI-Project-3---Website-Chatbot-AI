"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Compass, Eye, Sparkles } from "lucide-react";
import { SectorInfo, useCosmic } from "@/context/CosmicContext";

const SECTORS: (SectorInfo & {
  image: string;
  accent: string;
  metrics: { label: string; value: string }[];
})[] = [
  {
    id: "spiral-nexus",
    name: "Spiral Nexus",
    code: "NGC-AE1 · GALAXY I",
    targetMorph: 0,
    image: "/images/galaxy-1.jpg",
    accent: "from-cyan-400/25 via-blue-500/15 to-transparent",
    summary:
      "A four-arm logarithmic spiral galaxy anchored by a high-luminosity cyan-white stellar core and sweeping outer violet dust lanes.",
    prompt:
      "Describe the astrophysics and spiral arm structure of Galaxy I (Spiral Nexus NGC-AE1).",
    metrics: [
      { label: "Diameter", value: "118,000 ly" },
      { label: "Arm Count", value: "4 Logarithmic" },
      { label: "Core Temp", value: "28,400 K" },
    ],
  },
  {
    id: "bipolar-singularity",
    name: "Bipolar Singularity",
    code: "AE-RIFT · GALAXY II",
    targetMorph: 1,
    image: "/images/galaxy-2.jpg",
    accent: "from-violet-500/25 via-blue-500/15 to-transparent",
    summary:
      "A post-collapse bipolar nebula rift radiating opposing electric-blue and violet ionization plumes around a luminous central singularity.",
    prompt:
      "What cosmic forces shape Galaxy II, the Bipolar Singularity (AE-RIFT)?",
    metrics: [
      { label: "Outflow Span", value: "64,200 ly" },
      { label: "Morph State", value: "100% Target" },
      { label: "Ionization", value: "O III / H-α" },
    ],
  },
  {
    id: "quantum-filaments",
    name: "Gravitational Shear",
    code: "PHASE 0.5 · TRANSITION",
    targetMorph: 0.52,
    image: "/images/galaxy-1.jpg",
    accent: "from-blue-400/25 via-cyan-500/15 to-transparent",
    summary:
      "Mid-transformation helical curl wave where 52,000 GPU particles spiral through three-dimensional phase space with chromatic ionization.",
    prompt:
      "Explain the helical curl mathematics and color interpolation happening halfway between Galaxy I and Galaxy II.",
    metrics: [
      { label: "Shear Peak", value: "52% Morph" },
      { label: "Curl Axis", value: "Helical Y-Z" },
      { label: "Shader Pass", value: "Single Draw" },
    ],
  },
  {
    id: "exoplanet-horizon",
    name: "Exoplanet Horizon",
    code: "SECTOR IV · ORBITAL RING",
    targetMorph: 1,
    image: "/images/galaxy-2.jpg",
    accent: "from-cyan-400/20 via-violet-500/20 to-transparent",
    summary:
      "Inclined debris belts and crescent-lit exoplanet clusters orbiting the outer perimeter of the Bipolar Singularity.",
    prompt:
      "Tell me about the Exoplanet Horizon and the debris belt orbiting the Bipolar Singularity.",
    metrics: [
      { label: "Worlds", value: "3 Clustered" },
      { label: "Inclination", value: "50.4°" },
      { label: "Belt Radius", value: "3.1 – 4.5 AU" },
    ],
  },
];

export function UniverseExploration() {
  const { focusSector, askAether, activeSectorId, reducedMotion } = useCosmic();

  return (
    <section
      id="explore"
      className="relative z-10 mx-auto max-w-7xl px-4 py-24 sm:px-8 lg:px-12"
    >
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.6 }}
        className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"
      >
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.28em] text-cyan-300">
            <Compass className="h-3.5 w-3.5" />
            UNIVERSE EXPLORATION
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Navigate Deep-Space Sectors
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-slate-300/85">
          Select any sector to morph the live 3D particle simulation directly to
          that celestial formation, or interrogate Aether for astrophysical
          telemetry.
        </p>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        {SECTORS.map((sector, idx) => {
          const isActive = activeSectorId === sector.id;
          return (
            <motion.article
              key={sector.id}
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: reducedMotion ? 0 : idx * 0.08 }}
              className={`group relative overflow-hidden rounded-3xl border bg-[#060916]/70 p-6 backdrop-blur-2xl transition-all duration-300 ${
                isActive
                  ? "border-cyan-400/60 shadow-[0_0_40px_rgba(34,211,238,0.22)]"
                  : "border-white/10 hover:border-cyan-400/35"
              }`}
            >
              {/* Subtle cosmic backdrop tint */}
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${sector.accent} opacity-60`}
              />

              <div className="relative z-10 flex flex-col gap-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300">
                      {sector.code}
                    </span>
                    <h3 className="mt-1 font-display text-2xl font-bold text-white">
                      {sector.name}
                    </h3>
                  </div>

                  {/* Mini cosmic preview thumbnail */}
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black">
                    <Image
                      src={sector.image}
                      alt={`${sector.name} cosmic formation`}
                      fill
                      sizes="80px"
                      className="object-cover opacity-85 transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-300">
                  {sector.summary}
                </p>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-black/35 p-3">
                  {sector.metrics.map((metric) => (
                    <div key={metric.label}>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        {metric.label}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-white">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => focusSector(sector)}
                    data-testid={`focus-sector-${sector.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-100 transition hover:border-cyan-300 hover:bg-cyan-500/25"
                  >
                    <Eye className="h-3.5 w-3.5 text-cyan-300" />
                    <span>Morph to Sector</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      focusSector(sector);
                      askAether(sector.prompt);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-violet-400/50 hover:bg-violet-500/15 hover:text-white"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                    <span>Ask Aether</span>
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
