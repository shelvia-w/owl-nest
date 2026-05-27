"use client";

import type { VocabEntry } from "./types";
import { supabase } from "./supabaseClient";

const ENTRIES_KEY = "owl_nest_entries";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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

function fromSupabaseRow(row: Record<string, unknown>): VocabEntry {
  return {
    id: String(row.id),
    user_id: typeof row.user_id === "string" ? row.user_id : undefined,
    term: String(row.term ?? ""),
    type: row.type === "expression" ? "expression" : "word",
    simple_meaning: String(row.simple_meaning ?? ""),
    context_explanation: String(row.context_explanation ?? ""),
    example_sentence: String(row.example_sentence ?? ""),
    tone: String(row.tone ?? ""),
    similar_expressions: Array.isArray(row.similar_expressions)
      ? row.similar_expressions.map(String)
      : [],
    memory_tip: String(row.memory_tip ?? ""),
    raw_ai_response:
      row.raw_ai_response && typeof row.raw_ai_response === "object"
        ? (row.raw_ai_response as Record<string, unknown>)
        : undefined,
    bookmarked: Boolean(row.bookmarked),
    known_count: Number(row.known_count ?? 0),
    review_again_count: Number(row.review_again_count ?? 0),
    last_reviewed_at: typeof row.last_reviewed_at === "string" ? row.last_reviewed_at : undefined,
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

function createFallbackUuid(): string {
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (char) => {
    const random = crypto.getRandomValues(new Uint8Array(1))[0];
    return (Number(char) ^ (random & (15 >> (Number(char) / 4)))).toString(16);
  });
}

function ensureUuid(value?: string): string {
  if (value && isUuid(value)) return value;
  return generateId();
}

function normalizeEntryId(entry: VocabEntry): VocabEntry {
  const id = ensureUuid(entry.id);
  return id === entry.id ? entry : { ...entry, id, updated_at: new Date().toISOString() };
}

async function syncEntryToSupabase(entry: VocabEntry): Promise<void> {
  const userId = await getUserId();
  if (!userId || !supabase) return;

  const syncableEntry = normalizeEntryId(entry);

  const { error } = await supabase
    .from("vocab_entries")
    .upsert(toSupabaseRow(syncableEntry, userId));

  if (error) {
    console.error("Failed to sync vocab entry to Supabase:", error);
  }
}

async function deleteEntryFromSupabase(id: string): Promise<void> {
  const userId = await getUserId();
  if (!userId || !supabase || !isUuid(id)) return;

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
    const entries = raw ? JSON.parse(raw) as VocabEntry[] : [];
    const normalizedEntries = entries.map(normalizeEntryId);
    if (normalizedEntries.some((entry, index) => entry.id !== entries[index]?.id)) {
      localStorage.setItem(ENTRIES_KEY, JSON.stringify(normalizedEntries));
    }
    return normalizedEntries;
  } catch {
    return [];
  }
}

function normalizeTerm(term: string): string {
  return term.trim().replace(/\s+/g, " ").toLowerCase();
}

export function findEntryByTerm(term: string): VocabEntry | null {
  const normalized = normalizeTerm(term);
  if (!normalized) return null;
  return getEntries().find((entry) => normalizeTerm(entry.term) === normalized) ?? null;
}

export function saveEntry(entry: VocabEntry): void {
  const normalizedEntry = normalizeEntryId(entry);
  const entries = getEntries();
  const idx = entries.findIndex((e) => e.id === normalizedEntry.id);
  if (idx >= 0) {
    entries[idx] = normalizedEntry;
  } else {
    entries.unshift(normalizedEntry);
  }
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  void syncEntryToSupabase(normalizedEntry);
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
  entries[idx] = normalizeEntryId({ ...entries[idx], ...updates, updated_at: new Date().toISOString() });
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  void syncEntryToSupabase(entries[idx]);
  return entries[idx];
}

export function generateId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : createFallbackUuid();
}

export function syncLocalEntriesToSupabase(): void {
  const entries = getEntries();
  entries.forEach((entry) => {
    void syncEntryToSupabase(entry);
  });
}

export async function loadEntriesFromSupabase(): Promise<VocabEntry[]> {
  const userId = await getUserId();
  if (!userId || !supabase) return getEntries();

  const { data, error } = await supabase
    .from("vocab_entries")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load vocab entries from Supabase:", error);
    return getEntries();
  }

  const entries = (data ?? []).map((row) => fromSupabaseRow(row));
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  return entries;
}
