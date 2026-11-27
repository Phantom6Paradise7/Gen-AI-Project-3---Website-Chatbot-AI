// static/js/galaxy.js
// Pure Three.js + GLSL GPU Particle Morphing Engine with 2D Canvas WebGL Fallback

const GALAXY_VERTEX_SHADER = `
  uniform float uMorph;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uReducedMotion;
  uniform float uPulse;

  attribute vec3 aPositionTarget;
  attribute vec3 aColorA;
  attribute vec3 aColorB;
  attribute float aSizeA;
  attribute float aSizeB;
  attribute vec3 aRandom;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vMorphGlow;

  mat2 rot2D(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    float phase = aRandom.x;
    float stagger = aRandom.y;
    float speed = aRandom.z;

    float t = smoothstep(stagger * 0.34, stagger * 0.34 + 0.66, clamp(uMorph, 0.0, 1.0));
    float arc = sin(t * 3.14159265);

    vec3 morphedPos = mix(position, aPositionTarget, t);

    float swirlAngle = arc * (1.55 - stagger * 0.9) * (1.0 - uReducedMotion * 0.6);
    morphedPos.xz = rot2D(swirlAngle) * morphedPos.xz;
    morphedPos.y += sin(phase + uTime * 0.6 * (1.0 - uReducedMotion) + t * 6.2831) * arc * 0.65;
    morphedPos *= 1.0 + arc * (0.16 + stagger * 0.14);

    float motionFactor = 1.0 - uReducedMotion;
    float radial = length(morphedPos.xz);
    float orbitDrift = (uTime * 0.045 * motionFactor) / (1.0 + radial * 0.25);
    morphedPos.xz = rot2D(orbitDrift) * morphedPos.xz;

    vec2 pointerDelta = morphedPos.xy - uPointer * 6.5;
    float pointerDist = length(pointerDelta);
    float lensForce = smoothstep(3.2, 0.0, pointerDist) * 0.35 * motionFactor;
    morphedPos.xy += normalize(pointerDelta + vec2(0.0001)) * lensForce;

    float wave = sin(radial * 1.4 - uTime * 3.5) * uPulse * 0.14 * motionFactor;
    morphedPos.y += wave;

    vec3 baseColor = mix(aColorA, aColorB, t);
    vec3 ionizationColor = mix(vec3(0.13, 0.83, 0.93), vec3(0.66, 0.33, 0.97), stagger);
    vColor = mix(baseColor, ionizationColor, arc * 0.42);
    vColor += vec3(0.12, 0.25, 0.45) * uPulse * 0.35;

    float twinkle = 0.82 + 0.18 * sin(uTime * speed * motionFactor + phase);
    vAlpha = twinkle * (0.85 + arc * 0.15);
    vMorphGlow = arc;

    vec4 mvPosition = modelViewMatrix * vec4(morphedPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = mix(aSizeA, aSizeB, t) * (1.0 + arc * 0.45);
    float pointSize = size * uPixelRatio * (34.0 / max(1.2, -mvPosition.z));
    gl_PointSize = clamp(pointSize, 1.2, 36.0);
  }
`;

const GALAXY_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vMorphGlow;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = exp(-dist * dist * 28.0);
    float halo = pow(max(0.0, 1.0 - dist * 2.0), 2.4) * 0.55;
    float intensity = core + halo;

    vec3 finalColor = vColor + vec3(0.35, 0.45, 0.65) * core * (0.55 + vMorphGlow * 0.35);
    gl_FragColor = vec4(finalColor, intensity * vAlpha);
  }
`;

const NEBULA_VERTEX_SHADER = `
  uniform float uMorph;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReducedMotion;

  attribute vec3 aPositionTarget;
  attribute vec3 aColorA;
  attribute vec3 aColorB;
  attribute float aSizeA;
  attribute float aSizeB;
  attribute vec3 aRandom;

  varying vec3 vColor;
  varying float vAlpha;

  mat2 rot2D(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    float phase = aRandom.x;
    float stagger = aRandom.y;
    float t = smoothstep(stagger * 0.3, stagger * 0.3 + 0.7, clamp(uMorph, 0.0, 1.0));
    float arc = sin(t * 3.14159265);

    vec3 pos = mix(position, aPositionTarget, t);
    float motionFactor = 1.0 - uReducedMotion;
    pos.xz = rot2D(arc * 1.15 * (1.0 - uReducedMotion * 0.5)) * pos.xz;
    pos.xy += vec2(
      sin(uTime * 0.18 * motionFactor + phase),
      cos(uTime * 0.15 * motionFactor + phase)
    ) * 0.12 * motionFactor;

    vColor = mix(aColorA, aColorB, t);
    vAlpha = 0.055 + arc * 0.035;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = mix(aSizeA, aSizeB, t);
    gl_PointSize = clamp(size * uPixelRatio * (38.0 / max(2.0, -mvPosition.z)), 4.0, 210.0);
  }
`;

const NEBULA_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;
    float cloud = exp(-dist * dist * 9.0) * (1.0 - smoothstep(0.32, 0.5, dist));
    gl_FragColor = vec4(vColor, cloud * vAlpha);
  }
`;

const STARFIELD_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReducedMotion;

  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    float motion = 1.0 - uReducedMotion;
    vAlpha = 0.55 + 0.45 * sin(uTime * 1.1 * motion + aPhase);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(aSize * uPixelRatio * (55.0 / max(10.0, -mvPosition.z)), 1.0, 8.0);
  }
`;

const STARFIELD_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = exp(-d * d * 24.0);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianRandom(rand) {
  const u1 = Math.max(1e-6, rand());
  const u2 = rand();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function detectWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl"));
  } catch {
    return false;
  }
}

export async function initGalaxyEngine(state, callbacks) {
  const container = document.getElementById("galaxy-viewport");
  const fallbackWrap = document.getElementById("fallback-backdrop");
  const fallbackImg1 = document.getElementById("fallback-img-1");
  const fallbackImg2 = document.getElementById("fallback-img-2");
  const fallbackCanvas = document.getElementById("fallback-canvas");

  const startFallback = () => {
    state.webglActive = false;
    callbacks.onRendererMode("fallback", state.particleCount);
    fallbackWrap.classList.remove("hidden");
    const ctx = fallbackCanvas.getContext("2d");
    const stars = Array.from({ length: 180 }, (_, idx) => ({
      angle: (idx * 137.5 * Math.PI) / 180,
      radius: 0.08 + ((idx * 19) % 100) / 110,
      size: 0.8 + (idx % 4) * 0.55,
      color: idx % 3 === 0 ? "rgba(56,189,248,0.85)" : idx % 3 === 1 ? "rgba(139,92,246,0.85)" : "rgba(34,211,238,0.85)",
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      fallbackCanvas.width = window.innerWidth * dpr;
      fallbackCanvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let time = 0;
    const render2D = () => {
      const diff = state.targetMorph - state.effectiveMorph;
      if (state.reducedMotion) {
        state.effectiveMorph = state.targetMorph;
      } else {
        state.effectiveMorph += diff * 0.08;
        time += 0.008;
      }
      const m = state.effectiveMorph;
      fallbackImg1.style.opacity = String((1 - m) * 0.78);
      fallbackImg2.style.opacity = String(m * 0.82);

      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5 + state.pointer.x * 16 * (state.reducedMotion ? 0 : 1);
      const cy = h * 0.5 - state.pointer.y * 12 * (state.reducedMotion ? 0 : 1);
      const maxR = Math.min(w, h) * 0.44;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const a1 = s.angle + time * (1.2 - s.radius * 0.5);
        const x1 = cx + Math.cos(a1) * s.radius * maxR;
        const y1 = cy + Math.sin(a1) * s.radius * maxR * 0.56;
        const side = i % 2 === 0 ? 1 : -1;
        const a2 = side > 0 ? 0.52 : 0.52 + Math.PI;
        const spread = Math.sin(s.angle * 3) * 0.55;
        const x2 = cx + Math.cos(a2 + spread) * s.radius * maxR * 1.15;
        const y2 = cy + Math.sin(a2 + spread) * s.radius * maxR * 0.78;
        ctx.beginPath();
        ctx.arc(x1 + (x2 - x1) * m, y1 + (y2 - y1) * m, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      }
      callbacks.onMorphUpdate(Math.round(m * 100));
      requestAnimationFrame(render2D);
    };
    callbacks.onReady();
    requestAnimationFrame(render2D);
  };

  if (!detectWebGL()) {
    startFallback();
    return;
  }

  let THREE;
  try {
    THREE = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js");
  } catch {
    startFallback();
    return;
  }

  try {
    const cores = navigator.hardwareConcurrency || 4;
    const count = window.innerWidth < 768 || cores <= 4 ? 28000 : 52000;
    state.particleCount = count;
    state.webglActive = true;
    callbacks.onRendererMode("active", count);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#020308");

    const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 180);
    camera.position.set(0.6, 4.1, 11.6);

    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cores <= 4 ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.prepend(renderer.domElement);

    // Build Starfield
    const randS = mulberry32(424242);
    const sfGeo = new THREE.BufferGeometry();
    const sfPos = new Float32Array(2400 * 3);
    const sfCol = new Float32Array(2400 * 3);
    const sfSize = new Float32Array(2400);
    const sfPhase = new Float32Array(2400);
    const sfPalette = ["#e0f2fe", "#bfdbfe", "#ddd6fe", "#ffffff", "#a5f3fc"].map((c) => new THREE.Color(c));
    for (let i = 0; i < 2400; i++) {
      const i3 = i * 3;
      const r = 24 + randS() * 55;
      const th = randS() * Math.PI * 2;
      const ph = Math.acos(2 * randS() - 1);
      sfPos[i3] = r * Math.sin(ph) * Math.cos(th);
      sfPos[i3 + 1] = r * Math.cos(ph);
      sfPos[i3 + 2] = r * Math.sin(ph) * Math.sin(th);
      const col = sfPalette[i % sfPalette.length];
      sfCol[i3] = col.r;
      sfCol[i3 + 1] = col.g;
      sfCol[i3 + 2] = col.b;
      sfSize[i] = 0.6 + randS() * 1.9;
      sfPhase[i] = randS() * Math.PI * 2;
    }
    sfGeo.setAttribute("position", new THREE.BufferAttribute(sfPos, 3));
    sfGeo.setAttribute("aColor", new THREE.BufferAttribute(sfCol, 3));
    sfGeo.setAttribute("aSize", new THREE.BufferAttribute(sfSize, 1));
    sfGeo.setAttribute("aPhase", new THREE.BufferAttribute(sfPhase, 1));
    const sfMat = new THREE.ShaderMaterial({
      vertexShader: STARFIELD_VERTEX_SHADER,
      fragmentShader: STARFIELD_FRAGMENT_SHADER,
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 }, uReducedMotion: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const starfieldPoints = new THREE.Points(sfGeo, sfMat);
    scene.add(starfieldPoints);

    // Build Dual-Target Galaxy Particles
    const rand = mulberry32(20261126);
    const posA = new Float32Array(count * 3);
    const posB = new Float32Array(count * 3);
    const colA = new Float32Array(count * 3);
    const colB = new Float32Array(count * 3);
    const sizeA = new Float32Array(count);
    const sizeB = new Float32Array(count);
    const randoms = new Float32Array(count * 3);

    const g1Core = new THREE.Color("#f0f9ff");
    const g1Cyan = new THREE.Color("#22d3ee");
    const g1Blue = new THREE.Color("#3b82f6");
    const g1Violet = new THREE.Color("#8b5cf6");
    const g1Deep = new THREE.Color("#4c1d95");
    const g2Core = new THREE.Color("#fff7ed");
    const g2Cyan = new THREE.Color("#38bdf8");
    const g2Electric = new THREE.Color("#2563eb");
    const g2Violet = new THREE.Color("#a855f7");
    const g2Magenta = new THREE.Color("#c026d3");
    const temp = new THREE.Color();

    const planets = [
      { x: -5.2, y: -2.3, z: 2.2, r: 1.05, color: new THREE.Color("#38bdf8") },
      { x: 5.4, y: 2.5, z: -1.8, r: 0.62, color: new THREE.Color("#60a5fa") },
      { x: -3.2, y: -1.8, z: 1.5, r: 0.24, color: new THREE.Color("#a855f7") },
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const pType = rand();
      let x1 = 0, y1 = 0, z1 = 0;
      if (pType < 0.14) {
        const rC = Math.pow(rand(), 1.8) * 1.35;
        const th = rand() * Math.PI * 2;
        const ph = Math.acos(2 * rand() - 1);
        x1 = rC * Math.sin(ph) * Math.cos(th);
        y1 = rC * Math.cos(ph) * 0.42;
        z1 = rC * Math.sin(ph) * Math.sin(th);
        temp.copy(g1Core).lerp(g1Cyan, rC / 1.35);
        sizeA[i] = 1.4 + rand() * 1.8;
      } else if (pType < 0.88) {
        const rNorm = Math.pow(rand(), 0.78);
        const radius = 0.45 + rNorm * 8.4;
        const armOffset = ((i % 4) / 4) * Math.PI * 2;
        const scatter = gaussianRandom(rand) * (0.28 + rNorm * 0.68) * (1.0 - rNorm * 0.18);
        const angle = armOffset + radius * 0.92 + scatter;
        const vSpread = gaussianRandom(rand) * (0.14 + (1.0 - rNorm) * 0.25);
        x1 = Math.cos(angle) * radius;
        y1 = vSpread + Math.sin(angle * 2.0) * rNorm * 0.18;
        z1 = Math.sin(angle) * radius;
        const tilt = 0.34;
        const yt = y1 * Math.cos(tilt) - z1 * Math.sin(tilt);
        const zt = y1 * Math.sin(tilt) + z1 * Math.cos(tilt);
        y1 = yt;
        z1 = zt;
        if (rNorm < 0.35) temp.copy(g1Cyan).lerp(g1Blue, rNorm / 0.35);
        else if (rNorm < 0.75) temp.copy(g1Blue).lerp(g1Violet, (rNorm - 0.35) / 0.4);
        else temp.copy(g1Violet).lerp(g1Deep, (rNorm - 0.75) / 0.25);
        if (rand() > 0.92) {
          temp.lerp(g1Core, 0.55);
          sizeA[i] = 2.0 + rand() * 1.9;
        } else {
          sizeA[i] = 0.65 + rand() * 1.35;
        }
      } else {
        const rH = 2.5 + rand() * 8.0;
        const th = rand() * Math.PI * 2;
        const ph = Math.acos(2 * rand() - 1);
        x1 = rH * Math.sin(ph) * Math.cos(th);
        y1 = rH * Math.cos(ph) * 0.55;
        z1 = rH * Math.sin(ph) * Math.sin(th);
        temp.copy(rand() > 0.5 ? g1Blue : g1Violet).multiplyScalar(0.8);
        sizeA[i] = 0.5 + rand() * 1.1;
      }
      posA[i3] = x1; posA[i3 + 1] = y1; posA[i3 + 2] = z1;
      colA[i3] = temp.r; colA[i3 + 1] = temp.g; colA[i3 + 2] = temp.b;

      const g2Type = rand();
      let x2 = 0, y2 = 0, z2 = 0;
      if (g2Type < 0.13) {
        const rS = Math.pow(rand(), 2.2) * 1.25;
        const th = rand() * Math.PI * 2;
        const ph = Math.acos(2 * rand() - 1);
        x2 = rS * Math.sin(ph) * Math.cos(th);
        y2 = rS * Math.cos(ph) * 0.85;
        z2 = rS * Math.sin(ph) * Math.sin(th);
        temp.copy(g2Core).lerp(g2Violet, (rS / 1.25) * 0.55);
        sizeB[i] = 1.6 + rand() * 2.1;
      } else if (g2Type < 0.72) {
        const side = rand() > 0.5 ? 1 : -1;
        const dist = 0.8 + Math.pow(rand(), 0.72) * 8.2;
        const baseA = side > 0 ? 0.52 : 0.52 + Math.PI;
        const spreadA = gaussianRandom(rand) * (0.44 + (dist / 9.0) * 0.35);
        const wingA = baseA + spreadA;
        x2 = Math.cos(wingA) * dist;
        y2 = Math.sin(wingA) * dist * 0.72 + Math.sin(dist * 1.35 + spreadA * 4.0) * 0.48;
        z2 = gaussianRandom(rand) * (0.55 + dist * 0.16);
        const isBlue = (side > 0 && spreadA > -0.1) || (side < 0 && spreadA < -0.22);
        const tNorm = Math.min(1, dist / 8.8);
        if (isBlue) temp.copy(g2Cyan).lerp(g2Electric, tNorm * 0.85);
        else temp.copy(g2Violet).lerp(g2Magenta, tNorm * 0.75);
        if (rand() > 0.9) {
          temp.lerp(g2Core, 0.45);
          sizeB[i] = 1.8 + rand() * 1.7;
        } else {
          sizeB[i] = 0.7 + rand() * 1.35;
        }
      } else if (g2Type < 0.86) {
        const ringA = rand() * Math.PI * 2;
        const ringR = 3.1 + gaussianRandom(rand) * 1.45;
        const rx = Math.cos(ringA) * ringR;
        const ry = gaussianRandom(rand) * 0.25;
        const rz = Math.sin(ringA) * ringR;
        const yA = ry * Math.cos(0.88) - rz * Math.sin(0.88);
        const zA = ry * Math.sin(0.88) + rz * Math.cos(0.88);
        x2 = rx * Math.cos(-0.45) - yA * Math.sin(-0.45);
        y2 = rx * Math.sin(-0.45) + yA * Math.cos(-0.45);
        z2 = zA;
        temp.copy(rand() > 0.45 ? g2Violet : g2Cyan);
        sizeB[i] = 0.75 + rand() * 1.45;
      } else {
        const planet = planets[i % planets.length];
        const th = rand() * Math.PI * 2;
        const ph = Math.acos(2 * rand() - 1);
        const sh = planet.r * (0.88 + rand() * 0.14);
        x2 = planet.x + sh * Math.sin(ph) * Math.cos(th);
        y2 = planet.y + sh * Math.cos(ph);
        z2 = planet.z + sh * Math.sin(ph) * Math.sin(th);
        const len = Math.hypot(planet.x, planet.y, planet.z) || 1;
        const dotL = ((-planet.x / len) * Math.sin(ph) * Math.cos(th) + (-planet.y / len) * Math.cos(ph) + (-planet.z / len) * Math.sin(ph) * Math.sin(th)) * 0.5 + 0.5;
        temp.copy(planet.color).multiplyScalar(0.35 + dotL * 0.95);
        if (dotL > 0.78) temp.lerp(g2Core, 0.55);
        sizeB[i] = 0.85 + rand() * 1.1;
      }
      posB[i3] = x2; posB[i3 + 1] = y2; posB[i3 + 2] = z2;
      colB[i3] = temp.r; colB[i3 + 1] = temp.g; colB[i3 + 2] = temp.b;
      randoms[i3] = rand() * Math.PI * 2;
      randoms[i3 + 1] = rand();
      randoms[i3 + 2] = 0.6 + rand() * 1.8;
    }

    const galaxyGeo = new THREE.BufferGeometry();
    galaxyGeo.setAttribute("position", new THREE.BufferAttribute(posA, 3));
    galaxyGeo.setAttribute("aPositionTarget", new THREE.BufferAttribute(posB, 3));
    galaxyGeo.setAttribute("aColorA", new THREE.BufferAttribute(colA, 3));
    galaxyGeo.setAttribute("aColorB", new THREE.BufferAttribute(colB, 3));
    galaxyGeo.setAttribute("aSizeA", new THREE.BufferAttribute(sizeA, 1));
    galaxyGeo.setAttribute("aSizeB", new THREE.BufferAttribute(sizeB, 1));
    galaxyGeo.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 3));

    const galaxyMat = new THREE.ShaderMaterial({
      vertexShader: GALAXY_VERTEX_SHADER,
      fragmentShader: GALAXY_FRAGMENT_SHADER,
      uniforms: {
        uMorph: { value: 0 },
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uReducedMotion: { value: 0 },
        uPulse: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const galaxyGroup = new THREE.Group();
    const galaxyPoints = new THREE.Points(galaxyGeo, galaxyMat);
    galaxyPoints.frustumCulled = false;
    galaxyGroup.add(galaxyPoints);

    // Nebula cloud layer
    const nebCount = 3000;
    const randN = mulberry32(900142);
    const nPosA = new Float32Array(nebCount * 3);
    const nPosB = new Float32Array(nebCount * 3);
    const nColA = new Float32Array(nebCount * 3);
    const nColB = new Float32Array(nebCount * 3);
    const nSizeA = new Float32Array(nebCount);
    const nSizeB = new Float32Array(nebCount);
    const nRand = new Float32Array(nebCount * 3);
    for (let i = 0; i < nebCount; i++) {
      const i3 = i * 3;
      const rNorm = Math.pow(randN(), 0.85);
      const rad = 0.5 + rNorm * 7.6;
      const ang = ((i % 4) / 4) * Math.PI * 2 + rad * 0.9 + gaussianRandom(randN) * 0.42;
      const y1r = gaussianRandom(randN) * 0.25;
      const z1r = Math.sin(ang) * rad;
      nPosA[i3] = Math.cos(ang) * rad;
      nPosA[i3 + 1] = y1r * Math.cos(0.34) - z1r * Math.sin(0.34);
      nPosA[i3 + 2] = y1r * Math.sin(0.34) + z1r * Math.cos(0.34);
      temp.set(rNorm < 0.35 ? "#0891b2" : rNorm < 0.7 ? "#1d4ed8" : "#6d28d9");
      nColA[i3] = temp.r; nColA[i3 + 1] = temp.g; nColA[i3 + 2] = temp.b;
      nSizeA[i] = 14 + randN() * 24;

      const side = randN() > 0.5 ? 1 : -1;
      const dist = 0.6 + Math.pow(randN(), 0.78) * 7.8;
      const spr = gaussianRandom(randN) * 0.52;
      const wAng = (side > 0 ? 0.52 : 0.52 + Math.PI) + spr;
      nPosB[i3] = Math.cos(wAng) * dist;
      nPosB[i3 + 1] = Math.sin(wAng) * dist * 0.74 + gaussianRandom(randN) * 0.45;
      nPosB[i3 + 2] = gaussianRandom(randN) * 1.1;
      temp.set(dist < 1.5 ? "#a855f7" : (side > 0 && spr > -0.05) || (side < 0 && spr < -0.15) ? "#2563eb" : "#9333ea");
      nColB[i3] = temp.r; nColB[i3 + 1] = temp.g; nColB[i3 + 2] = temp.b;
      nSizeB[i] = 18 + randN() * 28;
      nRand[i3] = randN() * Math.PI * 2;
      nRand[i3 + 1] = randN();
      nRand[i3 + 2] = 0.3 + randN() * 0.7;
    }
    const nebGeo = new THREE.BufferGeometry();
    nebGeo.setAttribute("position", new THREE.BufferAttribute(nPosA, 3));
    nebGeo.setAttribute("aPositionTarget", new THREE.BufferAttribute(nPosB, 3));
    nebGeo.setAttribute("aColorA", new THREE.BufferAttribute(nColA, 3));
    nebGeo.setAttribute("aColorB", new THREE.BufferAttribute(nColB, 3));
    nebGeo.setAttribute("aSizeA", new THREE.BufferAttribute(nSizeA, 1));
    nebGeo.setAttribute("aSizeB", new THREE.BufferAttribute(nSizeB, 1));
    nebGeo.setAttribute("aRandom", new THREE.BufferAttribute(nRand, 3));
    const nebMat = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERTEX_SHADER,
      fragmentShader: NEBULA_FRAGMENT_SHADER,
      uniforms: { uMorph: { value: 0 }, uTime: { value: 0 }, uPixelRatio: { value: renderer.getPixelRatio() }, uReducedMotion: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const nebPoints = new THREE.Points(nebGeo, nebMat);
    nebPoints.frustumCulled = false;
    galaxyGroup.add(nebPoints);
    scene.add(galaxyGroup);

    const ringGeo = new THREE.RingGeometry(3.45, 3.5, 96);
    const ringMat = new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.set(Math.PI * 0.38, 0.25, 0);
    scene.add(ringMesh);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    let lastTime = performance.now();
    let elapsed = 0;
    let fpsFrames = 0;
    let fpsTimer = 0;
    let firedReady = false;
    const smoothPtr = new THREE.Vector2(0, 0);
    const desiredCam = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const rm = state.reducedMotion ? 1.0 : 0.0;
      const diff = state.targetMorph - state.effectiveMorph;
      if (state.reducedMotion) state.effectiveMorph = state.targetMorph;
      else if (Math.abs(diff) > 0.0004) state.effectiveMorph += diff * Math.min(1, dt * 3.8);
      else state.effectiveMorph = state.targetMorph;

      if (state.sectorPulse > 0.001) state.sectorPulse = Math.max(0, state.sectorPulse - dt * 1.4);

      smoothPtr.x += (state.pointer.x - smoothPtr.x) * Math.min(1, dt * 5);
      smoothPtr.y += (state.pointer.y - smoothPtr.y) * Math.min(1, dt * 5);

      const pr = renderer.getPixelRatio();
      galaxyMat.uniforms.uMorph.value = state.effectiveMorph;
      galaxyMat.uniforms.uTime.value = elapsed;
      galaxyMat.uniforms.uPixelRatio.value = pr;
      galaxyMat.uniforms.uPointer.value.copy(smoothPtr);
      galaxyMat.uniforms.uReducedMotion.value = rm;
      galaxyMat.uniforms.uPulse.value = state.sectorPulse;

      nebMat.uniforms.uMorph.value = state.effectiveMorph;
      nebMat.uniforms.uTime.value = elapsed;
      nebMat.uniforms.uPixelRatio.value = pr;
      nebMat.uniforms.uReducedMotion.value = rm;

      sfMat.uniforms.uTime.value = elapsed;
      sfMat.uniforms.uPixelRatio.value = pr;
      sfMat.uniforms.uReducedMotion.value = rm;

      if (!state.reducedMotion) {
        const rotSpeed = THREE.MathUtils.lerp(0.055, 0.022, state.effectiveMorph);
        galaxyGroup.rotation.y += dt * rotSpeed;
        starfieldPoints.rotation.y += dt * 0.008;
      }

      const vis = Math.max(0, (state.effectiveMorph - 0.35) / 0.65);
      ringMat.opacity = vis * 0.22;
      ringMesh.scale.setScalar(0.6 + vis * 0.4);
      if (!state.reducedMotion) ringMesh.rotation.z += dt * 0.14;

      const m = state.effectiveMorph;
      const arc = Math.sin(m * Math.PI);
      const motion = state.reducedMotion ? 0 : 1;
      desiredCam.set(
        THREE.MathUtils.lerp(0.6, -1.35, m) + arc * 2.4 + state.pointer.x * 0.95 * motion,
        THREE.MathUtils.lerp(4.1, 1.15, m) - arc * 1.1 + state.pointer.y * 0.65 * motion + Math.sin(elapsed * 0.28) * 0.25 * motion,
        THREE.MathUtils.lerp(11.6, 10.4, m) - arc * 2.1 + state.scrollProgress * 1.4
      );
      if (state.reducedMotion) camera.position.copy(desiredCam);
      else camera.position.lerp(desiredCam, Math.min(1, dt * 3.2));
      lookTarget.set(state.pointer.x * 0.22 * motion, state.pointer.y * 0.16 * motion, 0);
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);

      if (!firedReady) {
        firedReady = true;
        callbacks.onReady();
      }

      callbacks.onMorphUpdate(Math.round(state.effectiveMorph * 100));
      fpsFrames += 1;
      fpsTimer += dt;
      if (fpsTimer >= 0.75) {
        callbacks.onFps(Math.min(120, Math.max(1, Math.round(fpsFrames / fpsTimer))));
        fpsFrames = 0;
        fpsTimer = 0;
      }

      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  } catch {
    startFallback();
  }
}
