"use client";
export const dynamic = "force-dynamic";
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

  const formatDate = (fecha: string) => {
    const [year, month, day] = fecha.split("-");
    return `${day}/${month}/${year}`;
  };

  const getEstadoEvento = (
    fechaInicio: string,
    fechaTermino: string
  ) => {
    const hoy = new Date();

    const inicio = new Date(fechaInicio);
    const termino = new Date(fechaTermino);

    hoy.setHours(0, 0, 0, 0);
    inicio.setHours(0, 0, 0, 0);
    termino.setHours(0, 0, 0, 0);

    if (hoy < inicio) {
      return "Preparación";
    }

    if (hoy > termino) {
      return "Finalizado";
    }

    return "En Progreso";
  };

  useEffect(() => {
    (async () => {
      try {
        const [temps, evs] = await Promise.all([
          TemporadasService.list(),
          EventosService.list(),
        ]);

        const hoy = new Date();

        hoy.setHours(0, 0, 0, 0);

        const temporadaVigente = temps.find((t) => {
          const inicio = new Date(t.fecha_inicio_temp);
          const termino = new Date(t.fecha_termino_temp);

          inicio.setHours(0, 0, 0, 0);
          termino.setHours(0, 0, 0, 0);

          return hoy >= inicio && hoy <= termino;
        });

        setTemp(temporadaVigente || null);

        const ultimosEventos = [...evs]
          .sort(
            (a, b) =>
              new Date(b.fecha_inicio_ev).getTime() -
              new Date(a.fecha_inicio_ev).getTime()
          )
          .slice(0, 3);

        setEventos(ultimosEventos);

      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <AppShell>
      <PageHeader title="Panel Principal" />

      {loading ? (
        <div className="text-ink-dim">
          Cargando...
        </div>
      ) : (
        <div className="space-y-8">

          {/* TEMPORADA VIGENTE */}

          <section className="card p-6">

            <h2 className="flex items-center gap-2 text-sm uppercase tracking-widest text-cyan-glow font-semibold mb-4">
              <CalendarRange className="w-4 h-4" />
              Temporada vigente
            </h2>

            {temp ? (
              <div className="flex items-center justify-between p-5 rounded-xl bg-bg-elevated/60 border border-line">

                <div className="flex flex-col gap-2">

                  <div className="font-display text-3xl font-bold text-cyan-glow">
                    {temp.nombre_temp}
                     <div className="text-sm text-ink-dim">
                    Desde el {formatDate(temp.fecha_inicio_temp)} hasta el {formatDate(temp.fecha_termino_temp)}
                  </div>
                  </div>

                </div>
              </div>
            ) : (
              <div className="text-ink-mute">
                No hay temporada vigente.
              </div>
            )}

          </section>

          {/* ÚLTIMOS EVENTOS */}

          <section className="card p-6">

            <h2 className="flex items-center gap-2 text-sm uppercase tracking-widest text-cyan-glow font-semibold mb-4">
              <Zap className="w-4 h-4" />
              Últimos eventos
            </h2>

            {eventos.length === 0 ? (
              <div className="text-ink-mute py-6 text-center">
                No hay eventos registrados.
              </div>
            ) : (
              <div className="space-y-2">

                {eventos.map((ev) => {

                  const estado = getEstadoEvento(
                    ev.fecha_inicio_ev,
                    ev.fecha_termino_ev
                  );

                  return (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-bg-elevated/60 border border-line hover:border-cyan-glow/40 transition"
                    >
                      <div>

                        <div className="font-semibold text-ink">
                          {ev.nombre_evento}
                        </div>

                      </div>

                      <div className="flex items-center gap-2 text-xs">

                        <CircleDot
                          className={`w-3.5 h-3.5 ${
                            estado === "Preparación"
                              ? "text-yellow-400"
                              : estado === "En Progreso"
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        />

                        <span>
                          {estado}
                        </span>

                      </div>

                    </div>
                  );
                })}

              </div>
            )}

          </section>

        </div>
      )}
    </AppShell>
  );
}