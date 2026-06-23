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
  const [mensaje, setMensaje] = useState("");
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

       if (temporadaVigente?.fecha_termino_temp) {

          const hoy = new Date();

          const termino = new Date(
            temporadaVigente.fecha_termino_temp
          );

          const dias =
            Math.ceil(
              (
                termino.getTime() -
                hoy.getTime()
              ) /
              (1000 * 60 * 60 * 24)
            );

          if (dias > 30) {

            setMensaje(
              `La temporada finaliza en ${dias} días.`
            );

          } else if (dias > 7) {

            setMensaje(
              `Quedan ${dias} días para el cierre de la temporada.`
            );

          } else if (dias > 0) {

            setMensaje(
              `La temporada termina en ${dias} días.`
            );

          } else {

            setMensaje(
              "La temporada ha finalizado."
            );
          }
        }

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

          {temp ? (() => {

            const hoy = new Date();

            const inicio = new Date(
              temp.fecha_inicio_temp
            );

            const termino = new Date(
              temp.fecha_termino_temp
            );

            inicio.setHours(0, 0, 0, 0);
            termino.setHours(0, 0, 0, 0);

            const diasRestantes = Math.ceil(
              (termino.getTime() -
                hoy.getTime()) /
              (1000 * 60 * 60 * 24)
            );

            let mensaje = "";

            if (hoy < inicio) {
              mensaje =
                "La temporada aún no comienza.";
            } else if (diasRestantes <= 0) {
              mensaje =
                "La temporada ha finalizado.";
            } else if (diasRestantes === 1) {
              mensaje =
                "La temporada finaliza mañana.";
            } else if (diasRestantes <= 7) {
              mensaje =
                `La temporada termina en ${diasRestantes} días.`;
            } else {
              mensaje =
                "La temporada se encuentra en desarrollo.";
            }

            return (

              <div className="space-y-4">

                <div className="flex items-center justify-between p-6 rounded-xl bg-bg-elevated border border-line">


                  {/* MENSAJE DEL SISTEMA */}

                  <div className="flex-1">

                    <div className="font-display text-2xl font-bold text-ink">
                      {temp.nombre_temp}
                    </div>

                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-electric-500/30 bg-electric-500/10 px-5 py-4">

                    <Zap className="w-5 h-5 text-electric-800" />

                    <span className="text-sm text-ink">
                      {mensaje}
                    </span>

                  </div>


                </div>

                

                {/* FUTURAS NOTICIAS */}

                <div className="rounded-xl border border-line bg-bg-elevated px-5 py-4">
git sta
                  <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-ink-dim mb-2">

                    <CircleDot className="w-4 h-4" />

                    Noticias del ecosistema

                  </div>

                  <div className="text-sm text-ink-mute">
                    Próximamente aparecerán noticias automáticas,
                    resultados y actualizaciones de los eventos.
                  </div>

                </div>

              </div>

            );

          })() : (

            <div className="text-ink-mute">
              No hay temporada vigente.
            </div>

          )}

        </section>

      </div>
    )}
  </AppShell>
);
}