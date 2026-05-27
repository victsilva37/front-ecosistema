"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthService } from "@/services/auth.service";
import type { Usuario } from "@/types";

interface AuthCtx {
  user: Usuario | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => void;
}
const Ctx = createContext<AuthCtx>(null as any);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("jwt");
    if (!token) { setLoading(false); return; }
    AuthService.me()
      .then(setUser)
      .catch(() => { localStorage.removeItem("jwt"); })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    const res = await AuthService.login({ identifier, password });
    localStorage.setItem("jwt", res.jwt);
    setUser(res.user);
    router.replace("/dashboard");
  }, [router]);

  const logout = useCallback(() => {
    localStorage.removeItem("jwt");
    setUser(null);
    router.replace("/login");
  }, [router]);

  return <Ctx.Provider value={{ user, loading, login, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
