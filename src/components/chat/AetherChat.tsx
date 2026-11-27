"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Bot,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useCosmic } from "@/context/CosmicContext";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
}

const STARTER_PROMPTS = [
  "Explain how Galaxy I morphs into Galaxy II",
  "What happens inside the Bipolar Nebula Rift?",
  "How does the GLSL particle shader work?",
  "Tell me about the Exoplanet Horizon sector",
];

function renderFormattedText(text: string) {
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, partIdx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={partIdx} className="font-semibold text-cyan-200">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={partIdx}
                className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.82em] text-cyan-300"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={partIdx}>{part}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export function AetherChat() {
  const {
    isChatOpen,
    setChatOpen,
    pendingPrompt,
    consumePendingPrompt,
    activeGalaxy,
    morphPercent,
    morphMode,
    activeSectorId,
    reducedMotion,
  } = useCosmic();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Greetings, Voyager. I am **Aether**, your Gemini-powered cosmic intelligence. Ask me about the **Spiral Nexus**, the **Bipolar Nebula Rift**, astrophysics, or the GPU shaders morphing this universe.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [interactionId, setInteractionId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<{
    message: string;
    code?: string;
    lastUserText?: string;
  } | null>(null);
  const [apiStatus, setApiStatus] = useState<"checking" | "ready" | "unconfigured">(
    "checking"
  );

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Probe server health without exposing any secret
  useEffect(() => {
    let active = true;
    fetch("/api/chat")
      .then((res) => res.json())
      .then((data: { configured?: boolean }) => {
        if (!active) return;
        setApiStatus(data.configured ? "ready" : "unconfigured");
      })
      .catch(() => {
        if (active) setApiStatus("checking");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [messages, isStreaming, reducedMotion]);

  useEffect(() => {
    if (isChatOpen) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isChatOpen]);

  // Escape key closes drawer cleanly
  useEffect(() => {
    if (!isChatOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setChatOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isChatOpen, setChatOpen]);

  const sendMessage = useCallback(
    async (textToSend: string) => {
      const trimmed = textToSend.trim();
      if (!trimmed || isStreaming) return;

      setErrorBanner(null);
      setInput("");

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: trimmed,
      };
      const assistantId = `aether-${Date.now()}`;
      const historySnapshot = messages
        .filter((m) => m.id !== "welcome" && !m.isError)
        .map((m) => ({ role: m.role, content: m.content }));

      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: assistantId, role: "assistant", content: "" },
      ]);
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            message: trimmed,
            previousInteractionId: interactionId,
            history: historySnapshot,
            galaxyContext: {
              activeGalaxy,
              morphPercent,
              morphMode,
              activeSector: activeSectorId,
            },
          }),
        });

        if (!res.ok) {
          let errPayload: { error?: string; code?: string } = {};
          try {
            errPayload = (await res.json()) as { error?: string; code?: string };
          } catch {
            errPayload = { error: `HTTP ${res.status} error from /api/chat` };
          }
          const errMessage =
            errPayload.error || "Unable to reach Aether intelligence.";
          setErrorBanner({
            message: errMessage,
            code: errPayload.code,
            lastUserText: trimmed,
          });
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: errMessage,
                    isError: true,
                  }
                : m
            )
          );
          if (errPayload.code === "MISSING_API_KEY") {
            setApiStatus("unconfigured");
          }
          return;
        }

        if (!res.body) {
          throw new Error("Response stream unavailable.");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split("\n\n");
          buffer = events.pop() ?? "";

          for (const rawEvent of events) {
            const line = rawEvent
              .split("\n")
              .find((l) => l.startsWith("data: "));
            if (!line) continue;

            try {
              const payload = JSON.parse(line.slice(6)) as {
                type: string;
                text?: string;
                interactionId?: string | null;
                error?: string;
                code?: string;
              };

              if (payload.type === "meta" && payload.interactionId) {
                setInteractionId(payload.interactionId);
              } else if (payload.type === "delta" && payload.text) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? { ...m, content: m.content + payload.text }
                      : m
                  )
                );
              } else if (payload.type === "done") {
                if (payload.interactionId) {
                  setInteractionId(payload.interactionId);
                }
                setApiStatus("ready");
              } else if (payload.type === "error") {
                const msg =
                  payload.error || "Stream interrupted by Gemini API.";
                setErrorBanner({
                  message: msg,
                  code: payload.code,
                  lastUserText: trimmed,
                });
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? {
                          ...m,
                          content: m.content || msg,
                          isError: !m.content,
                        }
                      : m
                  )
                );
              }
            } catch {
              // Ignore malformed partial SSE frames
            }
          }
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        const msg =
          err instanceof Error
            ? err.message
            : "Network error communicating with Aether.";
        setErrorBanner({
          message: msg,
          code: "NETWORK_ERROR",
          lastUserText: trimmed,
        });
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: msg, isError: true }
              : m
          )
        );
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [
      isStreaming,
      messages,
      interactionId,
      activeGalaxy,
      morphPercent,
      morphMode,
      activeSectorId,
    ]
  );

  // Consume external prompts triggered from sector cards or AI Intro section
  useEffect(() => {
    if (isChatOpen && pendingPrompt && !isStreaming) {
      const prompt = pendingPrompt;
      const timer = setTimeout(() => {
        consumePendingPrompt();
        void sendMessage(prompt);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isChatOpen, pendingPrompt, isStreaming, consumePendingPrompt, sendMessage]);

  const handleReset = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
    setInteractionId(null);
    setErrorBanner(null);
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Neural link recalibrated. Ask **Aether** anything about the galaxy transformation, astrophysics, or our WebGL shader pipeline.",
      },
    ]);
  };

  const handleRetry = () => {
    if (!errorBanner?.lastUserText || isStreaming) return;
    const retryText = errorBanner.lastUserText;
    // Remove failed trailing pair so history stays clean
    setMessages((prev) => prev.slice(0, -2));
    setErrorBanner(null);
    sendMessage(retryText);
  };

  return (
    <>
      {/* Floating Aether Launch Pill */}
      <AnimatePresence>
        {!isChatOpen && (
          <motion.button
            type="button"
            initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 16, scale: 0.94 }}
            transition={{ duration: 0.25 }}
            onClick={() => setChatOpen(true)}
            aria-label="Open Aether AI Assistant"
            data-testid="aether-chat-launcher"
            className="fixed bottom-5 right-5 z-50 group flex items-center gap-3 rounded-full border border-cyan-400/35 bg-[#060916]/80 px-5 py-3 text-sm font-medium text-white shadow-[0_0_32px_rgba(34,211,238,0.28)] backdrop-blur-xl transition-all hover:border-cyan-300/70 hover:shadow-[0_0_40px_rgba(139,92,246,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <span className="relative flex h-2.5 w-2.5">
              {!reducedMotion && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
              )}
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-400" />
            </span>
            <Sparkles className="h-4 w-4 text-cyan-300 transition-transform group-hover:rotate-12" />
            <span className="tracking-wide">Ask Aether</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Glassmorphism Chat Drawer */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.aside
            initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            aria-label="Aether AI Cosmic Chatbot"
            data-testid="aether-chat-panel"
            className="fixed inset-x-3 bottom-3 top-20 z-50 flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#050814]/85 shadow-[0_24px_80px_rgba(0,0,0,0.75),0_0_45px_rgba(59,130,246,0.22)] backdrop-blur-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:top-auto sm:h-[600px] sm:w-[420px]"
          >
            {/* Top radiant accent hairline */}
            <div className="h-[2px] w-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-violet-600/25">
                  <Bot className="h-4.5 w-4.5 text-cyan-300" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold tracking-wide text-white">
                      AETHER
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                        apiStatus === "unconfigured"
                          ? "border border-amber-400/30 bg-amber-500/10 text-amber-300"
                          : "border border-cyan-400/30 bg-cyan-500/10 text-cyan-300"
                      }`}
                    >
                      {apiStatus === "unconfigured"
                        ? "Key Needed"
                        : "Gemini 4"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Phase {activeGalaxy === 1 ? "I · Spiral" : "II · Rift"} ·{" "}
                    {morphPercent}% morphed
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setChatOpen(false)}
                  title="Close Aether chat"
                  aria-label="Close Aether chat"
                  data-testid="aether-chat-close"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Missing API Key Banner */}
            {apiStatus === "unconfigured" && !errorBanner && (
              <div className="border-b border-amber-500/20 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>
                    Server <code className="font-mono">GEMINI_API_KEY</code> is
                    not set yet. Add it to{" "}
                    <code className="font-mono">.env.local</code> for live
                    Gemini responses.
                  </span>
                </div>
              </div>
            )}

            {/* Message Feed */}
            <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                      msg.role === "user"
                        ? "rounded-br-sm border border-blue-400/30 bg-gradient-to-br from-blue-600/40 to-violet-600/40 text-white"
                        : msg.isError
                        ? "rounded-bl-sm border border-rose-500/30 bg-rose-950/40 text-rose-200"
                        : "rounded-bl-sm border border-white/10 bg-white/[0.05] text-slate-200"
                    }`}
                  >
                    {msg.content ? (
                      renderFormattedText(msg.content)
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-cyan-300">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400 [animation-delay:150ms]" />
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-400 [animation-delay:300ms]" />
                      </span>
                    )}
                  </div>
                </div>
              ))}
              <div ref={scrollEndRef} />
            </div>

            {/* Error Retry Strip */}
            {errorBanner && (
              <div className="flex items-center justify-between gap-2 border-t border-rose-500/25 bg-rose-950/35 px-4 py-2 text-xs text-rose-200">
                <span className="truncate">{errorBanner.message}</span>
                {errorBanner.lastUserText && (
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-rose-400/30 bg-rose-500/20 px-2.5 py-1 font-medium text-rose-100 hover:bg-rose-500/30"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Retry
                  </button>
                )}
              </div>
            )}

            {/* Starter Prompt Chips */}
            {messages.length <= 2 && (
              <div className="flex gap-1.5 overflow-x-auto border-t border-white/5 px-4 py-2.5 no-scrollbar">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => sendMessage(prompt)}
                    className="shrink-0 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-[11px] text-cyan-200 transition hover:border-cyan-400/50 hover:bg-cyan-500/20 disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2 border-t border-white/10 bg-black/30 p-3"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Aether about the cosmos..."
                disabled={isStreaming}
                data-testid="aether-chat-input"
                className="flex-1 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-sm text-white placeholder-slate-400 transition focus:border-cyan-400/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isStreaming || !input.trim()}
                aria-label="Send message"
                data-testid="aether-chat-send"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-600 text-white shadow-[0_0_20px_rgba(56,189,248,0.35)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
