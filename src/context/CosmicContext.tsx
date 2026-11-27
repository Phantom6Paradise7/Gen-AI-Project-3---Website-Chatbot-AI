"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export type MorphMode = "scroll" | "manual";
export type WebGLStatus = "checking" | "active" | "fallback";

export interface SectorInfo {
  id: string;
  name: string;
  code: string;
  targetMorph: number;
  summary: string;
  prompt: string;
}

interface CosmicContextValue {
  morphMode: MorphMode;
  manualTarget: number;
  scrollProgress: number;
  morphPercent: number;
  activeGalaxy: 1 | 2;
  reducedMotion: boolean;
  userReducedMotionOverride: boolean | null;
  webglStatus: WebGLStatus;
  sceneReady: boolean;
  isChatOpen: boolean;
  pendingPrompt: string | null;
  activeSectorId: string | null;
  fps: number;
  particleCount: number;
  effectiveMorphRef: React.MutableRefObject<number>;
  targetMorphRef: React.MutableRefObject<number>;
  scrollProgressRef: React.MutableRefObject<number>;
  sectorPulseRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  toggleMorph: () => void;
  setManualMorph: (target: number) => void;
  enableScrollSync: () => void;
  updateScrollProgress: (progress: number) => void;
  toggleReducedMotion: () => void;
  setWebglStatus: (status: WebGLStatus) => void;
  markSceneReady: () => void;
  setChatOpen: (open: boolean) => void;
  askAether: (prompt?: string) => void;
  consumePendingPrompt: () => void;
  focusSector: (sector: SectorInfo) => void;
  setFps: (fps: number) => void;
  setParticleCount: (count: number) => void;
}

const CosmicContext = createContext<CosmicContextValue | null>(null);

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CosmicProvider({ children }: { children: React.ReactNode }) {
  const [morphMode, setMorphMode] = useState<MorphMode>("scroll");
  const [manualTarget, setManualTarget] = useState<number>(0);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [morphPercent, setMorphPercent] = useState<number>(0);
  const systemReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
  const [userReducedMotionOverride, setUserReducedMotionOverride] = useState<
    boolean | null
  >(null);
  const [webglStatus, setWebglStatus] = useState<WebGLStatus>("checking");
  const [sceneReady, setSceneReady] = useState<boolean>(false);
  const [isChatOpen, setChatOpen] = useState<boolean>(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [activeSectorId, setActiveSectorId] = useState<string | null>(null);
  const [fps, setFps] = useState<number>(60);
  const [particleCount, setParticleCount] = useState<number>(52000);

  // Refs for zero-overhead 60fps R3F shader updates
  const effectiveMorphRef = useRef<number>(0);
  const targetMorphRef = useRef<number>(0);
  const scrollProgressRef = useRef<number>(0);
  const sectorPulseRef = useRef<number>(0);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastScrollMorphRef = useRef<number>(0);

  const reducedMotion =
    userReducedMotionOverride !== null
      ? userReducedMotionOverride
      : systemReducedMotion;

  // Track global pointer for subtle 3D parallax even over UI overlays
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPointerMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -((e.clientY / window.innerHeight) * 2 - 1);
      pointerRef.current.x = x;
      pointerRef.current.y = y;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  // Sync targetMorphRef whenever mode/target/scroll changes
  useEffect(() => {
    const nextTarget = morphMode === "manual" ? manualTarget : scrollProgress;
    targetMorphRef.current = nextTarget;
  }, [morphMode, manualTarget, scrollProgress]);

  // Periodically sync HUD morphPercent display from effectiveMorphRef
  useEffect(() => {
    let rafId = 0;
    let lastReported = -1;
    const tick = () => {
      // Also advance effectiveMorphRef smoothly when in fallback mode
      if (webglStatus === "fallback") {
        const diff = targetMorphRef.current - effectiveMorphRef.current;
        if (reducedMotion) {
          effectiveMorphRef.current = targetMorphRef.current;
        } else if (Math.abs(diff) > 0.0005) {
          effectiveMorphRef.current += diff * 0.08;
        } else {
          effectiveMorphRef.current = targetMorphRef.current;
        }
      }
      const pct = Math.round(effectiveMorphRef.current * 100);
      if (pct !== lastReported) {
        lastReported = pct;
        setMorphPercent(pct);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [webglStatus, reducedMotion]);

  const toggleMorph = useCallback(() => {
    setMorphMode("manual");
    setManualTarget(() => {
      const current = effectiveMorphRef.current;
      // If currently closer to Galaxy 1 (< 0.5), morph to Galaxy 2 (1), else back to Galaxy 1 (0)
      const next = current < 0.5 ? 1 : 0;
      targetMorphRef.current = next;
      return next;
    });
    sectorPulseRef.current = 1.0;
  }, []);

  const setManualMorph = useCallback((target: number) => {
    const clamped = Math.max(0, Math.min(1, target));
    setMorphMode("manual");
    setManualTarget(clamped);
    targetMorphRef.current = clamped;
    sectorPulseRef.current = 0.85;
  }, []);

  const enableScrollSync = useCallback(() => {
    setMorphMode("scroll");
    targetMorphRef.current = scrollProgressRef.current;
  }, []);

  const updateScrollProgress = useCallback(
    (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      scrollProgressRef.current = clamped;
      setScrollProgress(clamped);

      // If user meaningfully scrolls after a manual toggle, return gracefully to scroll sync
      // once they enter/move through the Space Journey scroll band
      if (
        morphMode === "manual" &&
        Math.abs(clamped - lastScrollMorphRef.current) > 0.035 &&
        clamped > 0.04
      ) {
        setMorphMode("scroll");
        targetMorphRef.current = clamped;
      }
      lastScrollMorphRef.current = clamped;
    },
    [morphMode]
  );

  const toggleReducedMotion = useCallback(() => {
    setUserReducedMotionOverride((prev) => {
      const current = prev !== null ? prev : systemReducedMotion;
      return !current;
    });
  }, [systemReducedMotion]);

  const markSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const askAether = useCallback((prompt?: string) => {
    if (prompt) {
      setPendingPrompt(prompt);
    }
    setChatOpen(true);
  }, []);

  const consumePendingPrompt = useCallback(() => {
    setPendingPrompt(null);
  }, []);

  const focusSector = useCallback((sector: SectorInfo) => {
    setActiveSectorId(sector.id);
    setMorphMode("manual");
    setManualTarget(sector.targetMorph);
    targetMorphRef.current = sector.targetMorph;
    sectorPulseRef.current = 1.0;
  }, []);

  const activeGalaxy: 1 | 2 = morphPercent >= 50 ? 2 : 1;

  return (
    <CosmicContext.Provider
      value={{
        morphMode,
        manualTarget,
        scrollProgress,
        morphPercent,
        activeGalaxy,
        reducedMotion,
        userReducedMotionOverride,
        webglStatus,
        sceneReady,
        isChatOpen,
        pendingPrompt,
        activeSectorId,
        fps,
        particleCount,
        effectiveMorphRef,
        targetMorphRef,
        scrollProgressRef,
        sectorPulseRef,
        pointerRef,
        toggleMorph,
        setManualMorph,
        enableScrollSync,
        updateScrollProgress,
        toggleReducedMotion,
        setWebglStatus,
        markSceneReady,
        setChatOpen,
        askAether,
        consumePendingPrompt,
        focusSector,
        setFps,
        setParticleCount,
      }}
    >
      {children}
    </CosmicContext.Provider>
  );
}

export function useCosmic() {
  const ctx = useContext(CosmicContext);
  if (!ctx) {
    throw new Error("useCosmic must be used inside a CosmicProvider");
  }
  return ctx;
}
