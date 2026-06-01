"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { Modal } from "@/components/Modal";
import { TemporadasService } from "@/services/temporadas.service";
import type { Temporada } from "@/types";
import { Plus } from "lucide-react";

export default function TemporadasPage() {
  const [items, setItems] = useState<Temporada[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ nombre_temp: "", fecha_inicio_temp: "", fecha_termino_temp: "" });

  const calcularEstadoEvento = (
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
      return 0;
    }

    if (hoy > termino) {
      return 100;
    }

    return 50;
  };

    const calcularPorcentajeTemporada = (temp: Temporada) => {

    const hoy = new Date();

    const inicio = new Date(temp.fecha_inicio_temp);

    const termino = new Date(temp.fecha_termino_temp);

    hoy.setHours(0, 0, 0, 0);
    inicio.setHours(0, 0, 0, 0);
    termino.setHours(0, 0, 0, 0);

    let avanceTemporal = 0;

    if (hoy <= inicio) {

      avanceTemporal = 0;

    } else if (hoy >= termino) {

      avanceTemporal = 100;

    } else {

      const tiempoTotal =
        termino.getTime() - inicio.getTime();

      const tiempoTranscurrido =
        hoy.getTime() - inicio.getTime();

      avanceTemporal =
        (tiempoTranscurrido / tiempoTotal) * 100;
    }

    const eventos = temp.eventos || [];

    // Excepción MVP:
    // si no hay eventos, usar solamente el avance temporal.

    if (eventos.length === 0) {
      return 0;
    }

    const avanceEventos =
      eventos.reduce(
        (acc, ev) =>
          acc +
          calcularEstadoEvento(
            ev.fecha_inicio_ev,
            ev.fecha_termino_ev
          ),
        0
      ) / eventos.length;

    return (
      avanceTemporal +
      avanceEventos
    ) / 2;
  };

  const load = async () => {

    try {

      const data =
        await TemporadasService.list();

      const temporadasCalculadas =
        data.map((temp) => ({
          ...temp,
          porc_avance:
            calcularPorcentajeTemporada(temp),
        }));

      setItems(
        temporadasCalculadas
      );

    } catch (error) {

      console.error(error);

    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const fechaInicio = new Date(form.fecha_inicio_temp);
    const fechaTermino = new Date(form.fecha_termino_temp);

    // Validación fechas
    if (fechaTermino < fechaInicio) {
      alert("La fecha de término no puede ser menor a la fecha de inicio.");
      return;
    }

    try {
      await TemporadasService.create({
        ...form,
        porc_avance: 0,
      });

      setOpen(false);

      setForm({
        nombre_temp: "",
        fecha_inicio_temp: "",
        fecha_termino_temp: "",
      });

      load();
    } catch (error) {
      console.error(error);
      alert("Ocurrió un error al crear la temporada.");
    }
  };

  return (
    <AppShell>
      <PageHeader title="Temporadas"
        actions={<button onClick={() => setOpen(true)} className="btn-primary"><Plus className="w-4 h-4" /> Nueva Temporada</button>}
      />
      <div className="grid gap-4">
        {items.map(t => {
          const eventos = t.eventos || [];
          return (
            <Link key={t.id} href={`/eventos?temporada=${t.id}`} className="card p-6 flex items-center gap-8 hover:border-cyan-glow/40 transition">
              <div className="font-display text-5xl font-bold text-cyan-glow w-24">{Math.round(t.porc_avance ?? 0)}%</div>
              <div className="flex-1">
                <div className="font-display text-2xl font-bold text-ink">{t.nombre_temp}</div>
                <div className="text-sm text-ink-dim mt-1">
                  Desde el {new Date(t.fecha_inicio_temp).toLocaleDateString("es-CL")} hasta {new Date(t.fecha_termino_temp).toLocaleDateString("es-CL")}
                </div>
              </div>
              <div className="text-sm text-ink-dim space-y-1 text-right">
                <div>Eventos activos: <span className="text-ink font-semibold">{eventos.length}</span></div>
              </div>
            </Link>
          );
        })}
        {items.length === 0 && <div className="card p-10 text-center text-ink-mute">No hay temporadas. Crea la primera.</div>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Nueva Temporada">
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Nombre de la temporada</label>
            <input className="input" value={form.nombre_temp} onChange={e => setForm({ ...form, nombre_temp: e.target.value })} required /></div>
          <div><label className="label">Fecha de inicio</label>
            <input type="date" className="input" value={form.fecha_inicio_temp} onChange={e => setForm({ ...form, fecha_inicio_temp: e.target.value })} required /></div>
          <div><label className="label">Fecha de término</label>
            <input type="date" className="input" value={form.fecha_termino_temp} onChange={e => setForm({ ...form, fecha_termino_temp: e.target.value })} required /></div>
          <button type="submit" className="btn-primary w-full">Crear</button>
        </form>
      </Modal>
    </AppShell>
  );
}
