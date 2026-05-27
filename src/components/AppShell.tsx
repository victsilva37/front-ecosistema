"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user && !localStorage.getItem("jwt")) router.replace("/login");
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <div className="text-cyan-glow text-sm tracking-widest uppercase animate-pulse">Cargando ecosistema…</div>
      </div>
    );
  }
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="ml-64 p-10 max-w-[1400px]">{children}</main>
    </div>
  );
}
