"""
app.py

Python Flask server for AETHER AI:
    GET  /          - Renders the 3D GPU Galaxy Observatory & Aether Chatbot UI
    GET  /api/chat  - Reports server Gemini API readiness without exposing secrets
    POST /api/chat  - Streams multi-turn Gemini 4 Hydrogen responses over SSE
"""

import os

from dotenv import load_dotenv
from flask import Flask, Response, jsonify, render_template, request, stream_with_context

from galaxy_config import JOURNEY_STAGES, SECTORS, STARTER_PROMPTS
from gemini_service import MODEL_ID, is_key_configured, stream_chat_events

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env.local"))
load_dotenv(os.path.join(BASE_DIR, ".env"))

app = Flask(__name__)


@app.route("/")
def home():
    """Render the AETHER AI observatory frontend."""
    return render_template(
        "index.html",
        sectors=SECTORS,
        journey_stages=JOURNEY_STAGES,
        starter_prompts=STARTER_PROMPTS,
    )


@app.route("/api/chat", methods=["GET"])
def chat_health():
    """Return non-sensitive Gemini configuration status."""
    return jsonify(
        {
            "configured": is_key_configured(),
            "model": MODEL_ID,
        }
    )


@app.route("/api/chat", methods=["POST"])
def chat():
    """Validate chat payload and stream multi-turn Gemini SSE responses."""
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return (
            jsonify(
                {"error": "Invalid JSON request body.", "code": "BAD_REQUEST"}
            ),
            400,
        )

    raw_message = body.get("message", "")
    message = raw_message.strip() if isinstance(raw_message, str) else ""
    if not message:
        return (
            jsonify(
                {"error": "Message cannot be empty.", "code": "EMPTY_MESSAGE"}
            ),
            400,
        )
    if len(message) > 4000:
        return (
            jsonify(
                {
                    "error": "Message exceeds the 4,000-character limit.",
                    "code": "MESSAGE_TOO_LONG",
                }
            ),
            400,
        )

    if not is_key_configured():
        return (
            jsonify(
                {
                    "error": (
                        "Server GEMINI_API_KEY is not configured. Add "
                        "GEMINI_API_KEY to .env.local or your environment and "
                        "restart the server to enable live Gemini responses."
                    ),
                    "code": "MISSING_API_KEY",
                }
            ),
            503,
        )

    raw_history = body.get("history")
    history = []
    if isinstance(raw_history, list):
        for item in raw_history:
            if (
                isinstance(item, dict)
                and item.get("role") in ("user", "assistant")
                and isinstance(item.get("content"), str)
                and item["content"].strip()
            ):
                history.append(
                    {
                        "role": item["role"],
                        "content": item["content"].strip(),
                    }
                )

    prev_id = body.get("previousInteractionId")
    previous_interaction_id = (
        prev_id.strip()
        if isinstance(prev_id, str) and prev_id.strip()
        else None
    )

    galaxy_context = (
        body.get("galaxyContext")
        if isinstance(body.get("galaxyContext"), dict)
        else {}
    )

    return Response(
        stream_with_context(
            stream_chat_events(
                message=message,
                previous_interaction_id=previous_interaction_id,
                history=history,
                galaxy_context=galaxy_context,
            )
        ),
        mimetype="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="127.0.0.1", port=port, debug=True)
