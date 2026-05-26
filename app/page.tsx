"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import AppHeader from "@/components/AppHeader";
import LoadingOwl from "@/components/LoadingOwl";
import ExplanationCard from "@/components/ExplanationCard";
import type { VocabEntry, GeminiExplanation, ExplainResponse } from "@/lib/types";
import { saveEntry, updateEntry, generateId } from "@/lib/localStorage";
import { buildChatGPTUrl } from "@/lib/prompts";

function geminiToEntry(data: GeminiExplanation): VocabEntry {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    term: data.term,
    type: data.type,
    simple_meaning: data.simpleMeaning,
    context_explanation: data.contextExplanation,
    example_sentence: data.exampleSentence,
    tone: data.tone,
    similar_expressions: data.similarExpressions ?? [],
    memory_tip: data.memoryTip ?? "",
    raw_ai_response: data as unknown as Record<string, unknown>,
    bookmarked: false,
    known_count: 0,
    review_again_count: 0,
    created_at: now,
    updated_at: now,
  };
}

export default function LookupPage() {
  const [term, setTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [entry, setEntry] = useState<VocabEntry | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rateLimited, setRateLimited] = useState(false);
  const [savedManually, setSavedManually] = useState(false);
  const [showHappyOwl, setShowHappyOwl] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`;
  }, [term]);

  async function handleExplain() {
    if (!term.trim()) return;
    setLoading(true);
    setError(null);
    setRateLimited(false);
    setEntry(null);
    setSavedManually(false);
    setShowHappyOwl(false);

    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ term: term.trim() }),
      });

      const json: ExplainResponse = await res.json();

      if (json.success && json.data) {
        const newEntry = geminiToEntry(json.data);
        setEntry(newEntry);
        saveEntry(newEntry);
        setTimeout(() => {
          resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      } else {
        setError(json.error ?? "Something went wrong.");
        setRateLimited(json.rateLimited ?? false);
      }
    } catch {
      setError("Could not connect. Check your internet connection.");
    } finally {
      setLoading(false);
    }
  }

  function handleBookmarkToggle(id: string, bookmarked: boolean) {
    const updated = updateEntry(id, { bookmarked });
    if (updated) {
      setEntry(updated);
      if (bookmarked) {
        setShowHappyOwl(true);
        setTimeout(() => setShowHappyOwl(false), 2000);
      }
    }
  }

  function handleSaveManually() {
    if (!term.trim()) return;
    const now = new Date().toISOString();
    const stub: VocabEntry = {
      id: generateId(),
      term: term.trim(),
      type: "word",
      simple_meaning: "",
      context_explanation: "",
      example_sentence: "",
      tone: "",
      similar_expressions: [],
      memory_tip: "",
      bookmarked: false,
      known_count: 0,
      review_again_count: 0,
      created_at: now,
      updated_at: now,
    };
    saveEntry(stub);
    setSavedManually(true);
  }

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />

      {/* Input area */}
      <div className="px-5">
        <div className="bg-[#fefcf9] rounded-2xl border border-[#e8dfd0] card-shadow overflow-hidden">
          <textarea
            ref={textareaRef}
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Paste a word or expression…"
            className="lookup-textarea w-full px-4 pt-4 pb-3 text-[#6b4f3a] placeholder-[#c4b5a0] text-base resize-none bg-transparent focus:outline-none leading-relaxed"
            rows={2}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleExplain();
              }
            }}
          />
          <div className="flex items-center justify-between px-3 pb-3 gap-2">
            {term.trim() && (
              <button
                onClick={() => { setTerm(""); setEntry(null); setError(null); }}
                className="text-[#c4b5a0] text-xs px-2 py-1 rounded-lg hover:text-[#9b7560] transition-colors"
              >
                Clear
              </button>
            )}
            <div className="flex-1" />
            <button
              onClick={handleExplain}
              disabled={!term.trim() || loading}
              className="bg-[#7c9a7e] disabled:bg-[#c4b5a0] text-white text-sm font-semibold px-5 py-2 rounded-xl transition-all duration-150 active:scale-95 disabled:cursor-not-allowed"
            >
              {loading ? "…" : "Explain"}
            </button>
          </div>
        </div>

        {term.trim() && !loading && (
          <div className="mt-2 flex justify-end">
            <a
              href={buildChatGPTUrl(term.trim())}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#c4b5a0] text-xs flex items-center gap-1 hover:text-[#9b7560] transition-colors py-1 px-1"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              Open in ChatGPT
            </a>
          </div>
        )}
      </div>

      {/* Loading state */}
      {loading && <LoadingOwl />}

      {/* Error state */}
      {error && !loading && (
        <div className="mx-5 mt-4 bg-[#fef9f0] border border-[#e8dfd0] rounded-2xl p-4 animate-fade-in">
          <p className="text-[#9b7560] text-sm leading-relaxed mb-3">{error}</p>
          {rateLimited && (
            <p className="text-[#c4b5a0] text-xs mb-3">
              Gemini is unavailable right now. You can still save this word or open it in ChatGPT.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {!savedManually && term.trim() && (
              <button
                onClick={handleSaveManually}
                className="bg-[#e8dfd0] text-[#9b7560] text-xs font-medium px-3 py-1.5 rounded-lg transition-colors hover:bg-[#d4c9b8]"
              >
                Save word anyway
              </button>
            )}
            {savedManually && (
              <span className="text-[#7c9a7e] text-xs flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Saved to history
              </span>
            )}
            {term.trim() && (
              <a
                href={buildChatGPTUrl(term.trim())}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#e8dfd0] text-[#9b7560] text-xs font-medium px-3 py-1.5 rounded-lg transition-colors hover:bg-[#d4c9b8] flex items-center gap-1"
              >
                Open in ChatGPT
              </a>
            )}
          </div>
        </div>
      )}

      {/* Happy owl toast — shown briefly after bookmarking */}
      {showHappyOwl && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 bg-[#fefcf9] border border-[#e8dfd0] rounded-2xl px-4 py-2.5 card-shadow animate-fade-in">
          <Image
            src="/assets/happy-owl.png"
            alt="Happy owl"
            width={28}
            height={28}
            className="object-contain"
          />
          <span className="text-[#7c9a7e] text-xs font-medium">Saved to bookmarks!</span>
        </div>
      )}

      {/* Result */}
      {entry && !loading && (
        <div ref={resultRef} className="px-5 mt-5 animate-fade-in">
          <ExplanationCard entry={entry} onBookmarkToggle={handleBookmarkToggle} />
        </div>
      )}

      {/* Idle state — reading owl decoration */}
      {!loading && !entry && !error && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center -translate-y-10">
          <Image
            src="/assets/reading-owl.png"
            alt="Owl reading a book"
            width={130}
            height={130}
            loading="eager"
            className="object-contain mb-4 opacity-80"
          />
          <p className="text-[#c4b5a0] text-sm leading-relaxed max-w-xs">
            Encounter a word while reading?<br />Type or paste it above.
          </p>
        </div>
      )}
    </div>
  );
}
