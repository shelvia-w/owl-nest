"use client";

import type { VocabEntry } from "./types";
import { supabase } from "./supabaseClient";

const ENTRIES_KEY = "owl_nest_entries";

async function getUserId(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

function toSupabaseRow(entry: VocabEntry, userId: string) {
  return {
    id: entry.id,
    user_id: userId,
    term: entry.term,
    type: entry.type,
    simple_meaning: entry.simple_meaning,
    context_explanation: entry.context_explanation,
    example_sentence: entry.example_sentence,
    tone: entry.tone,
    similar_expressions: entry.similar_expressions,
    memory_tip: entry.memory_tip,
    raw_ai_response: entry.raw_ai_response ?? null,
    bookmarked: entry.bookmarked,
    known_count: entry.known_count,
    review_again_count: entry.review_again_count,
    last_reviewed_at: entry.last_reviewed_at ?? null,
    created_at: entry.created_at,
    updated_at: entry.updated_at,
  };
}

async function syncEntryToSupabase(entry: VocabEntry): Promise<void> {
  const userId = await getUserId();
  if (!userId || !supabase) return;

  const { error } = await supabase
    .from("vocab_entries")
    .upsert(toSupabaseRow(entry, userId));

  if (error) {
    console.error("Failed to sync vocab entry to Supabase:", error);
  }
}

async function deleteEntryFromSupabase(id: string): Promise<void> {
  const userId = await getUserId();
  if (!userId || !supabase) return;

  const { error } = await supabase
    .from("vocab_entries")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    console.error("Failed to delete vocab entry from Supabase:", error);
  }
}

export function getEntries(): VocabEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ENTRIES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveEntry(entry: VocabEntry): void {
  const entries = getEntries();
  const idx = entries.findIndex((e) => e.id === entry.id);
  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.unshift(entry);
  }
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  void syncEntryToSupabase(entry);
}

export function deleteEntry(id: string): void {
  const entries = getEntries().filter((e) => e.id !== id);
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  void deleteEntryFromSupabase(id);
}

export function updateEntry(id: string, updates: Partial<VocabEntry>): VocabEntry | null {
  const entries = getEntries();
  const idx = entries.findIndex((e) => e.id === id);
  if (idx < 0) return null;
  entries[idx] = { ...entries[idx], ...updates, updated_at: new Date().toISOString() };
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  void syncEntryToSupabase(entries[idx]);
  return entries[idx];
}

export function generateId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2);
}

export function syncLocalEntriesToSupabase(): void {
  const entries = getEntries();
  entries.forEach((entry) => {
    void syncEntryToSupabase(entry);
  });
}
