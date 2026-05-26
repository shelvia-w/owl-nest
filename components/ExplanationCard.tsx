"use client";

import type { VocabEntry } from "@/lib/types";

interface ExplanationCardProps {
  entry: VocabEntry;
  onBookmarkToggle?: (id: string, bookmarked: boolean) => void;
}

export default function ExplanationCard({ entry, onBookmarkToggle }: ExplanationCardProps) {
  return (
    <div className="bg-[#fefcf9] rounded-2xl card-shadow border border-[#e8dfd0] overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="bg-[#f0ebe0] px-5 py-4 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-[#6b4f3a] font-bold text-xl leading-tight">{entry.term}</h2>
            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
              entry.type === "expression"
                ? "bg-[#e8dfd0] text-[#9b7560]"
                : "bg-[#d4e8d5] text-[#5a7a5c]"
            }`}>
              {entry.type}
            </span>
          </div>
          {entry.tone && (
            <p className="text-[#9b7560] text-xs mt-0.5 italic">{entry.tone}</p>
          )}
        </div>
        <button
          onClick={() => onBookmarkToggle?.(entry.id, !entry.bookmarked)}
          className="shrink-0 p-2 -mr-1 -mt-1 rounded-xl transition-all duration-200 hover:bg-[#e8dfd0] active:scale-90"
          aria-label={entry.bookmarked ? "Remove bookmark" : "Save word"}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill={entry.bookmarked ? "#7c9a7e" : "none"}
            stroke={entry.bookmarked ? "#7c9a7e" : "#c4b5a0"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-all duration-200"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      </div>

      <div className="px-5 py-4 space-y-4">
        {/* Simple Meaning */}
        <div>
          <p className="text-[#9b7560] text-[11px] font-semibold uppercase tracking-wider mb-1">Meaning</p>
          <p className="text-[#6b4f3a] text-base leading-relaxed">{entry.simple_meaning}</p>
        </div>

        {/* Context Explanation */}
        {entry.context_explanation && (
          <div>
            <p className="text-[#9b7560] text-[11px] font-semibold uppercase tracking-wider mb-1">In context</p>
            <p className="text-[#6b4f3a] text-sm leading-relaxed">{entry.context_explanation}</p>
          </div>
        )}

        {/* Example Sentence */}
        {entry.example_sentence && (
          <div className="bg-[#f7f3ed] rounded-xl p-3.5">
            <p className="text-[#9b7560] text-[11px] font-semibold uppercase tracking-wider mb-1.5">Example</p>
            <p className="text-[#6b4f3a] text-sm leading-relaxed italic">"{entry.example_sentence}"</p>
          </div>
        )}

        {/* Similar expressions */}
        {entry.similar_expressions && entry.similar_expressions.length > 0 && (
          <div>
            <p className="text-[#9b7560] text-[11px] font-semibold uppercase tracking-wider mb-2">Similar</p>
            <div className="flex flex-wrap gap-1.5">
              {entry.similar_expressions.map((expr, i) => (
                <span
                  key={i}
                  className="bg-[#e8dfd0] text-[#9b7560] text-xs px-2.5 py-1 rounded-full"
                >
                  {expr}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Memory tip */}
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
  );
}
