"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CalendarRange, Users, LogOut, Zap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

const nav = [
  { href: "/dashboard", label: "Panel Principal", icon: LayoutDashboard },
  { href: "/temporadas", label: "Temporadas", icon: CalendarRange},
  { href: "/eventos", label: "Eventos", icon: CalendarRange },
  { href: "/equipos", label: "Equipos", icon: Users }
];

export function Sidebar() {
  const path = usePathname();
  const { logout, user } = useAuth();
  return (
    <aside className="fixed inset-y-0 left-0 w-64 bg-bg-surface/80 backdrop-blur-xl border-r border-line flex flex-col z-40">
      <div className="px-6 pt-7 pb-6 border-b border-line">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-electric-500 to-cyan-glow grid place-items-center shadow-glow">
            <Zap className="w-5 h-5 text-bg" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-display font-bold text-ink leading-tight">Ecosistema</div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-cyan-glow">Temporada</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = path === href || path.startsWith(href + "/");
          return (
            <Link key={href} href={href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition group",
                active
                  ? "bg-electric-500/15 text-cyan-glow border border-cyan-glow/30 shadow-[inset_0_0_20px_rgba(34,230,255,0.08)]"
                  : "text-ink-dim hover:text-ink hover:bg-bg-elevated/60 border border-transparent"
              )}>
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-line">
        {user && (
          <div className="px-3 py-2 mb-2 text-xs text-ink-mute">
            <div className="text-ink truncate">{user.nombre_usuario || user.email}</div>
            <div className="truncate">{user.email}</div>
          </div>
        )}
        <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-danger hover:bg-danger/10 transition">
          <LogOut className="w-4 h-4" /> Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}
