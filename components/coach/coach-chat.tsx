"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Bot, User, ThumbsUp, ThumbsDown } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import type { CoachPersona } from "@/app/(app)/coach/page";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  feedbackRating?: "up" | "down" | null;
};

type CoachChatProps = {
  persona: CoachPersona;
  feedback?: { advice: string; rating: "up" | "down" }[];
  onFeedback?: (advice: string, rating: "up" | "down") => void;
  toneInstructions?: { phrasesToUse?: string[]; phrasesToAvoid?: string[]; customTone?: string };
};

export function CoachChat({ persona, feedback = [], onFeedback, toneInstructions }: CoachChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const rateFeedback = (messageId: string, rating: "up" | "down") => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, feedbackRating: m.feedbackRating === rating ? null : rating } : m
      )
    );
    const msg = messages.find((m) => m.id === messageId);
    if (msg && onFeedback) {
      onFeedback(msg.content.slice(0, 200), rating);
    }
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/coach/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage.content,
          persona,
          conversationHistory: messages,
          feedback,
          toneInstructions,
        }),
      });

      if (!response.ok) throw new Error("Failed to get coach response");

      const data = await response.json();

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "Sorry, I'm having trouble connecting right now. Please try again in a moment.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <section className="surface-card glass-highlight flex h-[600px] flex-col p-5">
      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
          <Bot className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h2 className="font-medium text-foreground">
            {persona === "tough-sergeant" && "Sergeant Coach"}
            {persona === "supportive-friend" && "Friend Coach"}
            {persona === "expert-companion" && "Expert Coach"}
          </h2>
          <p className="text-xs text-muted">
            {persona === "tough-sergeant" && "Discipline and accountability"}
            {persona === "supportive-friend" && "Support and encouragement"}
            {persona === "expert-companion" && "Data-driven guidance"}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <Bot className="mx-auto h-12 w-12 text-muted" />
              <h3 className="mt-4 text-lg font-medium text-foreground">Start a conversation</h3>
              <p className="mt-2 text-sm text-muted">
                Ask me anything about your trading. I&apos;ll analyze your recent history and provide personalized advice.
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-3",
                message.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {message.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10">
                  <Bot className="h-4 w-4 text-accent" />
                </div>
              )}

              <div className="max-w-[80%]">
                <div
                  className={cn(
                    "rounded-2xl px-4 py-3",
                    message.role === "user"
                      ? "bg-accent text-accentForeground"
                      : "bg-white/5 text-foreground"
                  )}
                >
                  {message.role === "assistant" ? (
                    <div className="prose prose-invert prose-sm max-w-none prose-p:text-foreground prose-p:leading-relaxed prose-strong:text-foreground prose-headings:text-foreground prose-li:text-foreground prose-code:text-accent">
                      <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed">{message.content}</p>
                  )}
                  <p className="mt-1 text-xs opacity-70">
                    {message.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>

                {/* Feedback buttons for assistant messages */}
                {message.role === "assistant" && (
                  <div className="mt-1 flex items-center gap-1 pl-2">
                    <button
                      onClick={() => rateFeedback(message.id, "up")}
                      className={cn(
                        "rounded-md p-1 transition-colors",
                        message.feedbackRating === "up"
                          ? "text-green-400 bg-green-400/10"
                          : "text-muted hover:text-green-400 hover:bg-white/5"
                      )}
                      title="Helpful"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => rateFeedback(message.id, "down")}
                      className={cn(
                        "rounded-md p-1 transition-colors",
                        message.feedbackRating === "down"
                          ? "text-red-400 bg-red-400/10"
                          : "text-muted hover:text-red-400 hover:bg-white/5"
                      )}
                      title="Not helpful"
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {message.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent">
                  <User className="h-4 w-4 text-accentForeground" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/10">
                <Bot className="h-4 w-4 text-accent" />
              </div>
              <div className="bg-white/5 rounded-2xl px-4 py-3">
                <div className="flex space-x-1">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-muted"></div>
                  <div className="h-2 w-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: "0.1s" }}></div>
                  <div className="h-2 w-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: "0.2s" }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-white/10 pt-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Ask your coach anything..."
            className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-accent/50 focus:outline-none"
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accentForeground transition-colors hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}