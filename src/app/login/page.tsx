"use client";
import { FormEvent, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Zap, LogIn } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try { await login(identifier, password); }
    catch (err: any) { setError(err?.response?.data?.error?.message || "Credenciales inválidas"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen grid place-items-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid bg-[length:48px_48px] opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />
      <div className="card w-full max-w-md p-8 relative">
        <div className="flex flex-col items-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-electric-500 to-cyan-glow grid place-items-center shadow-glow mb-4">
            <Zap className="w-7 h-7 text-bg" strokeWidth={2.5} />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink">Ecosistema Temporada</h1>
          <p className="text-sm text-ink-dim mt-1">Panel administrativo v1.0.0</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="label">Usuario o Email</label>
            <input className="input" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required autoFocus />
          </div>
          <div>
            <label className="label">Contraseña</label>
            <input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <div className="text-sm text-danger bg-danger/10 border border-danger/30 rounded-lg px-3 py-2">{error}</div>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            <LogIn className="w-4 h-4" />
            {loading ? "Ingresando…" : "Iniciar sesión"}
          </button>
        </form>

        <p className="text-[11px] text-ink-mute text-center mt-6 uppercase tracking-widest">Acceso restringido · JWT</p>
      </div>
    </div>
  );
}
