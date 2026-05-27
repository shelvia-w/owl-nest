"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import AppHeader from "@/components/AppHeader";
import LoadingOwl from "@/components/LoadingOwl";
import ExplanationCard from "@/components/ExplanationCard";
import type { VocabEntry, GeminiExplanation, ExplainResponse } from "@/lib/types";
import { saveEntry, updateEntry, generateId, findEntryByTerm } from "@/lib/localStorage";
import { buildChatGPTPrompt, buildChatGPTUrl } from "@/lib/prompts";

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

function extractJSON(text: string): string {
  const cleaned = text
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\u00A0/g, " ")
    .trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) return fenceMatch[1].replace(/[\u200B-\u200D\uFEFF]/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end !== -1) return cleaned.slice(start, end + 1).trim();
  return cleaned;
}

function parsePastedJSON(text: string): unknown {
  const extracted = extractJSON(text);

  try {
    return JSON.parse(extracted);
  } catch {
    const relaxed = extracted
      .replace(/[\u201C\u201D]/g, "\"")
      .replace(/,\s*([}\]])/g, "$1");
    return JSON.parse(relaxed);
  }
}

function isExplanation(value: unknown): value is GeminiExplanation {
  if (!value || typeof value !== "object") return false;
  const explanation = value as Record<string, unknown>;
  return (
    typeof explanation.term === "string" &&
    (explanation.type === "word" || explanation.type === "expression") &&
    typeof explanation.simpleMeaning === "string" &&
    typeof explanation.contextExplanation === "string" &&
    typeof explanation.exampleSentence === "string" &&
    typeof explanation.tone === "string" &&
    (
      explanation.similarExpressions === undefined ||
      (
        Array.isArray(explanation.similarExpressions) &&
        explanation.similarExpressions.every((item) => typeof item === "string")
      )
    ) &&
    typeof explanation.memoryTip === "string"
  );
}

export default function LookupPage() {
  const [term, setTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [entry, setEntry] = useState<VocabEntry | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rateLimited, setRateLimited] = useState(false);
  const [savedManually, setSavedManually] = useState(false);
  const [foundInHistory, setFoundInHistory] = useState(false);
  const [chatGptJson, setChatGptJson] = useState("");
  const [chatGptError, setChatGptError] = useState<string | null>(null);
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
    setFoundInHistory(false);
    setChatGptError(null);
    setShowHappyOwl(false);

    try {
      const existingEntry = findEntryByTerm(term);
      if (existingEntry) {
        setEntry(existingEntry);
        setFoundInHistory(true);
        setTimeout(() => {
          resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
        return;
      }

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
    const existingEntry = findEntryByTerm(term);
    if (existingEntry) {
      setEntry(existingEntry);
      setFoundInHistory(true);
      setSavedManually(false);
      setError(null);
      setRateLimited(false);
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
      return;
    }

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
    setFoundInHistory(false);
  }

  function handleUsePastedExplanation() {
    setChatGptError(null);
    if (!chatGptJson.trim()) {
      setChatGptError("Paste the JSON from ChatGPT first.");
      return;
    }

    let parsed: unknown;
    try {
      parsed = parsePastedJSON(chatGptJson);
    } catch {
      setChatGptError("That does not look like valid JSON yet. Try copying ChatGPT's full JSON response.");
      return;
    }

    if (!isExplanation(parsed)) {
      setChatGptError("The pasted result is missing something Owl Nest needs. Ask ChatGPT to return the exact JSON schema.");
      return;
    }

    const newEntry = geminiToEntry(parsed);
    setEntry(newEntry);
    saveEntry(newEntry);
    setError(null);
    setRateLimited(false);
    setSavedManually(false);
    setFoundInHistory(false);
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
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
                onClick={() => {
                  setTerm("");
                  setEntry(null);
                  setError(null);
                  setChatGptJson("");
                  setChatGptError(null);
                  setFoundInHistory(false);
                }}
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
          <div className="mt-4 rounded-2xl border border-[#e8dfd0] bg-[#fefcf9] p-4 card-shadow">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[#6b4f3a] text-sm font-semibold">Prefer ChatGPT?</h2>
                <p className="text-[#c4b5a0] text-xs leading-relaxed mt-1">
                  Copy this prompt, paste it into ChatGPT, then paste the JSON result back here.
                </p>
              </div>
              <a
                href={buildChatGPTUrl(term.trim())}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-[#9b7560] text-xs font-medium px-2 py-1 rounded-lg hover:bg-[#f0ebe0] transition-colors"
              >
                Open
              </a>
            </div>

            <textarea
              value={chatGptJson}
              onChange={(event) => {
                setChatGptJson(event.target.value);
                setChatGptError(null);
              }}
              placeholder="Paste ChatGPT's JSON here..."
              className="mt-3 min-h-32 w-full rounded-xl border border-[#e8dfd0] bg-[#f7f3ed] px-3.5 py-3 text-sm leading-relaxed text-[#6b4f3a] placeholder-[#c4b5a0] resize-y focus:outline-none focus:ring-2 focus:ring-[#d4e8d5]"
            />

            {chatGptError && (
              <p className="mt-2 text-[#9b7560] text-xs leading-relaxed">{chatGptError}</p>
            )}

            <div className="mt-3 flex justify-end">
              <button
                onClick={handleUsePastedExplanation}
                disabled={!chatGptJson.trim()}
                className="bg-[#7c9a7e] disabled:bg-[#c4b5a0] text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-all duration-150 active:scale-95 disabled:cursor-not-allowed"
              >
                Use pasted explanation
              </button>
            </div>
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
          {foundInHistory && (
            <div className="mb-3 rounded-xl border border-[#d4e8d5] bg-[#edf4ee] px-3.5 py-2">
              <p className="text-[#5a7a5c] text-xs font-medium">Already in your history.</p>
            </div>
          )}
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
