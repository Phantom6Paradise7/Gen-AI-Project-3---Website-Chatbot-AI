"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Orbit, Pause, Play, Sparkles, X } from "lucide-react";
import { useCosmic } from "@/context/CosmicContext";

const NAV_LINKS = [
  { label: "Observatory", href: "#hero" },
  { label: "Explore", href: "#explore" },
  { label: "Space Journey", href: "#journey" },
  { label: "Aether AI", href: "#aether-ai" },
];

export function Navbar() {
  const {
    morphPercent,
    activeGalaxy,
    toggleMorph,
    reducedMotion,
    toggleReducedMotion,
    setChatOpen,
  } = useCosmic();

  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-3 sm:px-6">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/10 bg-[#050814]/65 px-4 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:px-6"
      >
        {/* Brand */}
        <a
          href="#hero"
          className="group flex items-center gap-2.5 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/35 bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-violet-600/25 shadow-[0_0_18px_rgba(34,211,238,0.25)]">
            <Orbit
              className={`h-4 w-4 text-cyan-300 ${
                reducedMotion ? "" : "transition-transform duration-700 group-hover:rotate-180"
              }`}
            />
          </span>
          <span className="font-display text-sm font-bold tracking-[0.2em] text-white sm:text-base">
            AETHER <span className="text-cyan-400">AI</span>
          </span>
        </a>

        {/* Desktop Links */}
        <div className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-medium uppercase tracking-[0.16em] text-slate-300 transition hover:text-cyan-300"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Desktop Controls */}
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleReducedMotion}
            aria-pressed={reducedMotion}
            title={
              reducedMotion
                ? "Reduced motion enabled — click to restore full motion"
                : "Full motion enabled — click for reduced motion"
            }
            data-testid="motion-toggle-btn"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
          >
            {reducedMotion ? (
              <>
                <Pause className="h-3 w-3 text-violet-300" />
                <span>Reduced</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3 text-cyan-300" />
                <span>Motion</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleMorph}
            className="inline-flex items-center gap-2 rounded-full border border-violet-400/35 bg-violet-500/15 px-3.5 py-1.5 font-mono text-[11px] font-medium text-violet-100 transition hover:border-cyan-400/60 hover:bg-cyan-500/20"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            <span>
              G{activeGalaxy} · {morphPercent}%
            </span>
          </button>

          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 px-4 py-1.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(59,130,246,0.35)] transition hover:brightness-110"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Aether</span>
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          data-testid="mobile-menu-toggle"
          className="inline-flex items-center justify-center rounded-xl border border-white/12 bg-white/5 p-2 text-slate-200 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/12 bg-[#060916]/95 p-4 backdrop-blur-2xl md:hidden"
          >
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/5 hover:text-cyan-300"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => {
                  toggleMorph();
                  setMobileOpen(false);
                }}
                className="flex-1 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200"
              >
                MORPH GALAXY ({morphPercent}%)
              </button>
              <button
                type="button"
                onClick={toggleReducedMotion}
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200"
              >
                {reducedMotion ? "Motion: Reduced" : "Motion: Full"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setChatOpen(true);
                }}
                className="w-full rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white"
              >
                Launch Aether AI Chat
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
