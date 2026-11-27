"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCosmic } from "@/context/CosmicContext";

export function LoadingOverlay() {
  const { sceneReady, reducedMotion } = useCosmic();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (sceneReady) {
      const t = setTimeout(() => setDismissed(true), reducedMotion ? 80 : 350);
      return () => clearTimeout(t);
    }
    // Safety cap so slow environments never hang on loading screen
    const fallbackTimer = setTimeout(() => setDismissed(true), 1600);
    return () => clearTimeout(fallbackTimer);
  }, [sceneReady, reducedMotion]);

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.65, ease: "easeOut" }}
          role="status"
          aria-live="polite"
          aria-label="Loading cosmic observatory"
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#020308] text-white"
        >
          <div className="relative flex h-20 w-20 items-center justify-center">
            <div
              className={`absolute inset-0 rounded-full border border-cyan-400/30 ${
                reducedMotion ? "" : "animate-ping"
              }`}
            />
            <div
              className={`h-14 w-14 rounded-full border-2 border-transparent border-t-cyan-400 border-r-violet-500 ${
                reducedMotion ? "" : "animate-spin"
              }`}
            />
            <div className="h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_20px_#22d3ee]" />
          </div>

          <p className="mt-6 font-mono text-xs uppercase tracking-[0.35em] text-cyan-300">
            AETHER AI OBSERVATORY
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Compiling GLSL particle morph shaders...
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
