"use client";

import { useState, useEffect, useCallback } from "react";
import VocabCard from "@/components/VocabCard";
import EmptyState from "@/components/EmptyState";
import type { VocabEntry } from "@/lib/types";
import { getEntries, updateEntry, loadEntriesFromSupabase } from "@/lib/localStorage";

export default function SavedPage() {
  const [entries, setEntries] = useState<VocabEntry[]>([]);
  const [selected, setSelected] = useState<VocabEntry | null>(null);

  const loadEntries = useCallback(() => {
    setEntries(getEntries().filter((e) => e.bookmarked));
  }, []);

  useEffect(() => {
    loadEntries();
    loadEntriesFromSupabase().then((loaded) => {
      setEntries(loaded.filter((e) => e.bookmarked));
    });
    window.addEventListener("focus", loadEntries);
    return () => window.removeEventListener("focus", loadEntries);
  }, [loadEntries]);

  function handleBookmarkToggle(id: string, bookmarked: boolean) {
    updateEntry(id, { bookmarked });
    const updated = getEntries().filter((e) => e.bookmarked);
    setEntries(updated);
    if (!bookmarked && selected?.id === id) setSelected(null);
  }

  if (selected) {
    return <SavedDetailView entry={selected} onBack={() => setSelected(null)} onBookmarkToggle={handleBookmarkToggle} />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-5 pt-12 pb-4">
        <h1 className="text-[#6b4f3a] text-2xl font-bold tracking-tight">Saved</h1>
        <p className="text-[#c4b5a0] text-sm mt-0.5">Your bookmarked words</p>
      </header>

      <div className="px-5 flex flex-col gap-3 pb-4">
        {entries.length === 0 ? (
          <EmptyState
            imageSrc="/assets/empty-saved.png"
            imageAlt="No saved words yet"
            imageSize={190}
            imageLoading="eager"
            messageOffsetClassName="-mt-8"
            message="No saved words yet."
            submessage="Bookmark little treasures as you read."
          />
        ) : (
          entries.map((entry) => (
            <VocabCard
              key={entry.id}
              entry={entry}
              onBookmarkToggle={handleBookmarkToggle}
              onClick={() => setSelected(entry)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function SavedDetailView({
  entry,
  onBack,
  onBookmarkToggle,
}: {
  entry: VocabEntry;
  onBack: () => void;
  onBookmarkToggle: (id: string, bookmarked: boolean) => void;
}) {
  return (
    <div className="flex flex-col min-h-screen animate-fade-in">
      <header className="px-5 pt-12 pb-4 flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 -ml-2 rounded-xl text-[#9b7560] hover:bg-[#f0ebe0] transition-colors"
          aria-label="Back"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-[#6b4f3a] font-semibold text-lg">Saved word</h2>
      </header>

      <div className="px-5">
        <div className="bg-[#fefcf9] rounded-2xl card-shadow border border-[#e8dfd0] overflow-hidden">
          <div className="bg-[#f0ebe0] px-5 py-4 flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-[#6b4f3a] font-bold text-xl">{entry.term}</h2>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  entry.type === "expression" ? "bg-[#e8dfd0] text-[#9b7560]" : "bg-[#d4e8d5] text-[#5a7a5c]"
                }`}>
                  {entry.type}
                </span>
              </div>
              {entry.tone && <p className="text-[#9b7560] text-xs mt-0.5 italic">{entry.tone}</p>}
            </div>
            <button
              onClick={() => onBookmarkToggle(entry.id, !entry.bookmarked)}
              className="p-2 -mr-1 -mt-1 rounded-xl hover:bg-[#e8dfd0] transition-colors active:scale-90"
            >
              <svg width="22" height="22" viewBox="0 0 24 24"
                fill={entry.bookmarked ? "#7c9a7e" : "none"}
                stroke={entry.bookmarked ? "#7c9a7e" : "#c4b5a0"}
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </button>
          </div>

          <div className="px-5 py-4 space-y-4">
            {entry.simple_meaning && (
              <div>
                <p className="text-[#9b7560] text-[11px] font-semibold uppercase tracking-wider mb-1">Meaning</p>
                <p className="text-[#6b4f3a] text-base leading-relaxed">{entry.simple_meaning}</p>
              </div>
            )}
            {entry.context_explanation && (
              <div>
                <p className="text-[#9b7560] text-[11px] font-semibold uppercase tracking-wider mb-1">In context</p>
                <p className="text-[#6b4f3a] text-sm leading-relaxed">{entry.context_explanation}</p>
              </div>
            )}
            {entry.example_sentence && (
              <div className="bg-[#f7f3ed] rounded-xl p-3.5">
                <p className="text-[#9b7560] text-[11px] font-semibold uppercase tracking-wider mb-1.5">Example</p>
                <p className="text-[#6b4f3a] text-sm leading-relaxed italic">"{entry.example_sentence}"</p>
              </div>
            )}
            {entry.similar_expressions && entry.similar_expressions.length > 0 && (
              <div>
                <p className="text-[#9b7560] text-[11px] font-semibold uppercase tracking-wider mb-2">Similar</p>
                <div className="flex flex-wrap gap-1.5">
                  {entry.similar_expressions.map((expr, i) => (
                    <span key={i} className="bg-[#e8dfd0] text-[#9b7560] text-xs px-2.5 py-1 rounded-full">{expr}</span>
                  ))}
                </div>
              </div>
            )}
            {entry.memory_tip && (
              <div className="bg-[#edf4ee] rounded-xl p-3.5 flex gap-2.5">
                <span className="text-base shrink-0 mt-0.5">💡</span>
                <div>
                  <p className="text-[#5a7a5c] text-[11px] font-semibold uppercase tracking-wider mb-0.5">Memory tip</p>
                  <p className="text-[#5a7a5c] text-sm leading-relaxed">{entry.memory_tip}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
