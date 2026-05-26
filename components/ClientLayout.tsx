"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { syncLocalEntriesToSupabase } from "@/lib/localStorage";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuth = pathname === "/login";

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session && pathname !== "/login") {
        router.replace("/login");
      } else if (session && pathname === "/login") {
        router.replace("/");
      } else if (session) {
        syncLocalEntriesToSupabase();
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && pathname !== "/login") {
        router.replace("/login");
      } else if (session && pathname === "/login") {
        router.replace("/");
      } else if (session) {
        syncLocalEntriesToSupabase();
      }
    });

    return () => subscription.unsubscribe();
  }, [pathname, router]);

  return (
    <main className={`max-w-lg mx-auto min-h-screen${isAuth ? "" : " pb-24"}`}>
      {children}
    </main>
  );
}
