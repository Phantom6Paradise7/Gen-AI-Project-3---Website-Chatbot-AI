"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Bot,
  BrainCircuit,
  MessageSquareCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useCosmic } from "@/context/CosmicContext";

const AI_CAPABILITIES = [
  {
    icon: BrainCircuit,
    title: "Multi-Turn Gemini Memory",
    description:
      "Powered by Gemini 4 Hydrogen with stateful interaction chaining so follow-up cosmic questions preserve full context.",
  },
  {
    icon: MessageSquareCode,
    title: "Live Observatory Telemetry",
    description:
      "Aether reads your active galaxy phase, GPU morph percentage, and selected cosmic sector in real time.",
  },
  {
    icon: ShieldCheck,
    title: "Zero-Exposure Key Architecture",
    description:
      "All inference streams through a secure Next.js API route while GEMINI_API_KEY remains strictly server-side.",
  },
];

const QUICK_TOPICS = [
  "Compare the stellar cores of Galaxy I and Galaxy II",
  "How does smoothstep stagger prevent particle collisions?",
  "What conditions form exoplanets near a bipolar nebula?",
];

export function AIIntroSection() {
  const { askAether, setChatOpen, reducedMotion } = useCosmic();

  return (
    <section
      id="aether-ai"
      className="relative z-10 mx-auto max-w-7xl px-4 py-24 sm:px-8 lg:px-12"
    >
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-br from-[#070B1E]/85 via-[#050814]/85 to-[#120826]/80 p-8 shadow-[0_20px_80px_rgba(0,0,0,0.65)] backdrop-blur-2xl sm:p-12"
      >
        {/* Ambient cosmic glows */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.28em] text-cyan-300">
              <Bot className="h-4 w-4" />
              MEET AETHER · AI INTRODUCTION
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              An AI Astrophysicist Inside the Simulation
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Aether isn’t a generic chat widget bolted onto a webpage—it is a
              telemetry-aware cosmic intelligence built on the Gemini
              Interactions API. Discuss galactic dynamics, ask how the GLSL
              particle morphing shaders compute curl trajectories, or explore
              exoplanetary horizons across multi-turn conversations.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {AI_CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                  >
                    <Icon className="h-5 w-5 text-cyan-300" />
                    <h3 className="mt-3 text-sm font-semibold text-white">
                      {cap.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {cap.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                data-testid="launch-aether-intro-btn"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(34,211,238,0.35)] transition hover:brightness-110"
              >
                <Sparkles className="h-4 w-4" />
                <span>Launch Aether Interface</span>
              </button>
            </div>
          </div>

          {/* Interactive Prompt Launcher Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-cyan-400/25 bg-black/45 p-6 backdrop-blur-xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-violet-300">
                DIRECT NEURAL QUERIES
              </p>
              <p className="mt-1.5 text-sm text-slate-300">
                Click any transmission below to open Aether and stream a live
                Gemini response:
              </p>

              <div className="mt-4 space-y-2.5">
                {QUICK_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => askAether(topic)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:bg-cyan-500/10 hover:text-white"
                  >
                    <span>{topic}</span>
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
