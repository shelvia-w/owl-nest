"use client";

interface AppHeaderProps {
  tagline?: boolean;
}

export default function AppHeader({ tagline = true }: AppHeaderProps) {
  return (
    <header className="px-5 pt-12 pb-6">
      <h1 className="text-[#6b4f3a] text-2xl font-bold tracking-tight">Owl Nest</h1>
      {tagline && (
        <p className="text-[#c4b5a0] text-sm mt-1 leading-snug">
          A cozy nest for words you meet while reading.
        </p>
      )}
    </header>
  );
}
