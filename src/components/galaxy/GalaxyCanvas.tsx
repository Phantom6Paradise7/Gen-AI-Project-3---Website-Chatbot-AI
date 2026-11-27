"use client";

import React, { Component, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { useCosmic } from "@/context/CosmicContext";
import { GalaxyScene } from "./GalaxyScene";
import { CosmicFallbackView } from "./CosmicFallbackView";

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { powerPreference: "high-performance" }) ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

function getHardwareProfile(): {
  supported: boolean;
  count: number;
  dpr: [number, number];
} {
  const supported = detectWebGLSupport();
  if (!supported || typeof window === "undefined") {
    return { supported: false, count: 28000, dpr: [1, 1.5] };
  }
  const cores = navigator.hardwareConcurrency || 4;
  const isNarrow = window.innerWidth < 768;
  if (isNarrow || cores <= 4) {
    return { supported: true, count: 28000, dpr: [1, 1.5] };
  }
  return { supported: true, count: 52000, dpr: [1, 2] };
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; onFallback: () => void; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onFallback();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function GalaxyCanvas() {
  const {
    webglStatus,
    setWebglStatus,
    markSceneReady,
    particleCount,
    setParticleCount,
  } = useCosmic();

  const [profile] = useState(getHardwareProfile);

  useEffect(() => {
    setParticleCount(profile.count);
    setWebglStatus(profile.supported ? "active" : "fallback");
  }, [profile, setParticleCount, setWebglStatus]);

  if (webglStatus === "checking") {
    return <div className="fixed inset-0 z-0 bg-[#020308]" aria-hidden="true" />;
  }

  if (webglStatus === "fallback" || !profile.supported) {
    return <CosmicFallbackView onReady={markSceneReady} />;
  }

  return (
    <WebGLErrorBoundary
      onFallback={() => setWebglStatus("fallback")}
      fallback={<CosmicFallbackView onReady={markSceneReady} />}
    >
      <div className="fixed inset-0 z-0 bg-[#020308]">
        <Canvas
          dpr={profile.dpr}
          camera={{ position: [0.6, 4.1, 11.6], fov: 52, near: 0.1, far: 180 }}
          gl={{
            antialias: false,
            alpha: false,
            powerPreference: "high-performance",
            toneMapping: 3, // ACESFilmicToneMapping
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            canvas.addEventListener(
              "webglcontextlost",
              (e) => {
                e.preventDefault();
                setWebglStatus("fallback");
              },
              false
            );
          }}
        >
          <GalaxyScene
            particleCount={particleCount}
            onFirstFrame={markSceneReady}
          />
        </Canvas>
        {/* Subtle cosmic radial vignette for UI contrast */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(2,3,8,0.72)_100%)]" />
      </div>
    </WebGLErrorBoundary>
  );
}
