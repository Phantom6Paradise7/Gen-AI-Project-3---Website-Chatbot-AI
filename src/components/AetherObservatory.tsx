"use client";

import dynamic from "next/dynamic";
import React from "react";
import { CosmicProvider } from "@/context/CosmicContext";
import { Navbar } from "@/components/layout/Navbar";
import { LoadingOverlay } from "@/components/layout/LoadingOverlay";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { UniverseExploration } from "@/components/sections/UniverseExploration";
import { SpaceJourney } from "@/components/sections/SpaceJourney";
import { AIIntroSection } from "@/components/sections/AIIntroSection";
import { AetherChat } from "@/components/chat/AetherChat";

const GalaxyCanvas = dynamic(
  () =>
    import("@/components/galaxy/GalaxyCanvas").then((mod) => mod.GalaxyCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 z-0 bg-[#020308]" aria-hidden="true" />
    ),
  }
);

export function AetherObservatory() {
  return (
    <CosmicProvider>
      <div className="relative min-h-screen bg-[#020308] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-100">
        <LoadingOverlay />
        <GalaxyCanvas />
        <Navbar />
        <main className="relative z-10">
          <HeroSection />
          <UniverseExploration />
          <SpaceJourney />
          <AIIntroSection />
        </main>
        <Footer />
        <AetherChat />
      </div>
    </CosmicProvider>
  );
}
