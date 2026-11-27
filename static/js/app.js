// static/js/app.js
// Coordinates scroll morph sync, MORPH GALAXY controls, reduced motion, and Aether Gemini chat

import { initGalaxyEngine } from "/static/js/galaxy.js";

const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

const state = {
  morphMode: "scroll",
  targetMorph: 0,
  effectiveMorph: 0,
  scrollProgress: 0,
  lastScrollProgress: 0,
  sectorPulse: 0,
  pointer: { x: 0, y: 0 },
  reducedMotion: mqReduced.matches,
  userMotionOverride: null,
  webglActive: true,
  particleCount: 52000,
  activeSectorId: null,
  // Chat state
  chatOpen: false,
  isStreaming: false,
  interactionId: null,
  history: [],
  lastFailedPrompt: null,
};

// DOM References
const loadingOverlay = document.getElementById("loading-overlay");
const heroGalaxyDot = document.getElementById("hero-galaxy-dot");
const heroGalaxyLabel = document.getElementById("hero-galaxy-label");
const heroMorphLabel = document.getElementById("hero-morph-label");
const heroMorphDir = document.getElementById("hero-morph-dir");
const navMorphText = document.getElementById("nav-morph-text");
const gaugePct = document.getElementById("gauge-pct");
const gaugeFill = document.getElementById("gauge-fill");
const consolePct = document.getElementById("console-pct");
const consoleFill = document.getElementById("console-fill");
const consoleUmorph = document.getElementById("console-umorph");
const consoleFormation = document.getElementById("console-formation");
const consoleSyncBadge = document.getElementById("console-sync-badge");
const syncModeLabel = document.getElementById("sync-mode-label");
const resumeScrollBtn = document.getElementById("resume-scroll-btn");
const journeySyncBtn = document.getElementById("journey-sync-btn");
const rendererStatus = document.getElementById("renderer-status");
const particleCountText = document.getElementById("particle-count-text");
const fpsReadout = document.getElementById("fps-readout");
const footerRenderer = document.getElementById("footer-renderer");
const footerParticles = document.getElementById("footer-particles");
const footerMotion = document.getElementById("footer-motion");

// Motion toggle elements
const motionToggleBtn = document.getElementById("motion-toggle-btn");
const motionLabel = document.getElementById("motion-label");
const motionDot = document.getElementById("motion-dot");
const mobileMotionBtn = document.getElementById("mobile-motion-btn");

// Chat elements
const chatLauncher = document.getElementById("aether-chat-launcher");
const chatPanel = document.getElementById("aether-chat-panel");
const chatCloseBtn = document.getElementById("chat-close-btn");
const chatClearBtn = document.getElementById("chat-clear-btn");
const chatMessages = document.getElementById("chat-messages");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatSendBtn = document.getElementById("chat-send-btn");
const chatApiBadge = document.getElementById("chat-api-badge");
const chatTelemetrySub = document.getElementById("chat-telemetry-sub");
const chatKeyWarning = document.getElementById("chat-key-warning");
const chatErrorStrip = document.getElementById("chat-error-strip");
const chatErrorText = document.getElementById("chat-error-text");
const chatRetryBtn = document.getElementById("chat-retry-btn");
const chatStarterChips = document.getElementById("chat-starter-chips");

let lastReportedPct = -1;

function updateMorphUI(pct) {
  if (pct === lastReportedPct) return;
  lastReportedPct = pct;
  const g2 = pct >= 50;

  heroGalaxyDot.className = g2 ? "dot dot-violet" : "dot dot-cyan";
  heroGalaxyLabel.textContent = g2 ? "GALAXY II · BIPOLAR RIFT" : "GALAXY I · SPIRAL NEXUS";
  heroMorphLabel.textContent = `MORPH ${pct}%`;
  heroMorphDir.textContent = g2 ? "II → I" : "I → II";
  navMorphText.textContent = `G${g2 ? 2 : 1} · ${pct}%`;
  gaugePct.textContent = `${pct}%`;
  gaugeFill.style.width = `${pct}%`;
  consolePct.textContent = `${pct}%`;
  consoleFill.style.width = `${pct}%`;
  consoleUmorph.textContent = (pct / 100).toFixed(2);
  consoleFormation.textContent = g2 ? "Galaxy II · Rift" : "Galaxy I · Spiral";
  chatTelemetrySub.textContent = `Phase ${g2 ? "II · Rift" : "I · Spiral"} · ${pct}% morphed`;
}

function updateSyncModeUI() {
  const manual = state.morphMode === "manual";
  syncModeLabel.textContent = manual ? "Manual Override" : "Scroll Coupled";
  consoleSyncBadge.textContent = manual ? "MANUAL LOCK" : "SCROLL-SYNCED";
  resumeScrollBtn.classList.toggle("hidden", !manual);
  journeySyncBtn.classList.toggle("hidden", !manual);
}

function updateMotionUI() {
  const rm = state.reducedMotion;
  motionToggleBtn.setAttribute("aria-pressed", String(rm));
  motionLabel.textContent = rm ? "Reduced" : "Motion";
  motionDot.className = rm ? "dot dot-violet" : "dot dot-cyan";
  mobileMotionBtn.textContent = rm ? "Motion: Reduced" : "Motion: Full";
  footerMotion.textContent = rm ? "Reduced" : "Full";
}

function toggleMorph() {
  state.morphMode = "manual";
  state.targetMorph = state.effectiveMorph < 0.5 ? 1 : 0;
  state.sectorPulse = 1.0;
  updateSyncModeUI();
}

function resumeScrollSync() {
  state.morphMode = "scroll";
  state.targetMorph = state.scrollProgress;
  updateSyncModeUI();
}

function focusSector(sectorId, targetMorph) {
  state.activeSectorId = sectorId;
  state.morphMode = "manual";
  state.targetMorph = Number(targetMorph);
  state.sectorPulse = 1.0;
  document.querySelectorAll(".sector-card").forEach((el) => {
    el.classList.toggle("is-active", el.dataset.sectorId === sectorId);
  });
  updateSyncModeUI();
}

// Scroll synchronization for Space Journey
function updateScrollSync() {
  const journey = document.getElementById("journey");
  if (!journey) return;
  const rect = journey.getBoundingClientRect();
  const vh = window.innerHeight;
  const start = vh * 0.5;
  const total = Math.max(1, rect.height);
  const progress = Math.max(0, Math.min(1, (start - rect.top) / total));
  state.scrollProgress = progress;

  if (state.morphMode === "scroll") {
    state.targetMorph = progress;
  } else if (Math.abs(progress - state.lastScrollProgress) > 0.035 && progress > 0.04) {
    state.morphMode = "scroll";
    state.targetMorph = progress;
    updateSyncModeUI();
  }
  state.lastScrollProgress = progress;

  const stageIdx = progress < 0.25 ? 0 : progress < 0.55 ? 1 : progress < 0.85 ? 2 : 3;
  const cards = document.querySelectorAll(".chapter-card");
  cards.forEach((card, idx) => {
    const active = idx === stageIdx;
    card.classList.toggle("is-active", active);
    if (active) {
      document.getElementById("console-stage-title").textContent = card.dataset.stageTitle;
      document.getElementById("console-stage-range").textContent = card.dataset.stageRange;
      document.getElementById("console-stage-telemetry").textContent = card.dataset.stageTelemetry;
    }
  });
}

window.addEventListener("scroll", updateScrollSync, { passive: true });
window.addEventListener("pointermove", (e) => {
  state.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  state.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
}, { passive: true });

mqReduced.addEventListener("change", (e) => {
  if (state.userMotionOverride === null) {
    state.reducedMotion = e.matches;
    updateMotionUI();
  }
});

// Wire controls
document.getElementById("hero-morph-btn").addEventListener("click", toggleMorph);
document.getElementById("nav-morph-pill").addEventListener("click", toggleMorph);
document.getElementById("journey-morph-btn").addEventListener("click", toggleMorph);
document.getElementById("mobile-morph-btn").addEventListener("click", () => {
  toggleMorph();
  document.getElementById("mobile-drawer").classList.add("hidden");
});

resumeScrollBtn.addEventListener("click", resumeScrollSync);
journeySyncBtn.addEventListener("click", resumeScrollSync);

const handleMotionToggle = () => {
  state.userMotionOverride = !state.reducedMotion;
  state.reducedMotion = state.userMotionOverride;
  updateMotionUI();
};
motionToggleBtn.addEventListener("click", handleMotionToggle);
mobileMotionBtn.addEventListener("click", handleMotionToggle);

const mobileToggle = document.getElementById("mobile-menu-toggle");
const mobileDrawer = document.getElementById("mobile-drawer");
mobileToggle.addEventListener("click", () => {
  const open = mobileDrawer.classList.toggle("hidden");
  mobileToggle.setAttribute("aria-expanded", String(!open));
});
document.querySelectorAll(".mobile-link").forEach((a) => {
  a.addEventListener("click", () => mobileDrawer.classList.add("hidden"));
});

document.querySelectorAll(".btn-sector-morph").forEach((btn) => {
  btn.addEventListener("click", () => {
    focusSector(btn.dataset.sectorId, btn.dataset.targetMorph);
  });
});

document.querySelectorAll(".btn-sector-ask").forEach((btn) => {
  btn.addEventListener("click", () => {
    focusSector(btn.dataset.sectorId, btn.dataset.targetMorph);
    openChatAndSend(btn.dataset.prompt);
  });
});

document.querySelectorAll(".quick-topic-btn, .chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => openChatAndSend(btn.dataset.prompt));
});

// ---------------- AETHER GEMINI CHATBOT ----------------

function setChatOpen(open) {
  state.chatOpen = open;
  chatPanel.classList.toggle("hidden", !open);
  chatLauncher.classList.toggle("hidden", open);
  if (open) setTimeout(() => chatInput.focus(), 80);
}

function appendFormattedMessage(bubbleEl, text) {
  bubbleEl.textContent = "";
  const lines = text.split("\n");
  lines.forEach((line, lIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    parts.forEach((part) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        const strong = document.createElement("strong");
        strong.style.color = "#a5f3fc";
        strong.textContent = part.slice(2, -2);
        bubbleEl.appendChild(strong);
      } else if (part.startsWith("`") && part.endsWith("`")) {
        const code = document.createElement("code");
        code.style.background = "rgba(255,255,255,0.1)";
        code.style.padding = "1px 5px";
        code.style.borderRadius = "4px";
        code.textContent = part.slice(1, -1);
        bubbleEl.appendChild(code);
      } else {
        bubbleEl.appendChild(document.createTextNode(part));
      }
    });
    if (lIdx < lines.length - 1) bubbleEl.appendChild(document.createElement("br"));
  });
}

function addMessageBubble(role, initialText = "") {
  const row = document.createElement("div");
  row.className = `msg-row ${role === "user" ? "msg-user" : "msg-assistant"}`;
  const bubble = document.createElement("div");
  bubble.className = "msg-bubble";
  if (initialText) appendFormattedMessage(bubble, initialText);
  else bubble.textContent = "...";
  row.appendChild(bubble);
  chatMessages.appendChild(row);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return { row, bubble };
}

async function sendChatMessage(text) {
  const trimmed = (text || "").trim();
  if (!trimmed || state.isStreaming) return;

  chatErrorStrip.classList.add("hidden");
  state.lastFailedPrompt = null;
  chatInput.value = "";
  state.isStreaming = true;
  chatSendBtn.disabled = true;

  addMessageBubble("user", trimmed);
  const { bubble: assistantBubble } = addMessageBubble("assistant", "");
  const historySnapshot = [...state.history];
  let accumulated = "";

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: trimmed,
        previousInteractionId: state.interactionId,
        history: historySnapshot,
        galaxyContext: {
          activeGalaxy: Math.round(state.effectiveMorph * 100) >= 50 ? 2 : 1,
          morphPercent: Math.round(state.effectiveMorph * 100),
          morphMode: state.morphMode,
          activeSector: state.activeSectorId,
        },
      }),
    });

    if (!res.ok) {
      let errData = {};
      try { errData = await res.json(); } catch {}
      const errMsg = errData.error || `HTTP ${res.status} error from /api/chat`;
      assistantBubble.classList.add("is-error");
      assistantBubble.textContent = errMsg;
      state.lastFailedPrompt = trimmed;
      chatErrorText.textContent = errMsg;
      chatErrorStrip.classList.remove("hidden");
      if (errData.code === "MISSING_API_KEY") {
        chatApiBadge.textContent = "Key Needed";
        chatApiBadge.classList.add("is-warn");
        chatKeyWarning.classList.remove("hidden");
      }
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";

      for (const frame of frames) {
        const line = frame.split("\n").find((l) => l.startsWith("data: "));
        if (!line) continue;
        try {
          const ev = JSON.parse(line.slice(6));
          if (ev.type === "meta" && ev.interactionId) {
            state.interactionId = ev.interactionId;
          } else if (ev.type === "delta" && ev.text) {
            accumulated += ev.text;
            appendFormattedMessage(assistantBubble, accumulated);
            chatMessages.scrollTop = chatMessages.scrollHeight;
          } else if (ev.type === "done") {
            if (ev.interactionId) state.interactionId = ev.interactionId;
            chatApiBadge.textContent = "Gemini 4";
            chatApiBadge.classList.remove("is-warn");
            chatKeyWarning.classList.add("hidden");
          } else if (ev.type === "error") {
            const msg = ev.error || "Stream error from Gemini API.";
            if (!accumulated) {
              assistantBubble.classList.add("is-error");
              assistantBubble.textContent = msg;
            }
            state.lastFailedPrompt = trimmed;
            chatErrorText.textContent = msg;
            chatErrorStrip.classList.remove("hidden");
          }
        } catch {}
      }
    }

    if (accumulated) {
      state.history.push({ role: "user", content: trimmed });
      state.history.push({ role: "assistant", content: accumulated });
      chatStarterChips.classList.add("hidden");
    }
  } catch (err) {
    const msg = err?.message || "Network error communicating with Aether.";
    assistantBubble.classList.add("is-error");
    assistantBubble.textContent = msg;
    state.lastFailedPrompt = trimmed;
    chatErrorText.textContent = msg;
    chatErrorStrip.classList.remove("hidden");
  } finally {
    state.isStreaming = false;
    chatSendBtn.disabled = false;
  }
}

function openChatAndSend(prompt) {
  setChatOpen(true);
  if (prompt) sendChatMessage(prompt);
}

chatLauncher.addEventListener("click", () => setChatOpen(true));
document.getElementById("nav-aether-btn").addEventListener("click", () => setChatOpen(true));
document.getElementById("launch-aether-intro-btn").addEventListener("click", () => setChatOpen(true));
document.getElementById("mobile-aether-btn").addEventListener("click", () => {
  mobileDrawer.classList.add("hidden");
  setChatOpen(true);
});
document.getElementById("hero-ask-btn").addEventListener("click", () => {
  openChatAndSend("Welcome! Give me a brief tour of Galaxy I and Galaxy II in this observatory.");
});
chatCloseBtn.addEventListener("click", () => setChatOpen(false));
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && state.chatOpen) setChatOpen(false);
});

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendChatMessage(chatInput.value);
});

chatRetryBtn.addEventListener("click", () => {
  if (state.lastFailedPrompt) sendChatMessage(state.lastFailedPrompt);
});

chatClearBtn.addEventListener("click", () => {
  state.interactionId = null;
  state.history = [];
  state.lastFailedPrompt = null;
  chatErrorStrip.classList.add("hidden");
  chatStarterChips.classList.remove("hidden");
  chatMessages.innerHTML = "";
  addMessageBubble(
    "assistant",
    "Neural link recalibrated. Ask **Aether** anything about the galaxy transformation, astrophysics, or our GLSL shader pipeline."
  );
});

// Probe server Gemini API readiness
fetch("/api/chat")
  .then((r) => r.json())
  .then((data) => {
    if (!data.configured) {
      chatApiBadge.textContent = "Key Needed";
      chatApiBadge.classList.add("is-warn");
      chatKeyWarning.classList.remove("hidden");
    }
  })
  .catch(() => {});

// Initialize 3D Galaxy & Safety Loader Timeout
const dismissLoader = () => loadingOverlay.classList.add("is-done");
setTimeout(dismissLoader, 1600);
updateMotionUI();
updateSyncModeUI();
updateScrollSync();

initGalaxyEngine(state, {
  onReady: () => setTimeout(dismissLoader, state.reducedMotion ? 80 : 300),
  onMorphUpdate: updateMorphUI,
  onFps: (fps) => {
    fpsReadout.textContent = `${fps} FPS`;
  },
  onRendererMode: (mode, count) => {
    const formatted = count.toLocaleString();
    particleCountText.textContent = formatted;
    footerParticles.textContent = formatted;
    if (mode === "fallback") {
      rendererStatus.textContent = "2D Cosmic Fallback";
      footerRenderer.textContent = "2D Fallback";
      fpsReadout.classList.add("hidden");
    } else {
      rendererStatus.textContent = `${Math.round(count / 1000)}k GPU Particles`;
      footerRenderer.textContent = "WebGL GPU";
    }
  },
});
