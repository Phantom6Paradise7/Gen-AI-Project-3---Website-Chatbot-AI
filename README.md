# AETHER AI — Python 3D Galaxy Morphing & Gemini Chatbot

An immersive 3D galaxy website powered by a **Python Flask** backend, **Three.js + custom GLSL GPU particle morphing shaders**, scroll-synchronized space journey choreography, and **Aether**—a multi-turn **Gemini 4 Hydrogen** chatbot.

## Project Structure

- `app.py` — Flask server (`/`, `GET /api/chat`, `POST /api/chat` SSE streaming)
- `gemini_service.py` — Server-side `google-genai` integration (`GEMINI_API_KEY`, multi-turn `previous_interaction_id` + `history` fallback)
- `galaxy_config.py` — Cosmic sectors, space journey chapters, and starter prompts
- `templates/index.html` — Responsive single-page observatory UI with glassmorphism Aether chat drawer
- `static/js/galaxy.js` — Three.js + GLSL GPU particle morphing engine (`52,000` stars + `3,000` nebula clouds + WebGL 2D Canvas fallback)
- `static/js/app.js` — Scroll-coupled morph sync, `MORPH GALAXY` toggle, reduced-motion support, and streaming Aether chat client
- `static/css/style.css` — Deep-space black, electric blue, violet, and cyan glassmorphic styling
- `static/images/` — Galaxy I & Galaxy II visual assets for sector previews and WebGL fallback

## Run Locally

1. Create and activate a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Set `GEMINI_API_KEY` in `.env.local` (see `.env.example`) or export it:
   ```bash
   export GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. Start the Flask server:
   ```bash
   python app.py
   ```

5. Open [http://127.0.0.1:5000](http://127.0.0.1:5000) in your browser.
