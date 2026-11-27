import * as THREE from "three";

export interface GalaxyBufferSet {
  count: number;
  positionsA: Float32Array;
  positionsB: Float32Array;
  colorsA: Float32Array;
  colorsB: Float32Array;
  sizesA: Float32Array;
  sizesB: Float32Array;
  randoms: Float32Array;
}

export interface NebulaBufferSet {
  count: number;
  positionsA: Float32Array;
  positionsB: Float32Array;
  colorsA: Float32Array;
  colorsB: Float32Array;
  sizesA: Float32Array;
  sizesB: Float32Array;
  randoms: Float32Array;
}

export interface StarfieldBufferSet {
  count: number;
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  phases: Float32Array;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianRandom(rand: () => number): number {
  const u1 = Math.max(1e-6, rand());
  const u2 = rand();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

/**
 * Generates dual-target GPU buffers:
 * - Galaxy 1 (A): Luminous 4-arm Logarithmic Spiral Galaxy (Andromeda / Spiral Nexus)
 *   with bright white-cyan core, electric blue arms, and violet outer dust.
 * - Galaxy 2 (B): Bipolar Nebula Rift & Exoplanet Singularity
 *   with blazing singularity core, diagonal opposing blue & violet nebula wings,
 *   an inclined debris/asteroid belt, and clustered orbital exoplanets.
 */
export function generateGalaxyBuffers(count = 52000): GalaxyBufferSet {
  const rand = mulberry32(20261126);

  const positionsA = new Float32Array(count * 3);
  const positionsB = new Float32Array(count * 3);
  const colorsA = new Float32Array(count * 3);
  const colorsB = new Float32Array(count * 3);
  const sizesA = new Float32Array(count);
  const sizesB = new Float32Array(count);
  const randoms = new Float32Array(count * 3);

  // Galaxy 1 Palette (Spiral Nexus)
  const g1Core = new THREE.Color("#f0f9ff");
  const g1Cyan = new THREE.Color("#22d3ee");
  const g1Blue = new THREE.Color("#3b82f6");
  const g1Violet = new THREE.Color("#8b5cf6");
  const g1Deep = new THREE.Color("#4c1d95");

  // Galaxy 2 Palette (Bipolar Nebula Rift)
  const g2Core = new THREE.Color("#fff7ed");
  const g2Cyan = new THREE.Color("#38bdf8");
  const g2Electric = new THREE.Color("#2563eb");
  const g2Violet = new THREE.Color("#a855f7");
  const g2Magenta = new THREE.Color("#c026d3");

  const tempColor = new THREE.Color();
  const spiralArms = 4;
  const maxRadius1 = 8.4;

  // Exoplanet cluster centers for Galaxy 2 (matching foreground/background orbs)
  const planets = [
    { x: -5.2, y: -2.3, z: 2.2, r: 1.05, color: new THREE.Color("#38bdf8") },
    { x: 5.4, y: 2.5, z: -1.8, r: 0.62, color: new THREE.Color("#60a5fa") },
    { x: -3.2, y: -1.8, z: 1.5, r: 0.24, color: new THREE.Color("#a855f7") },
  ];

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;

    // ----------------------------------------------------------
    // GALAXY 1: Logarithmic Spiral Galaxy
    // ----------------------------------------------------------
    const pType = rand();
    let x1 = 0;
    let y1 = 0;
    let z1 = 0;

    if (pType < 0.14) {
      // Dense luminous core bulge
      const rCore = Math.pow(rand(), 1.8) * 1.35;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      x1 = rCore * Math.sin(phi) * Math.cos(theta);
      y1 = rCore * Math.cos(phi) * 0.42;
      z1 = rCore * Math.sin(phi) * Math.sin(theta);

      tempColor.copy(g1Core).lerp(g1Cyan, rCore / 1.35);
      sizesA[i] = 1.4 + rand() * 1.8;
    } else if (pType < 0.88) {
      // Spiral arm stars & glowing star-forming knots
      const radiusNorm = Math.pow(rand(), 0.78);
      const radius = 0.45 + radiusNorm * maxRadius1;
      const armIndex = i % spiralArms;
      const armOffset = (armIndex / spiralArms) * Math.PI * 2;
      const spinAngle = radius * 0.92;
      const scatter =
        gaussianRandom(rand) * (0.28 + radiusNorm * 0.68) * (1.0 - radiusNorm * 0.18);
      const angle = armOffset + spinAngle + scatter;

      // Subtle vertical thickness + galactic warp at outer rim
      const verticalSpread = gaussianRandom(rand) * (0.14 + (1.0 - radiusNorm) * 0.25);
      const warp = Math.sin(angle * 2.0) * radiusNorm * 0.18;

      x1 = Math.cos(angle) * radius;
      y1 = verticalSpread + warp;
      z1 = Math.sin(angle) * radius;

      // Tilt Galaxy 1 slightly for cinematic 3/4 depth
      const tilt = 0.34;
      const yt = y1 * Math.cos(tilt) - z1 * Math.sin(tilt);
      const zt = y1 * Math.sin(tilt) + z1 * Math.cos(tilt);
      y1 = yt;
      z1 = zt;

      // Color gradient: white/cyan core -> electric blue mid-arm -> violet outer rim
      if (radiusNorm < 0.35) {
        tempColor.copy(g1Cyan).lerp(g1Blue, radiusNorm / 0.35);
      } else if (radiusNorm < 0.75) {
        tempColor.copy(g1Blue).lerp(g1Violet, (radiusNorm - 0.35) / 0.4);
      } else {
        tempColor.copy(g1Violet).lerp(g1Deep, (radiusNorm - 0.75) / 0.25);
      }

      // Highlight occasional bright blue/violet star clusters
      if (rand() > 0.92) {
        tempColor.lerp(g1Core, 0.55);
        sizesA[i] = 2.0 + rand() * 1.9;
      } else {
        sizesA[i] = 0.65 + rand() * 1.35;
      }
    } else {
      // Outer galactic halo & stray field stars
      const rHalo = 2.5 + rand() * 8.0;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      x1 = rHalo * Math.sin(phi) * Math.cos(theta);
      y1 = rHalo * Math.cos(phi) * 0.55;
      z1 = rHalo * Math.sin(phi) * Math.sin(theta);
      tempColor.copy(rand() > 0.5 ? g1Blue : g1Violet).multiplyScalar(0.8);
      sizesA[i] = 0.5 + rand() * 1.1;
    }

    positionsA[i3] = x1;
    positionsA[i3 + 1] = y1;
    positionsA[i3 + 2] = z1;

    colorsA[i3] = tempColor.r;
    colorsA[i3 + 1] = tempColor.g;
    colorsA[i3 + 2] = tempColor.b;

    // ----------------------------------------------------------
    // GALAXY 2: Bipolar Nebula Rift, Singularity & Exoplanets
    // ----------------------------------------------------------
    const g2Type = rand();
    let x2 = 0;
    let y2 = 0;
    let z2 = 0;

    if (g2Type < 0.13) {
      // Radiant Central Singularity Core
      const rSing = Math.pow(rand(), 2.2) * 1.25;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      x2 = rSing * Math.sin(phi) * Math.cos(theta);
      y2 = rSing * Math.cos(phi) * 0.85;
      z2 = rSing * Math.sin(phi) * Math.sin(theta);

      tempColor.copy(g2Core).lerp(g2Violet, (rSing / 1.25) * 0.55);
      sizesB[i] = 1.6 + rand() * 2.1;
    } else if (g2Type < 0.72) {
      // Sweeping Bipolar Nebula Wings (diagonal butterfly rift)
      const side = rand() > 0.5 ? 1 : -1;
      const dist = 0.8 + Math.pow(rand(), 0.72) * 8.2;
      // Primary diagonal rift axis (~32 degrees)
      const baseAngle = side > 0 ? 0.52 : 0.52 + Math.PI;
      const spreadAngle = gaussianRandom(rand) * (0.44 + (dist / 9.0) * 0.35);
      const wingAngle = baseAngle + spreadAngle;

      // Filamentary wave modulation
      const filament = Math.sin(dist * 1.35 + spreadAngle * 4.0) * 0.48;
      const zDepth = gaussianRandom(rand) * (0.55 + dist * 0.16);

      x2 = Math.cos(wingAngle) * dist;
      y2 = Math.sin(wingAngle) * dist * 0.72 + filament;
      z2 = zDepth;

      // Opposing chromatic wings: upper-right & lower-left electric blue/cyan,
      // counter-filaments in rich violet & magenta
      const isBlueWing =
        (side > 0 && spreadAngle > -0.1) || (side < 0 && spreadAngle < -0.22);
      const tNorm = Math.min(1, dist / 8.8);

      if (isBlueWing) {
        tempColor.copy(g2Cyan).lerp(g2Electric, tNorm * 0.85);
      } else {
        tempColor.copy(g2Violet).lerp(g2Magenta, tNorm * 0.75);
      }

      if (rand() > 0.9) {
        tempColor.lerp(g2Core, 0.45);
        sizesB[i] = 1.8 + rand() * 1.7;
      } else {
        sizesB[i] = 0.7 + rand() * 1.35;
      }
    } else if (g2Type < 0.86) {
      // Inclined Asteroid / Debris & Dust Ring around the rift
      const ringAngle = rand() * Math.PI * 2;
      const ringRadius = 3.1 + gaussianRandom(rand) * 1.45;
      const rx = Math.cos(ringAngle) * ringRadius;
      const ry = gaussianRandom(rand) * 0.25;
      const rz = Math.sin(ringAngle) * ringRadius;

      // Steep diagonal inclination
      const incX = 0.88;
      const incZ = -0.45;
      const yA = ry * Math.cos(incX) - rz * Math.sin(incX);
      const zA = ry * Math.sin(incX) + rz * Math.cos(incX);
      x2 = rx * Math.cos(incZ) - yA * Math.sin(incZ);
      y2 = rx * Math.sin(incZ) + yA * Math.cos(incZ);
      z2 = zA;

      tempColor.copy(rand() > 0.45 ? g2Violet : g2Cyan);
      sizesB[i] = 0.75 + rand() * 1.45;
    } else {
      // Clustered Exoplanets & Moons (surface shell particles with rim glow)
      const pIdx = i % planets.length;
      const planet = planets[pIdx];
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      // Concentrate near shell surface for crisp spherical planetary silhouette
      const shell = planet.r * (0.88 + rand() * 0.14);
      x2 = planet.x + shell * Math.sin(phi) * Math.cos(theta);
      y2 = planet.y + shell * Math.cos(phi);
      z2 = planet.z + shell * Math.sin(phi) * Math.sin(theta);

      // Lit crescent rim facing the central singularity (0,0,0)
      const toCenterLen = Math.hypot(planet.x, planet.y, planet.z) || 1;
      const dotLight =
        ((-planet.x / toCenterLen) * Math.sin(phi) * Math.cos(theta) +
          (-planet.y / toCenterLen) * Math.cos(phi) +
          (-planet.z / toCenterLen) * Math.sin(phi) * Math.sin(theta)) *
          0.5 +
        0.5;

      tempColor.copy(planet.color).multiplyScalar(0.35 + dotLight * 0.95);
      if (dotLight > 0.78) {
        tempColor.lerp(g2Core, 0.55);
      }
      sizesB[i] = 0.85 + rand() * 1.1;
    }

    positionsB[i3] = x2;
    positionsB[i3 + 1] = y2;
    positionsB[i3 + 2] = z2;

    colorsB[i3] = tempColor.r;
    colorsB[i3 + 1] = tempColor.g;
    colorsB[i3 + 2] = tempColor.b;

    // Random vector: x = twinkle phase, y = morph stagger, z = twinkle speed
    randoms[i3] = rand() * Math.PI * 2;
    randoms[i3 + 1] = rand();
    randoms[i3 + 2] = 0.6 + rand() * 1.8;
  }

  return {
    count,
    positionsA,
    positionsB,
    colorsA,
    colorsB,
    sizesA,
    sizesB,
    randoms,
  };
}

/**
 * Generates volumetric soft nebula cloud particles that morph between
 * Galaxy 1's spiral dust lanes and Galaxy 2's sweeping bipolar nebula clouds.
 */
export function generateNebulaBuffers(count = 3000): NebulaBufferSet {
  const rand = mulberry32(900142);

  const positionsA = new Float32Array(count * 3);
  const positionsB = new Float32Array(count * 3);
  const colorsA = new Float32Array(count * 3);
  const colorsB = new Float32Array(count * 3);
  const sizesA = new Float32Array(count);
  const sizesB = new Float32Array(count);
  const randoms = new Float32Array(count * 3);

  const c1Blue = new THREE.Color("#1d4ed8");
  const c1Cyan = new THREE.Color("#0891b2");
  const c1Violet = new THREE.Color("#6d28d9");

  const c2Blue = new THREE.Color("#2563eb");
  const c2Cyan = new THREE.Color("#06b6d4");
  const c2Violet = new THREE.Color("#9333ea");
  const c2Core = new THREE.Color("#a855f7");

  const temp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;

    // Galaxy 1 spiral dust clouds
    const rNorm = Math.pow(rand(), 0.85);
    const radius = 0.5 + rNorm * 7.6;
    const arm = i % 4;
    const angle = (arm / 4) * Math.PI * 2 + radius * 0.9 + gaussianRandom(rand) * 0.42;
    const y1Raw = gaussianRandom(rand) * 0.25;
    const z1Raw = Math.sin(angle) * radius;

    const tilt = 0.34;
    positionsA[i3] = Math.cos(angle) * radius;
    positionsA[i3 + 1] = y1Raw * Math.cos(tilt) - z1Raw * Math.sin(tilt);
    positionsA[i3 + 2] = y1Raw * Math.sin(tilt) + z1Raw * Math.cos(tilt);

    if (rNorm < 0.35) temp.copy(c1Cyan).lerp(c1Blue, rNorm / 0.35);
    else temp.copy(c1Blue).lerp(c1Violet, (rNorm - 0.35) / 0.65);

    colorsA[i3] = temp.r;
    colorsA[i3 + 1] = temp.g;
    colorsA[i3 + 2] = temp.b;
    sizesA[i] = 14 + rand() * 24;

    // Galaxy 2 bipolar nebula clouds
    const side = rand() > 0.5 ? 1 : -1;
    const dist = 0.6 + Math.pow(rand(), 0.78) * 7.8;
    const baseAngle = side > 0 ? 0.52 : 0.52 + Math.PI;
    const spread = gaussianRandom(rand) * 0.52;
    const wingAngle = baseAngle + spread;

    positionsB[i3] = Math.cos(wingAngle) * dist;
    positionsB[i3 + 1] = Math.sin(wingAngle) * dist * 0.74 + gaussianRandom(rand) * 0.45;
    positionsB[i3 + 2] = gaussianRandom(rand) * 1.1;

    if (dist < 1.5) {
      temp.copy(c2Core);
    } else if ((side > 0 && spread > -0.05) || (side < 0 && spread < -0.15)) {
      temp.copy(c2Cyan).lerp(c2Blue, Math.min(1, dist / 7.5));
    } else {
      temp.copy(c2Violet);
    }

    colorsB[i3] = temp.r;
    colorsB[i3 + 1] = temp.g;
    colorsB[i3 + 2] = temp.b;
    sizesB[i] = 18 + rand() * 28;

    randoms[i3] = rand() * Math.PI * 2;
    randoms[i3 + 1] = rand();
    randoms[i3 + 2] = 0.3 + rand() * 0.7;
  }

  return {
    count,
    positionsA,
    positionsB,
    colorsA,
    colorsB,
    sizesA,
    sizesB,
    randoms,
  };
}

/**
 * Generates distant deep-space stars for parallax depth.
 */
export function generateStarfieldBuffers(count = 2400): StarfieldBufferSet {
  const rand = mulberry32(424242);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const palette = [
    new THREE.Color("#e0f2fe"),
    new THREE.Color("#bfdbfe"),
    new THREE.Color("#ddd6fe"),
    new THREE.Color("#ffffff"),
    new THREE.Color("#a5f3fc"),
  ];

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const r = 24 + rand() * 55;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);

    positions[i3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = r * Math.cos(phi);
    positions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const col = palette[i % palette.length];
    colors[i3] = col.r;
    colors[i3 + 1] = col.g;
    colors[i3 + 2] = col.b;

    sizes[i] = 0.6 + rand() * 1.9;
    phases[i] = rand() * Math.PI * 2;
  }

  return { count, positions, colors, sizes, phases };
}
