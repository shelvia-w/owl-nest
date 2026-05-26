-- Owl Nest — Supabase schema
-- Run this in your Supabase SQL editor: https://supabase.com/dashboard/project/_/sql/new

-- Vocab entries table
create table if not exists public.vocab_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  term text not null,
  type text check (type in ('word', 'expression')) default 'word',
  simple_meaning text,
  context_explanation text,
  example_sentence text,
  tone text,
  similar_expressions text[] default '{}',
  memory_tip text,
  raw_ai_response jsonb,
  bookmarked boolean not null default false,
  known_count integer not null default 0,
  review_again_count integer not null default 0,
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Row Level Security
alter table public.vocab_entries enable row level security;

-- Users can only see their own entries
create policy "Users can view own entries"
  on public.vocab_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert own entries"
  on public.vocab_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update own entries"
  on public.vocab_entries for update
  using (auth.uid() = user_id);

create policy "Users can delete own entries"
  on public.vocab_entries for delete
  using (auth.uid() = user_id);

-- Auto-update updated_at
create or replace function public.update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger vocab_entries_updated_at
  before update on public.vocab_entries
  for each row execute procedure public.update_updated_at();

-- Index for fast lookups
create index if not exists vocab_entries_user_id_idx on public.vocab_entries(user_id);
create index if not exists vocab_entries_bookmarked_idx on public.vocab_entries(user_id, bookmarked);
create index if not exists vocab_entries_created_at_idx on public.vocab_entries(user_id, created_at desc);
