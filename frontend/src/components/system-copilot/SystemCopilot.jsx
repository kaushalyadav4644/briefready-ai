
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  X,
  Minus,
  Send,
  Sparkles,
  User,
  Trash2,
  ArrowUpRight,
  MessageCircle,
  LoaderCircle
} from "lucide-react";

import api from "../../services/api";

const suggestions = [
  "What is BriefReady AI?",
  "How does readiness work?",
  "Explain Scope Guard",
  "How does the dependency graph work?",
  "What features are available?"
];

const welcomeMessage = {
  role: "assistant",
  content:
    "Hello! 👋 I'm your BriefReady AI System Copilot. I can explain your system, its features, workflows, and technical concepts. What would you like to know?",
  time: new Date()
};

export default function SystemCopilot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([welcomeMessage]);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      inputRef.current?.focus();
    }
  }, [isOpen, isMinimized]);

  const sendMessage = async (text = message) => {
    const trimmedMessage = text.trim();

    if (!trimmedMessage || loading) return;

    const userMessage = {
      role: "user",
      content: trimmedMessage,
      time: new Date()
    };

    setMessages(previous => [...previous, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const response = await api.post("/system-copilot", {
        message: trimmedMessage
      });

      const answer = response.data?.data?.answer;

      if (!answer) {
        throw new Error("Invalid chatbot response.");
      }

      setMessages(previous => [
        ...previous,
        {
          role: "assistant",
          content: answer,
          source: response.data.data.source,
          time: new Date()
        }
      ]);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "I couldn't connect to the server. Please try again.";

      setMessages(previous => [
        ...previous,
        {
          role: "assistant",
          content: errorMessage,
          isError: true,
          time: new Date()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([welcomeMessage]);
  };

  const formatTime = time =>
    new Date(time).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

  const formatAnswer = content => {
    return content.split("\n").map((line, index) => {
      const trimmed = line.trim();

      if (!trimmed) {
        return <div key={index} className="h-2" />;
      }

      if (trimmed.startsWith("## ")) {
        return (
          <h3
            key={index}
            className="mb-2 mt-3 text-sm font-bold text-violet-300"
          >
            {trimmed.replace("## ", "")}
          </h3>
        );
      }

      if (trimmed.startsWith("### ")) {
        return (
          <p
            key={index}
            className="mb-1 mt-2 text-xs font-bold text-slate-200"
          >
            {trimmed.replace("### ", "")}
          </p>
        );
      }

      const formatted = trimmed.split(/(\*\*.*?\*\*)/g);

      return (
        <p
          key={index}
          className="mb-1 text-[13px] leading-6 text-slate-300"
        >
          {formatted.map((part, partIndex) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={partIndex} className="font-semibold text-white">
                {part.slice(2, -2)}
              </strong>
            ) : (
              part.replace(/^[-•]\s*/, "• ")
            )
          )}
        </p>
      );
    });
  };

  return (
    <>
      {/* Floating launcher */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5 }}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              setIsOpen(true);
              setIsMinimized(false);
            }}
            className="fixed bottom-6 right-6 z-[9999] flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-[0_10px_40px_rgba(139,92,246,0.4)] transition"
            aria-label="Open BriefReady AI Copilot"
          >
            <Bot size={29} />

            <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-[#080B16] bg-emerald-400" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className={`fixed bottom-5 right-5 z-[9999] flex w-[calc(100vw-40px)] max-w-[410px] flex-col overflow-hidden rounded-2xl border border-violet-400/20 bg-[#0D1324] shadow-[0_20px_80px_rgba(0,0,0,0.65)] ${
              isMinimized ? "h-[72px]" : "h-[min(650px,85vh)]"
            }`}
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-gradient-to-r from-violet-600/20 to-indigo-600/10 px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/20">
                  <Sparkles size={22} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white">
                    BriefReady Copilot
                  </h3>

                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="text-[11px] text-slate-400">
                      System assistant
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {!isMinimized && (
                  <button
                    onClick={clearChat}
                    title="Clear conversation"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                  >
                    <Trash2 size={16} />
                  </button>
                )}

                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  title="Minimize"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <Minus size={17} />
                </button>

                <button
                  onClick={() => setIsOpen(false)}
                  title="Close"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages */}
                <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
                  <div className="mb-4 text-center">
                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[10px] text-slate-500">
                      YOUR SYSTEM ASSISTANT
                    </span>
                  </div>

                  {messages.map((item, index) => (
                    <div
                      key={index}
                      className={`flex gap-2.5 ${
                        item.role === "user"
                          ? "flex-row-reverse"
                          : "flex-row"
                      }`}
                    >
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          item.role === "user"
                            ? "bg-slate-700 text-white"
                            : "bg-violet-500/15 text-violet-300"
                        }`}
                      >
                        {item.role === "user" ? (
                          <User size={16} />
                        ) : (
                          <Bot size={17} />
                        )}
                      </div>

                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-3 ${
                          item.role === "user"
                            ? "rounded-tr-sm bg-violet-600 text-white"
                            : "rounded-tl-sm border border-white/[0.07] bg-[#151D33]"
                        }`}
                      >
                        <div>
                          {item.role === "user" ? (
                            <p className="whitespace-pre-wrap text-[13px] leading-6">
                              {item.content}
                            </p>
                          ) : (
                            <div className={item.isError ? "text-red-300" : ""}>
                              {formatAnswer(item.content)}
                            </div>
                          )}
                        </div>

                        <p
                          className={`mt-2 text-[9px] ${
                            item.role === "user"
                              ? "text-violet-200"
                              : "text-slate-500"
                          }`}
                        >
                          {formatTime(item.time)}
                        </p>
                      </div>
                    </div>
                  ))}

                  {loading && (
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
                        <Bot size={17} />
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-[#151D33] px-4 py-3">
                        <LoaderCircle
                          size={15}
                          className="animate-spin text-violet-400"
                        />
                        <span className="text-xs text-slate-400">
                          Thinking...
                        </span>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Suggestions */}
                {messages.length === 1 && (
                  <div className="shrink-0 border-t border-white/[0.06] px-4 py-3">
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Try asking
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          disabled={loading}
                          onClick={() => sendMessage(suggestion)}
                          className="rounded-full border border-violet-400/20 bg-violet-500/[0.06] px-3 py-1.5 text-[10px] text-violet-200 transition hover:border-violet-400/50 hover:bg-violet-500/15 disabled:opacity-50"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Input */}
                <div className="shrink-0 border-t border-white/10 bg-[#101629] p-3">
                  <form
                    onSubmit={event => {
                      event.preventDefault();
                      sendMessage();
                    }}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#080B16] p-2 focus-within:border-violet-500/60"
                  >
                    <input
                      ref={inputRef}
                      value={message}
                      onChange={event => setMessage(event.target.value)}
                      placeholder="Ask anything about BriefReady AI..."
                      maxLength={1000}
                      disabled={loading}
                      className="min-w-0 flex-1 bg-transparent px-2 py-2 text-xs text-white outline-none placeholder:text-slate-600 disabled:opacity-50"
                    />

                    <button
                      type="submit"
                      disabled={!message.trim() || loading}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Send size={15} />
                    </button>
                  </form>

                  <div className="mt-2 flex items-center justify-between px-1">
                    <span className="text-[9px] text-slate-600">
                      Powered by BriefReady AI Knowledge
                    </span>
                    <span className="text-[9px] text-slate-600">
                      {message.length}/1000
                    </span>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
