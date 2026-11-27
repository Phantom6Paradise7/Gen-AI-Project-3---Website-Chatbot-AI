"""
gemini_service.py

Server-side Gemini API integration using the official google-genai SDK
(Interactions API with gemini-4-hydrogen, multi-turn chaining, and SSE streaming).
"""

import json
import os
from typing import Any, Generator

MODEL_ID = os.environ.get("GEMINI_MODEL", "gemini-4-hydrogen")


def get_api_key() -> str:
    """Read GEMINI_API_KEY from the server environment."""
    return os.environ.get("GEMINI_API_KEY", "").strip()


def is_key_configured() -> bool:
    """Return True if a real GEMINI_API_KEY is available on the server."""
    key = get_api_key()
    return bool(key and key != "your_gemini_api_key_here")


def build_system_instruction(ctx: dict[str, Any] | None) -> str:
    """Construct telemetry-aware system instructions for Aether."""
    ctx = ctx or {}
    active_galaxy = ctx.get("activeGalaxy", 1)
    galaxy_label = (
        "Galaxy II: Bipolar Nebula Rift & Exoplanet Singularity"
        if active_galaxy == 2
        else "Galaxy I: Spiral Nexus (NGC-AE1)"
    )
    morph_pct = ctx.get("morphPercent", 0)
    morph_mode = ctx.get("morphMode", "scroll")
    active_sector = ctx.get("activeSector")
    sector_note = (
        f"Focused cosmic sector: {active_sector}."
        if active_sector
        else "Viewing full cosmic field."
    )

    return (
        "You are Aether, the sentient cosmic intelligence and astrophysics guide "
        "inside the AETHER AI 3D observatory. "
        "Tone: eloquent, insightful, scientifically grounded yet awe-inspiring, "
        "concise and clear. "
        "Capabilities: explain astrophysics, galactic morphology, stellar nurseries, "
        "singularities, exoplanets, and the real-time WebGL/GLSL GPU particle morphing "
        "technology powering this observatory (dual-buffer position/color interpolation "
        "across 52,000 star particles and 3,000 nebula cloud sprites). "
        f"Live Telemetry Context: The observer is currently viewing {galaxy_label} "
        f"(Morph progress: {morph_pct}%, Mode: {morph_mode}). {sector_note} "
        "Keep responses well-structured, under 220 words unless asked for deep "
        "technical detail, and maintain multi-turn continuity."
    )


def history_to_steps(
    history: list[dict[str, str]], latest_message: str
) -> list[dict[str, Any]]:
    """Convert recent client message history into Gemini Interaction Step dicts."""
    steps: list[dict[str, Any]] = []
    for item in history[-14:]:
        role = item.get("role")
        text = item.get("content", "").strip()
        if not text:
            continue
        if role == "assistant":
            steps.append(
                {
                    "type": "model_output",
                    "content": [{"type": "text", "text": text}],
                }
            )
        elif role == "user":
            steps.append(
                {
                    "type": "user_input",
                    "content": [{"type": "text", "text": text}],
                }
            )
    steps.append(
        {
            "type": "user_input",
            "content": [{"type": "text", "text": latest_message}],
        }
    )
    return steps


def _sse_line(payload: dict[str, Any]) -> str:
    return f"data: {json.dumps(payload)}\n\n"


def stream_chat_events(
    message: str,
    previous_interaction_id: str | None,
    history: list[dict[str, str]],
    galaxy_context: dict[str, Any] | None,
) -> Generator[str, None, None]:
    """Yield SSE-formatted chunks from Gemini 4 Hydrogen Interactions API."""
    from google import genai

    client = genai.Client(api_key=get_api_key())
    system_instruction = build_system_instruction(galaxy_context)
    gen_config = {"temperature": 0.75, "max_output_tokens": 1024}

    def open_stream(use_previous_id: bool):
        if use_previous_id and previous_interaction_id:
            return client.interactions.create(
                model=MODEL_ID,
                input=message,
                previous_interaction_id=previous_interaction_id,
                system_instruction=system_instruction,
                generation_config=gen_config,
                stream=True,
            )

        payload: Any = (
            history_to_steps(history, message) if history else message
        )
        return client.interactions.create(
            model=MODEL_ID,
            input=payload,
            system_instruction=system_instruction,
            generation_config=gen_config,
            stream=True,
        )

    try:
        try:
            gemini_stream = open_stream(bool(previous_interaction_id))
        except Exception:
            if previous_interaction_id:
                gemini_stream = open_stream(False)
            else:
                raise

        latest_interaction_id: str | None = None

        for event in gemini_stream:
            ev_type = getattr(event, "event_type", None)
            if ev_type == "interaction.created":
                interaction = getattr(event, "interaction", None)
                interaction_id = getattr(interaction, "id", None)
                if interaction_id:
                    latest_interaction_id = interaction_id
                    yield _sse_line(
                        {"type": "meta", "interactionId": interaction_id}
                    )
            elif ev_type == "step.delta":
                delta = getattr(event, "delta", None)
                if getattr(delta, "type", None) == "text":
                    text_chunk = getattr(delta, "text", "")
                    if text_chunk:
                        yield _sse_line({"type": "delta", "text": text_chunk})
            elif ev_type == "interaction.completed":
                interaction = getattr(event, "interaction", None)
                interaction_id = getattr(interaction, "id", None)
                if interaction_id:
                    latest_interaction_id = interaction_id
                yield _sse_line(
                    {"type": "done", "interactionId": latest_interaction_id}
                )
            elif ev_type == "error":
                err_obj = getattr(event, "error", None)
                err_msg = getattr(
                    err_obj,
                    "message",
                    "Gemini encountered an error while generating a response.",
                )
                yield _sse_line(
                    {
                        "type": "error",
                        "error": err_msg,
                        "code": "STREAM_ERROR",
                    }
                )
    except Exception as exc:
        yield _sse_line(
            {
                "type": "error",
                "error": str(exc) or "Failed to communicate with Gemini API.",
                "code": "GEMINI_API_ERROR",
            }
        )
