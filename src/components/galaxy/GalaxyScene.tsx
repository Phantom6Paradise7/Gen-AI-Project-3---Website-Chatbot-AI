"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useCosmic } from "@/context/CosmicContext";
import {
  generateGalaxyBuffers,
  generateNebulaBuffers,
  generateStarfieldBuffers,
} from "@/lib/galaxyGeometry";
import {
  galaxyFragmentShader,
  galaxyVertexShader,
  nebulaFragmentShader,
  nebulaVertexShader,
  starfieldFragmentShader,
  starfieldVertexShader,
} from "@/lib/galaxyShaders";

function StarfieldLayer() {
  const { reducedMotion } = useCosmic();
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const data = generateStarfieldBuffers(2400);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(data.colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(data.sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(data.phases, 1));
    return geo;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uReducedMotion: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      materialRef.current.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
      materialRef.current.uniforms.uReducedMotion.value = reducedMotion
        ? 1.0
        : 0.0;
    }
    if (pointsRef.current && !reducedMotion) {
      pointsRef.current.rotation.y += delta * 0.008;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={starfieldVertexShader}
        fragmentShader={starfieldFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function MorphingNebulaLayer() {
  const { effectiveMorphRef, reducedMotion } = useCosmic();
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const data = generateNebulaBuffers(3000);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(data.positionsA, 3));
    geo.setAttribute(
      "aPositionTarget",
      new THREE.BufferAttribute(data.positionsB, 3)
    );
    geo.setAttribute("aColorA", new THREE.BufferAttribute(data.colorsA, 3));
    geo.setAttribute("aColorB", new THREE.BufferAttribute(data.colorsB, 3));
    geo.setAttribute("aSizeA", new THREE.BufferAttribute(data.sizesA, 1));
    geo.setAttribute("aSizeB", new THREE.BufferAttribute(data.sizesB, 1));
    geo.setAttribute("aRandom", new THREE.BufferAttribute(data.randoms, 3));
    return geo;
  }, []);

  const uniforms = useMemo(
    () => ({
      uMorph: { value: 0 },
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uReducedMotion: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (!materialRef.current) return;
    materialRef.current.uniforms.uMorph.value = effectiveMorphRef.current;
    materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    materialRef.current.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    materialRef.current.uniforms.uReducedMotion.value = reducedMotion
      ? 1.0
      : 0.0;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={nebulaVertexShader}
        fragmentShader={nebulaFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function MorphingGalaxyParticles({ count }: { count: number }) {
  const {
    effectiveMorphRef,
    targetMorphRef,
    pointerRef,
    reducedMotion,
    sectorPulseRef,
  } = useCosmic();

  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const smoothedPointer = useRef(new THREE.Vector2(0, 0));

  const geometry = useMemo(() => {
    const data = generateGalaxyBuffers(count);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(data.positionsA, 3));
    geo.setAttribute(
      "aPositionTarget",
      new THREE.BufferAttribute(data.positionsB, 3)
    );
    geo.setAttribute("aColorA", new THREE.BufferAttribute(data.colorsA, 3));
    geo.setAttribute("aColorB", new THREE.BufferAttribute(data.colorsB, 3));
    geo.setAttribute("aSizeA", new THREE.BufferAttribute(data.sizesA, 1));
    geo.setAttribute("aSizeB", new THREE.BufferAttribute(data.sizesB, 1));
    geo.setAttribute("aRandom", new THREE.BufferAttribute(data.randoms, 3));
    return geo;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uMorph: { value: 0 },
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uReducedMotion: { value: 0 },
      uPulse: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);

    // Smoothly damp effectiveMorph toward targetMorphRef
    const diff = targetMorphRef.current - effectiveMorphRef.current;
    if (reducedMotion) {
      effectiveMorphRef.current = targetMorphRef.current;
    } else if (Math.abs(diff) > 0.0004) {
      effectiveMorphRef.current += diff * Math.min(1, clampedDelta * 3.8);
    } else {
      effectiveMorphRef.current = targetMorphRef.current;
    }

    // Decay sector focus pulse
    if (sectorPulseRef.current > 0.001) {
      sectorPulseRef.current = Math.max(
        0,
        sectorPulseRef.current - clampedDelta * 1.4
      );
    }

    // Smooth pointer coordinates
    smoothedPointer.current.x +=
      (pointerRef.current.x - smoothedPointer.current.x) *
      Math.min(1, clampedDelta * 5);
    smoothedPointer.current.y +=
      (pointerRef.current.y - smoothedPointer.current.y) *
      Math.min(1, clampedDelta * 5);

    if (materialRef.current) {
      materialRef.current.uniforms.uMorph.value = effectiveMorphRef.current;
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      materialRef.current.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
      materialRef.current.uniforms.uPointer.value.copy(smoothedPointer.current);
      materialRef.current.uniforms.uReducedMotion.value = reducedMotion
        ? 1.0
        : 0.0;
      materialRef.current.uniforms.uPulse.value = sectorPulseRef.current;
    }

    if (groupRef.current && !reducedMotion) {
      const rotSpeed = THREE.MathUtils.lerp(
        0.055,
        0.022,
        effectiveMorphRef.current
      );
      groupRef.current.rotation.y += clampedDelta * rotSpeed;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={materialRef}
          vertexShader={galaxyVertexShader}
          fragmentShader={galaxyFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <MorphingNebulaLayer />
    </group>
  );
}

function SingularityTelemetryRing() {
  const { effectiveMorphRef, reducedMotion } = useCosmic();
  const ringRef = useRef<THREE.Mesh>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((_, delta) => {
    const m = effectiveMorphRef.current;
    if (ringRef.current && ringMatRef.current) {
      const visibility = Math.max(0, (m - 0.35) / 0.65);
      ringMatRef.current.opacity = visibility * 0.22;
      ringRef.current.scale.setScalar(0.6 + visibility * 0.4);
      if (!reducedMotion) {
        ringRef.current.rotation.z += delta * 0.14;
      }
    }
  });

  return (
    <mesh ref={ringRef} rotation={[Math.PI * 0.38, 0.25, 0]}>
      <ringGeometry args={[3.45, 3.5, 96]} />
      <meshBasicMaterial
        ref={ringMatRef}
        color="#38bdf8"
        transparent
        opacity={0}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

function CinematicCameraRig() {
  const { camera } = useThree();
  const {
    effectiveMorphRef,
    scrollProgressRef,
    pointerRef,
    reducedMotion,
    setFps,
  } = useCosmic();

  const desiredPos = useRef(new THREE.Vector3(0, 3.8, 12.2));
  const lookAtTarget = useRef(new THREE.Vector3(0, 0, 0));
  const fpsAccum = useRef({ frames: 0, elapsed: 0 });

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    const m = effectiveMorphRef.current;
    const s = scrollProgressRef.current;
    const motion = reducedMotion ? 0 : 1;

    const arc = Math.sin(m * Math.PI);
    const baseX = THREE.MathUtils.lerp(0.6, -1.35, m) + arc * 2.4;
    const baseY = THREE.MathUtils.lerp(4.1, 1.15, m) - arc * 1.1;
    const baseZ = THREE.MathUtils.lerp(11.6, 10.4, m) - arc * 2.1 + s * 1.4;

    const parallaxX = pointerRef.current.x * 0.95 * motion;
    const parallaxY = pointerRef.current.y * 0.65 * motion;
    const breath =
      Math.sin(state.clock.elapsedTime * 0.28) * 0.25 * motion;

    desiredPos.current.set(
      baseX + parallaxX,
      baseY + parallaxY + breath,
      baseZ
    );

    if (reducedMotion) {
      camera.position.copy(desiredPos.current);
    } else {
      camera.position.lerp(desiredPos.current, Math.min(1, clampedDelta * 3.2));
    }

    lookAtTarget.current.set(
      pointerRef.current.x * 0.22 * motion,
      pointerRef.current.y * 0.16 * motion,
      0
    );
    camera.lookAt(lookAtTarget.current);

    fpsAccum.current.frames += 1;
    fpsAccum.current.elapsed += delta;
    if (fpsAccum.current.elapsed >= 0.75) {
      const measured = Math.round(
        fpsAccum.current.frames / fpsAccum.current.elapsed
      );
      setFps(Math.min(120, Math.max(1, measured)));
      fpsAccum.current.frames = 0;
      fpsAccum.current.elapsed = 0;
    }
  });

  return null;
}

export function GalaxyScene({
  particleCount,
  onFirstFrame,
}: {
  particleCount: number;
  onFirstFrame: () => void;
}) {
  const firedRef = useRef(false);

  useFrame(() => {
    if (!firedRef.current) {
      firedRef.current = true;
      onFirstFrame();
    }
  });

  return (
    <>
      <color attach="background" args={["#020308"]} />
      <CinematicCameraRig />
      <StarfieldLayer />
      <MorphingGalaxyParticles count={particleCount} />
      <SingularityTelemetryRing />
    </>
  );
}
