"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { Modal } from "@/components/Modal";
import { TemporadasService } from "@/services/temporadas.service";
import type { Temporada } from "@/types";
import { Plus } from "lucide-react";

export default function TemporadasPage() {
  const [items, setItems] = useState<Temporada[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ nombre_temp: "" });
  const [loading, setLoading] = useState(false);

  // ===============================
  // FORMATO DE FECHA
  // ===============================
  const formatDate = (dateStr: string) => {
    const [datePart] = dateStr.split("T");
    const [year, month, day] = datePart.split("-");

    return `${Number(day)}/${Number(month)}/${year}`;
  };

  // ===============================
  // ESTADO DE EDICIÓN
  // ===============================
  const calcularEstadoEdicion = (
    fechaInicio?: string | null,
    fechaTermino?: string | null
  ) => {
    if (!fechaInicio || !fechaTermino) return 0;

    const hoy = new Date();
    const inicio = new Date(fechaInicio);
    const termino = new Date(fechaTermino);

    hoy.setHours(0, 0, 0, 0);
    inicio.setHours(0, 0, 0, 0);
    termino.setHours(0, 0, 0, 0);

    if (hoy < inicio) return 0;
    if (hoy > termino) return 100;

    return 50;
  };

  // ===============================
  // FECHAS DE TEMPORADA (MIN/MAX)
  // ===============================
  const obtenerFechasTemporada = (temp: Temporada) => {
    const ediciones = temp.evento_edicions || [];

    const conFechas = ediciones.filter(
      (ed) => ed.fecha_inicio && ed.fecha_termino
    );

    if (!conFechas.length) {
      return { inicio: null, termino: null };
    }

    const fechaMinima = Math.min(
      ...conFechas.map((ed) =>
        new Date(ed.fecha_inicio!).getTime()
      )
    );

    const fechaMaxima = Math.max(
      ...conFechas.map((ed) =>
        new Date(ed.fecha_termino!).getTime()
      )
    );

    return {
      inicio: new Date(fechaMinima).toISOString().split("T")[0],
      termino: new Date(fechaMaxima).toISOString().split("T")[0],
    };
  };

  // ===============================
  // AVANCE TEMPORADA
  // ===============================
  const calcularPorcentajeTemporada = (temp: Temporada) => {
    const fechas = obtenerFechasTemporada(temp);

    if (!fechas.inicio || !fechas.termino) return 0;

    const hoy = new Date();
    const inicio = new Date(fechas.inicio);
    const termino = new Date(fechas.termino);

    hoy.setHours(0, 0, 0, 0);
    inicio.setHours(0, 0, 0, 0);
    termino.setHours(0, 0, 0, 0);

    let avanceTemporal = 0;

    if (hoy <= inicio) avanceTemporal = 0;
    else if (hoy >= termino) avanceTemporal = 100;
    else {
      const total = termino.getTime() - inicio.getTime();
      const actual = hoy.getTime() - inicio.getTime();
      avanceTemporal = (actual / total) * 100;
    }

    const ediciones = temp.evento_edicions || [];

    if (!ediciones.length) return avanceTemporal;

    const avanceEventos =
      ediciones.reduce(
        (acc, ed) =>
          acc +
          calcularEstadoEdicion(ed.fecha_inicio, ed.fecha_termino),
        0
      ) / ediciones.length;

    return (avanceTemporal + avanceEventos) / 2;
  };

  // ===============================
  // LOAD
  // ===============================
  const load = async () => {
    try {
      const data = await TemporadasService.list();

      const temporadasCalculadas = data.map((temp) => ({
        ...temp,
        porc_avance: calcularPorcentajeTemporada(temp),
      }));

      setItems(temporadasCalculadas);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // ===============================
  // CREATE TEMPORADA
  // ===============================
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);

    try {
      await TemporadasService.create({
        ...form,
        porc_avance: 0,
      });

      setOpen(false);
      setForm({ nombre_temp: "" });

      await load();
    } catch (error) {
      console.error(error);
      alert("Ocurrió un error al crear la temporada.");
    }
  };

  return (
    <AppShell>
      <PageHeader
        title="Temporadas"
        actions={
          <button onClick={() => setOpen(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Nueva Temporada
          </button>
        }
      />

      <div className="grid gap-4">
        {items.map((t) => {
          const ediciones = t.evento_edicions || [];
          const fechas = obtenerFechasTemporada(t);
          const hoy = new Date();

          const preparacion = ediciones.filter((ed) => {
            if (!ed.fecha_inicio || !ed.fecha_termino) return true;
            return hoy < new Date(ed.fecha_inicio);
          }).length;

          const finalizados = ediciones.filter((ed) => {
            if (!ed.fecha_termino) return false;
            return hoy > new Date(ed.fecha_termino);
          }).length;

          const progreso = ediciones.length - preparacion - finalizados;

          return (
            <div
              key={t.id}
              className="card p-6 flex items-center gap-8 hover:border-cyan-glow/40 transition"
            >
              <div className="font-display text-5xl font-bold text-cyan-glow w-24">
                {Math.round(t.porc_avance ?? 0)}%
              </div>

              <div className="flex-1">
                <div className="font-display text-2xl font-bold text-ink">
                  {t.nombre_temp}
                </div>

                <div className="text-sm text-ink-dim mt-1">
                  {fechas.inicio && fechas.termino
                    ? `${formatDate(
                        fechas.inicio
                      )} - ${formatDate(fechas.termino)}`
                    : "Sin fechas definidas"}
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="text-sm text-ink-dim">
                  Total de Eventos:
                  <span className="text-ink font-semibold ml-1">
                    {ediciones.length}
                  </span>
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/15 text-yellow-400 border border-yellow-500/30">
                    Preparación: {preparacion}
                  </span>

                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/15 text-green-400 border border-green-500/30">
                    En progreso: {progreso}
                  </span>

                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-500/15 text-red-400 border border-red-500/30">
                    Finalizados: {finalizados}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {items.length === 0 && (
          <div className="card p-10 text-center text-ink-mute">
            No hay temporadas. Crea la primera.
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Nueva Temporada">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Nombre de la temporada</label>
            <input
              className="input"
              value={form.nombre_temp}
              onChange={(e) =>
                setForm({ ...form, nombre_temp: e.target.value })
              }
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            {loading ? "Creando..." : "Crear"}
          </button>
        </form>
      </Modal>
    </AppShell>
  );
}