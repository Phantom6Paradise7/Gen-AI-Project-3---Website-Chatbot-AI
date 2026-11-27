# AETHER AI — 3D GPU Galaxy Morphing & Gemini Observatory

An immersive Next.js 3D galaxy website built with **Three.js**, **React Three Fiber**, custom **GLSL particle morphing shaders**, **Framer Motion**, and **Aether**—a multi-turn **Gemini** astrophysics chatbot.

## Features

- **GPU Particle Morphing (`uMorph`)**: 52,000 star particles (28,000 adaptive on lower-core/mobile devices) and 3,000 volumetric nebula cloud sprites interpolate positions and RGB colors directly in GLSL vertex/fragment shaders between **Galaxy I (Spiral Nexus)** and **Galaxy II (Bipolar Nebula Rift & Exoplanet Horizon)**.
- **Scroll Sync & Manual Control**: Synchronizes particle morphing and camera trajectories with scroll progress across the Cinematic Space Journey, plus a manual **MORPH GALAXY** toggle and **Resume Scroll Sync** control.
- **Aether AI Chatbot**: Responsive glassmorphism drawer powered by `@google/genai` (`gemini-4-hydrogen` Interactions API) with SSE streaming, multi-turn context (`previous_interaction_id` + history fallback), live galaxy telemetry context, and server-side `GEMINI_API_KEY`.
- **Resilience & Accessibility**: WebGL capability detection, `WebGLErrorBoundary`, interactive 2D Canvas + dual-image cosmic fallback, `prefers-reduced-motion` support + manual Motion toggle, and loading/error states.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` (see `.env.example`):
   ```bash
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.
