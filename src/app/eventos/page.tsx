"use client";
export const dynamic = "force-dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { Modal } from "@/components/Modal";
import { EventosService } from "@/services/eventos.service";
import { EquiposService } from "@/services/equipos.service";
import { TemporadasService } from "@/services/temporadas.service";
import type { Evento, Equipo, Temporada } from "@/types";
import { Plus } from "lucide-react";

import { Suspense } from "react";

export default function EventosPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <EventosPageContent />
    </Suspense>
  );
}



const TIPOS = ["Competitivo", "Personal (Coming soon..)"];

function EventosPageContent() {

  const searchParams = useSearchParams();
  const temporadaId = searchParams.get("temporada");

  const [items, setItems] = useState<Evento[]>([]);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [temps, setTemps] = useState<Temporada[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    nombre_evento: "",
    fecha_inicio_ev: "",
    fecha_termino_ev: "",
    tipo: TIPOS[0],
    equipos: [] as number[],

    logo: null as File | null,
    banner: null as File | null,
  });
  const [equiposPage, setEquiposPage] = useState(0);
    const equiposPorPagina = 6;

  const equiposPaginados = equipos.slice(
    equiposPage * equiposPorPagina,
    (equiposPage + 1) * equiposPorPagina
  );

  const totalPaginas = Math.ceil(equipos.length / equiposPorPagina);

    const load = async () => {
    try {
      const data = await EventosService.list();

      if (temporadaId) {
        const filtrados = data.filter(
          ev => ev.temporada?.id === Number(temporadaId)
        );

        setItems(filtrados);
      } else {
        setItems(data);
      }

    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    load();

    EquiposService.list()
      .then(setEquipos)
      .catch(console.error);

    TemporadasService.list()
      .then(setTemps)
      .catch(console.error);

  }, [temporadaId]);

  const toggleEquipo = (id: number) =>
    setForm(f => ({ ...f, equipos: f.equipos.includes(id) ? f.equipos.filter(x => x !== id) : [...f.equipos, id] }));

  const submit = async (e: React.FormEvent) => {

    e.preventDefault();

    const fechaInicio = new Date(form.fecha_inicio_ev);
    const fechaTermino = new Date(form.fecha_termino_ev);

    if (fechaTermino < fechaInicio) {
      alert(
        "La fecha de término no puede ser menor a la fecha de inicio."
      );
      return;
    }

    try {

      let logoId = null;
      let bannerId = null;

      // SUBIR LOGO
      if (form.logo) {

        const uploadedLogo = await EventosService.uploadImage(form.logo);

        logoId = uploadedLogo.id;
      }

      // SUBIR BANNER
      if (form.banner) {

        const uploadedBanner = await EventosService.uploadImage(form.banner);

        bannerId = uploadedBanner.id;
      }

      // PAYLOAD LIMPIO
      const payload: any = {
        nombre_evento: form.nombre_evento,
      };

      if (form.fecha_inicio_ev) {
        payload.fecha_inicio_ev = form.fecha_inicio_ev;
      }

      if (form.fecha_termino_ev) {
        payload.fecha_termino_ev = form.fecha_termino_ev;
      }

      if (temporadaId) {
        payload.temporada = Number(temporadaId);
      }

      if (form.equipos.length > 0) {
        payload.equipos = {
          connect: form.equipos,
        };
      }

      if (logoId) {
        payload.img_logo_ev = logoId;
      }

      if (bannerId) {
        payload.img_banner_ev = bannerId;
      }

      console.log(payload);

      await EventosService.create(payload);

      setOpen(false);

      setForm({
        nombre_evento: "",
        fecha_inicio_ev: "",
        fecha_termino_ev: "",
        tipo: TIPOS[0],
        equipos: [],
        logo: null,
        banner: null,
      });

      load();

    } catch (error: any) {

      console.error(error.response?.data || error);

      alert("Error al crear evento");
    }
  };

  const getEstadoEvento = (
    fechaInicio: string,
    fechaTermino: string
  ) => {

    const hoy = new Date();

    const inicio = new Date(fechaInicio);

    const termino = new Date(fechaTermino);

    // reset horas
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

  return (
    <AppShell>
      <PageHeader title="Eventos"
        actions={<button onClick={() => setOpen(true)} className="btn-primary"><Plus className="w-4 h-4" /> Nuevo Evento</button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
       

        {items.map(ev => (
          <Link key={ev.id} href={`/eventos/${ev.documentId}`}
            className="card aspect-[3/4] overflow-hidden relative group hover:border-cyan-glow/50 transition">
            {ev.img_banner_ev?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`${ev.img_banner_ev.url}`} //http://localhost:1337 es la URL base de Strapi, ajustar si es diferente
                alt={ev.nombre_evento}
                className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-electric-700 via-electric-500 to-cyan-glow/60" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <div className="font-display font-bold text-lg text-white drop-shadow">{ev.nombre_evento}</div>
              <div className="text-xs text-cyan-soft mt-1">
                {getEstadoEvento(
                  ev.fecha_inicio_ev,
                  ev.fecha_termino_ev
                )}
              </div>
            </div>
          </Link>
        ))}
        <button onClick={() => setOpen(true)}
          className="card aspect-[3/4] grid place-items-center border-dashed text-ink-dim hover:text-cyan-glow hover:border-cyan-glow/50 transition">
          <Plus className="w-12 h-12" strokeWidth={1.5} />
        </button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Nuevo Evento">
        <form onSubmit={submit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
           <div>
            <label className="label">Logo del evento</label>
              <input
                type="file"
                accept="image/*"
                className="input"
                required
                onChange={(e) =>
                  setForm({
                    ...form,
                    logo: e.target.files?.[0] || null
                  })
                }
              />
          </div>

          <div>
            <label className="label">Banner del evento</label>

            <input
              type="file"
              accept="image/*"
              required
              className="input"
              onChange={(e) =>
                setForm({
                  ...form,
                  banner: e.target.files?.[0] || null
                })
              }
            />
          </div>
          <div><label className="label">Nombre del evento</label>
            <input className="input" value={form.nombre_evento} onChange={e => setForm({ ...form, nombre_evento: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Fecha inicio</label>
              <input type="date" className="input" value={form.fecha_inicio_ev} onChange={e => setForm({ ...form, fecha_inicio_ev: e.target.value })} required /></div>
            <div><label className="label">Fecha término</label>
              <input type="date" className="input" value={form.fecha_termino_ev} onChange={e => setForm({ ...form, fecha_termino_ev: e.target.value })} required /></div>
          </div>
          
          
    
          <div><label className="label">Tipo de evento</label>

            <select
              className="input"
              value={form.tipo}
              onChange={(e) =>
                setForm({
                  ...form,
                  tipo: e.target.value
                })
              }
            >
              <option value="Competitivo">
                Competitivo
              </option>

              <option value="Personal" disabled>
                Personal (Próximamente)
              </option>
            </select>
          </div>
          
          <div>
           {form.tipo === "Competitivo" && (
          <div>
            <label className="label">
              Equipos participantes
            </label>

            {equipos.length === 0 ? (
              <div className="text-xs text-ink-mute">
                No hay equipos registrados.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {equiposPaginados.map((eq) => {
                    const selected = form.equipos.includes(eq.id);

                    return (
                      <button
                        type="button"
                        key={eq.id}
                        onClick={() => toggleEquipo(eq.id)}
                        className={`
                          relative rounded-xl border p-3 transition
                          flex flex-col items-center justify-center gap-2
                          hover:border-cyan-glow/60
                          ${
                            selected
                              ? "border-cyan-glow bg-cyan-glow/10"
                              : "border-line bg-bg-elevated/60"
                          }
                        `}
                      >
                        <div className="w-14 h-14 rounded-full overflow-hidden bg-bg flex items-center justify-center border border-line">

                          {eq.img_logo_eq ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={`http://localhost:1337${eq.img_logo_eq.url}`}
                              alt={eq.nombre_equipo}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src="/images/default-team.png"
                              alt="Equipo"
                              className="w-8 h-8 opacity-60"
                            />
                          )}
                        </div>

                        <span className="text-xs text-center font-medium">
                          {eq.nombre_equipo}
                        </span>

                        {selected && (
                          <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-cyan-glow" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {totalPaginas > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <button
                      type="button"
                      disabled={equiposPage === 0}
                      onClick={() =>
                        setEquiposPage((p) => Math.max(p - 1, 0))
                      }
                      className="btn-secondary disabled:opacity-40"
                    >
                      Anterior
                    </button>

                    <span className="text-xs text-ink-mute">
                      Página {equiposPage + 1} de {totalPaginas}
                    </span>

                    <button
                      type="button"
                      disabled={equiposPage >= totalPaginas - 1}
                      onClick={() =>
                        setEquiposPage((p) =>
                          Math.min(p + 1, totalPaginas - 1)
                        )
                      }
                      className="btn-secondary disabled:opacity-40"
                    >
                      Siguiente
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
        </div>     
              
          <button type="submit" className="btn-primary w-full">Crear</button>
        </form>
      </Modal>
    </AppShell>
  );
}
