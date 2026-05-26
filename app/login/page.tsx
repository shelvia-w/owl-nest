"use client";

import { useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = e.currentTarget;
    const emailVal = (form.elements.namedItem("email") as HTMLInputElement).value.trim();
    const passwordVal = (form.elements.namedItem("password") as HTMLInputElement).value;

    if (!emailVal || !passwordVal) return;

    setLoading(true);
    setError(null);

    if (!supabase) {
      setError("Supabase is not configured.");
      setLoading(false);
      return;
    }

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: emailVal,
      password: passwordVal,
    });

    if (authError) {
      setError("Incorrect email or password.");
      setLoading(false);
    } else {
      window.location.href = "/";
    }
  }

  return (
    <div className="min-h-screen bg-[#faf7f2] flex flex-col items-center justify-start pt-24 px-6">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <Image
            src="/assets/logo-mark.png"
            alt="Owl Nest"
            width={152}
            height={152}
            className="object-contain mb-1"
            priority
          />
          <h1 className="text-[#6b4f3a] text-2xl font-bold tracking-tight">Owl Nest</h1>
          <p className="text-[#c4b5a0] text-sm mt-1">A cozy nest for words you meet while reading.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="bg-[#fefcf9] border border-[#e8dfd0] rounded-2xl card-shadow overflow-hidden divide-y divide-[#e8dfd0]">
            <input
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
              autoComplete="email"
              autoFocus
              className="login-input w-full px-4 py-3.5 text-[#6b4f3a] placeholder-[#c4b5a0] text-base bg-transparent focus:outline-none"
            />
            <input
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              autoComplete="current-password"
              className="login-input w-full px-4 py-3.5 text-[#6b4f3a] placeholder-[#c4b5a0] text-base bg-transparent focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-red-400 text-xs px-1 animate-fade-in">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="bg-[#7c9a7e] disabled:opacity-60 text-white font-semibold text-base py-3.5 rounded-2xl transition-all active:scale-[0.98]"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
