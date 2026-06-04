"use client";
export const dynamic = "force-dynamic";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { EquiposService } from "@/services/equipos.service";
import type { Equipo } from "@/types";
import { Shield } from "lucide-react";

export default function EquipoDetalle() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [eq, setEq] = useState<Equipo | null>(null);

  useEffect(() => {
    if (!id) return;
    EquiposService.list()
      .then((list) => {
        const found = Array.isArray(list) ? list.find((e) => String(e.documentId) === String(id)) ?? null : null;
        setEq(found);
      })
      .catch(console.error);
  }, [id]);
  if (!eq) return <AppShell><div className="text-ink-dim">Cargando…</div></AppShell>;

  return (
    <AppShell>
      <PageHeader title={eq.nombre_equipo} breadcrumb={<span>Equipos &rsaquo; Información del equipo</span>} />
      <div className="card p-6 mb-6 flex items-center gap-6">
        <div className="w-24 h-24 rounded-xl bg-bg-elevated grid place-items-center border border-line overflow-hidden">
          {eq.img_logo_eq
            ? // eslint-disable-next-line @next/next/no-img-element
              <img src={eq.img_logo_eq.url} alt="" className="w-full h-full object-contain" />
            : <Shield className="w-12 h-12 text-cyan-glow" />}
        </div>
        <div className="flex-1 bg-bg-elevated border border-line rounded-xl px-6 py-5">
          <div className="font-display text-2xl font-bold text-ink">{eq.nombre_equipo}</div>
        </div>
      </div>
      <div className="card p-12 text-center text-ink-mute mb-6">Coming soon…</div>
      <div className="grid grid-cols-2 gap-4">
        <button className="btn-ghost">Editar equipo</button>
        <button onClick={async () => { if (confirm("¿Eliminar equipo?")) { await EquiposService.remove(eq.documentId); router.replace("/equipos"); } }} className="btn-danger">Eliminar equipo</button>
      </div>
    </AppShell>
  );
}
