"use client";

import type { VocabEntry } from "@/lib/types";

interface VocabCardProps {
  entry: VocabEntry;
  onBookmarkToggle?: (id: string, bookmarked: boolean) => void;
  onClick?: () => void;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function VocabCard({ entry, onBookmarkToggle, onClick }: VocabCardProps) {
  return (
    <div
      className="bg-[#fefcf9] rounded-2xl p-4 card-shadow border border-[#e8dfd0] cursor-pointer active:scale-[0.98] transition-transform duration-100"
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="text-[#6b4f3a] font-semibold text-base leading-tight truncate">
              {entry.term}
            </h3>
            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
              entry.type === "expression"
                ? "bg-[#e8dfd0] text-[#9b7560]"
                : "bg-[#d4e8d5] text-[#5a7a5c]"
            }`}>
              {entry.type}
            </span>
          </div>
          <p className="text-[#9b7560] text-sm leading-snug line-clamp-2">
            {entry.simple_meaning}
          </p>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onBookmarkToggle?.(entry.id, !entry.bookmarked);
          }}
          className="shrink-0 p-1 -mr-1 rounded-xl transition-colors duration-150 hover:bg-[#f0ebe0]"
          aria-label={entry.bookmarked ? "Remove bookmark" : "Add bookmark"}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill={entry.bookmarked ? "#7c9a7e" : "none"}
            stroke={entry.bookmarked ? "#7c9a7e" : "#c4b5a0"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-[11px] text-[#c4b5a0]">{formatDate(entry.created_at)}</span>
        {entry.tone && (
          <>
            <span className="text-[#e8dfd0]">·</span>
            <span className="text-[11px] text-[#c4b5a0] italic">{entry.tone}</span>
          </>
        )}
      </div>
    </div>
  );
}
