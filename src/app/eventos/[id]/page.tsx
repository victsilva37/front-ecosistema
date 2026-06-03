"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { EventosService } from "@/services/eventos.service";
import type { Evento } from "@/types";

export default function EventoDetalle() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [ev, setEv] = useState<Evento | null>(null);

  useEffect(() => { EventosService.get(id).then(setEv).catch(console.error); }, [id]);
  if (!ev) return <AppShell><div className="text-ink-dim">Cargando…</div></AppShell>;

  return (
    <AppShell>
      <PageHeader title={ev.nombre_evento} breadcrumb={<span>Eventos &rsaquo; Información del evento</span>} />

      <div className="card overflow-hidden mb-6">
        <div className="relative h-44 bg-gradient-to-r from-electric-700 via-electric-500 to-cyan-glow/60">
          {ev.img_banner && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={ev.img_banner} alt="" className="absolute inset-0 w-full h-full object-cover opacity-70" />
          )}
          <div className="absolute inset-0 grid place-items-center">
            <div className="font-display text-3xl font-bold text-white drop-shadow-lg">{ev.nombre_evento}</div>
          </div>
        </div>
        <div className="grid grid-cols-3 divide-x divide-line">
          <div className="p-5 text-center"><div className="label">Fecha inicio</div><div className="text-ink font-semibold">{new Date(ev.fecha_inicio_ev).toLocaleDateString("es-CL")}</div></div>
          <div className="p-5 text-center"><div className="label">Estado</div><div className="text-warning font-semibold">{ev.estado_evento?.nombre_estado_ev || "—"}</div></div>
          <div className="p-5 text-center"><div className="label">Fecha término</div><div className="text-ink font-semibold">{new Date(ev.fecha_termino_ev).toLocaleDateString("es-CL")}</div></div>
        </div>
      </div>

      <div className="card p-12 text-center text-ink-mute mb-6">Coming soon…</div>

      <div className="grid grid-cols-2 gap-4">
        <button className="btn-ghost">Editar evento</button>
        <button onClick={async () => { if (confirm("¿Eliminar evento?")) { await EventosService.remove(ev.id); router.replace("/eventos"); } }} className="btn-danger">Eliminar evento</button>
      </div>
    </AppShell>
  );
}
