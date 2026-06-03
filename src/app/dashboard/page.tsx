"use client";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { TemporadasService } from "@/services/temporadas.service";
import { EventosService } from "@/services/eventos.service";
import type { Temporada, Evento } from "@/types";
import { CalendarRange, Zap, CircleDot } from "lucide-react";

export default function DashboardPage() {
  const [temp, setTemp] = useState<Temporada | null>(null);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [temps, evs] = await Promise.all([TemporadasService.list(), EventosService.list()]);
        setTemp(temps[0] || null);
        setEventos(evs);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  return (
    <AppShell>
      <PageHeader title="Panel Principal" />
      {loading ? (
        <div className="text-ink-dim">Cargando…</div>
      ) : (
        <div className="space-y-8">
          <section className="card p-6">
            <h2 className="flex items-center gap-2 text-sm uppercase tracking-widest text-cyan-glow font-semibold mb-4">
              <CalendarRange className="w-4 h-4" /> Temporada vigente
            </h2>
            {temp ? (
              <div className="flex items-center justify-between p-5 rounded-xl bg-bg-elevated/60 border border-line">
                <div className="flex items-center gap-5">
                  <div className="font-display text-3xl font-bold text-cyan-glow">{temp.nombre_temp}</div>
                  <div className="text-sm text-ink-dim">Termina el {new Date(temp.fecha_termino_temp).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" })}</div>
                </div>
                <div className="text-sm text-ink">{temp.porc_avance ?? 0}% completado</div>
              </div>
            ) : <div className="text-ink-mute">No hay temporadas registradas.</div>}
          </section>

          <section className="card p-6">
            <h2 className="flex items-center gap-2 text-sm uppercase tracking-widest text-cyan-glow font-semibold mb-4">
              <Zap className="w-4 h-4" /> Eventos
            </h2>
            {eventos.length === 0 ? (
              <div className="text-ink-mute py-6 text-center">No hay eventos registrados.</div>
            ) : (
              <div className="space-y-2">
                {eventos.map(ev => (
                  <div key={ev.id} className="flex items-center justify-between p-4 rounded-xl bg-bg-elevated/60 border border-line hover:border-cyan-glow/40 transition">
                    <div className="font-semibold text-ink">{ev.nombre_evento}</div>
                    <div className="flex items-center gap-2 text-xs text-ink-dim">
                      <CircleDot className="w-3.5 h-3.5 text-success" />
                      {ev.estado_evento?.nombre_estado_ev || "—"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </AppShell>
  );
}
