"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { EventosService } from "@/services/eventos.service";
import type { Evento, EventoEdicion, Temporada } from "@/types";
import { TemporadasService } from "@/services/temporadas.service";
import { EventoEdicionService } from "@/services/evento-edicion.service";
import { useRef } from "react";
import { Edit3Icon } from "lucide-react";

export default function EventoDetalle() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [ev, setEv] = useState<Evento | null>(null);
  const [temporadas, setTemporadas] = useState<Temporada[]>([]);
  const [temporadaSeleccionada, setTemporadaSeleccionada] =
  useState<string>("");
  const [edicion, setEdicion] = useState<EventoEdicion | null>(null);
  const saveLock = useRef(false);
  const loadLock = useRef(false);
  const [open, setOpen] = useState(false);

  const [editing, setEditing] = useState(false);
  const [previewLogo, setPreviewLogo] = useState<string | null>(null);
  const [previewBanner, setPreviewBanner] = useState<string | null>(null);

 const [form, setForm] = useState({
  nombre_evento: "",
  fecha_inicio: "",
  fecha_termino: "",
  logo: null as File | null,
  banner: null as File | null,
});

  const [temporadaForm, setTemporadaForm] = useState({
  nombre_temp: "",
});


const loadEdicion = async () => {
  if (!ev || !temporadaSeleccionada) return;

  const data =
    await EventoEdicionService.getByEventoAndTemporada(
      ev.documentId,
      temporadaSeleccionada
    );

  setEdicion(data || null);

  setForm((prev) => ({
    ...prev,
    fecha_inicio: data?.fecha_inicio ?? "",
    fecha_termino: data?.fecha_termino ?? "",
  }));
};
useEffect(() => {


  loadEdicion();
}, [ev, temporadaSeleccionada]);

  useEffect(() => {
  const load = async () => {
    try {

      const evento =
        await EventosService.get(id);

      setEv(evento);

      const temps =
  await TemporadasService.list();

  const ordenadas = [...temps].sort(
    (a, b) => {

      if (!a.fecha_inicio_temp) return 1;
      if (!b.fecha_inicio_temp) return -1;

      return (
        new Date(b.fecha_inicio_temp).getTime() -
        new Date(a.fecha_inicio_temp).getTime()
      );
    }
  );

  setTemporadas(ordenadas);

  const hoy = new Date();

  hoy.setHours(0, 0, 0, 0);

  const vigente =
    ordenadas.find((t) => {

      if (
        !t.fecha_inicio_temp ||
        !t.fecha_termino_temp
      ) {
        return false;
      }

      const inicio =
        new Date(t.fecha_inicio_temp);

      const termino =
        new Date(t.fecha_termino_temp);

      inicio.setHours(0, 0, 0, 0);
      termino.setHours(0, 0, 0, 0);

      return (
        hoy >= inicio &&
        hoy <= termino
      );
    });

  setTemporadaSeleccionada(
  vigente?.documentId ??
  ordenadas[0]?.documentId ??
  ""
);

    } catch (error) {
      console.error(error);
    }
  };
  load();
}, [id]);

const submitTemporada = async (
  e: React.FormEvent
) => {

  e.preventDefault();

  try {

    const nuevaTemporada = await TemporadasService.create({
      nombre_temp:
        temporadaForm.nombre_temp,
    });

    const temps =
      await TemporadasService.list();

    const ordenadas = [...temps].sort(
      (a, b) => {

        if (!a.fecha_inicio_temp) return 1;
        if (!b.fecha_inicio_temp) return -1;

        return (
          new Date(b.fecha_inicio_temp).getTime() -
          new Date(a.fecha_inicio_temp).getTime()
        );
      }
    );

    setTemporadas(ordenadas);

    setTemporadaSeleccionada(
      nuevaTemporada.documentId
    );

    setOpen(false);

    setTemporadaForm({
      nombre_temp: "",
    });

  } catch (error) {

    console.error(error);

    alert(
      "Error al crear la temporada"
    );
  }
};

useEffect(() => {
  if (!ev) return;

  setForm((prev) => ({
    ...prev,
    nombre_evento: ev.nombre_evento,
  }));
}, [ev]);

  if (!ev) {
    return (
      <AppShell>
        <div className="text-ink-dim">
          Cargando...
        </div>
      </AppShell>
    );
  }

  const formatDate = (dateString: string) => {

  if (!dateString) return "-";

  const [year, month, day] =
    dateString.split("-");

  return `${day}-${month}-${year}`;
};

 const getEstadoEvento = (
  fechaInicio?: string,
  fechaTermino?: string
) => {

  if (!fechaInicio || !fechaTermino) {
    return "Preparación";
  }

  const hoy = new Date();

  const inicio = new Date(fechaInicio);
  const termino = new Date(fechaTermino);

  hoy.setHours(0,0,0,0);
  inicio.setHours(0,0,0,0);
  termino.setHours(0,0,0,0);

  if (hoy < inicio) {
    return "Preparación";
  }

  if (hoy > termino) {
    return "Finalizado";
  }

  return "En Progreso";
};

const saveChanges = async () => {
  try {

    // =====================================
    // EVENTO BASE
    // =====================================

    let logoId =
      ev?.img_logo_ev?.id;

    let bannerId =
      ev?.img_banner_ev?.id;

    if (form.logo) {

      const uploaded =
        await EventosService.uploadImage(
          form.logo
        );

      logoId = uploaded.id;
    }

    if (form.banner) {

      const uploaded =
        await EventosService.uploadImage(
          form.banner
        );

      bannerId = uploaded.id;
    }

    const payload: any = {
      nombre_evento:
        form.nombre_evento,
    };

    if (logoId) {
      payload.img_logo_ev =
        logoId;
    }

    if (bannerId) {
      payload.img_banner_ev =
        bannerId;
    }

    await EventosService.update(
      ev.documentId,
      payload
    );

  } catch (error) {

    console.error(error);

    alert(
      "Error al guardar información del evento."
    );
  }

  try {

    // =====================================
    // EDICIÓN DE TEMPORADA
    // =====================================

    await EventoEdicionService.upsert(
      ev.documentId,
      temporadaSeleccionada,
      {
        fecha_inicio:
          form.fecha_inicio || undefined,

        fecha_termino:
          form.fecha_termino || undefined,
      }
    );

    await TemporadasService.updateFechasFromEdiciones(
      temporadaSeleccionada
    );

    const nueva =
      await EventoEdicionService.getByEventoAndTemporada(
        ev.documentId,
        temporadaSeleccionada
      );

    setEdicion(nueva);

  } catch (error) {

    console.error(error);

    alert(
      "No se pudieron guardar las fechas de esta temporada."
    );
  }

  const actualizado =
    await EventosService.get(
      ev.documentId
    );

  setEv(actualizado);

  setEditing(false);
};

  return (
    <AppShell>
      <PageHeader
        title={ev.nombre_evento}
        breadcrumb={
          <span>
            Eventos &rsaquo; Información del evento
          </span>
        }
        actions={
           <div className="flex items-center gap-2">
               <select
                  className="input min-w-[180px]"
                  value={temporadaSeleccionada}
                  onChange={(e) =>
                    setTemporadaSeleccionada(
                      e.target.value
                    )
                  }
                >
                {temporadas.map((t) => (
                  <option
                    key={t.documentId}
                    value={t.documentId}
                  >
                    {t.nombre_temp}
                  </option>
                  
                ))}
            
              </select>

           </div>
         
        }
      />

     
      <div className="card overflow-hidden mb-6">

          {/* HERO */}

         <div className="relative h-72">

            {previewBanner || ev.img_banner_ev?.url ? (
              <img
                src={
                  previewBanner ||
                  `http://localhost:1337${ev.img_banner_ev?.url}`
                }
                alt={ev.nombre_evento}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-r from-electric-700 via-electric-500 to-cyan-glow" />
            )}

            {/* Overlay */}
            <div className="absolute inset-0 bg-black/50" />

            {/* Botón cambiar banner */}
            {editing && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById("banner-upload")?.click()
                  }
                  className="absolute top-4 right-4 z-30 btn-secondary"
                >
                  Cambiar banner
                </button>

                <input
                  id="banner-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {

                    const file =
                      e.target.files?.[0] || null;

                    if (!file) return;

                    setForm({
                      ...form,
                      banner: file,
                    });

                    setPreviewBanner(
                      URL.createObjectURL(file)
                    );
                  }}
                />
              </>
            )}

            <div className="absolute inset-0 bg-black/50" />

            <div className="absolute inset-0 flex items-center px-10">

              <div className="flex items-center gap-8">

                {/* Logo */}

                <div className="relative">

                  <div
                    className={`w-36 h-36 bg-white rounded-2xl overflow-hidden border-4 border-white shadow-2xl flex items-center justify-center ${
                      editing ? "cursor-pointer hover:opacity-80" : ""
                    }`}
                    onClick={() => {
                      if (editing) {
                        document
                          .getElementById("logo-upload")
                          ?.click();
                      }
                    }}
                  >
                    {previewLogo || ev.img_logo_ev?.url ? (
                      <img
                        src={
                          previewLogo ||
                          `http://localhost:1337${ev.img_logo_ev?.url}`
                        }
                        alt={ev.nombre_evento}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center text-gray-500 text-sm">
                        <span className="text-3xl mb-2">🖼️</span>
                        Sin logo
                      </div>
                    )}
                  </div>

                  {editing && (
                    <input
                      id="logo-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {

                        const file =
                          e.target.files?.[0] || null;

                        if (!file) return;

                        setForm({
                          ...form,
                          logo: file,
                        });

                        setPreviewLogo(
                          URL.createObjectURL(file)
                        );
                      }}
                    />
                  )}

                </div>

                {/* Nombre */}

                <div>

                  {editing ? (
                    <input
                      className="input text-3xl"
                      value={form.nombre_evento}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          nombre_evento: e.target.value,
                        })
                      }
                    />
                  ) : (
                    <h1 className="text-5xl font-display font-bold text-white drop-shadow-xl">
                      {ev.nombre_evento}
                    </h1>
                  )}


                </div>

              </div>

            </div>

          </div>

          {/* INFO */}

          <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-line bg-bg-elevated">

            <div className="p-6 text-center">

              <div className="text-xs uppercase tracking-wider text-ink-mute mb-2">
                Fecha de inicio
              </div>

              <div className="text-xl font-semibold text-ink">
                {editing ? (
                  <input
                    type="date"
                    className="input"
                    value={form.fecha_inicio}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        fecha_inicio: e.target.value,
                      })
                    }
                  />
                ) : (
                  formatDate(edicion?.fecha_inicio ?? "")
                )}
              </div>

            </div>

            <div className="p-6 text-center">

              <div className="text-xs uppercase tracking-wider text-ink-mute mb-2">
                Estado
              </div>

              <div
                className={`text-xl font-bold ${
                  getEstadoEvento(
                    form.fecha_inicio,
                    form.fecha_termino
                  ) === "Preparación"
                    ? "text-yellow-400"
                    : getEstadoEvento(
                        form.fecha_inicio,
                        form.fecha_termino
                      ) === "En Progreso"
                    ? "text-green-400"
                    : "text-red-400"
                }`}
              >
                {getEstadoEvento(
                  form.fecha_inicio,
                  form.fecha_termino
                )}
              </div>

            </div>

            <div className="p-6 text-center">

              <div className="text-xs uppercase tracking-wider text-ink-mute mb-2">
                Fecha de término
              </div>

              <div className="text-xl font-semibold text-ink">
                {editing ? (
                  <input
                    type="date"
                    className="input"
                    value={form.fecha_termino}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        fecha_termino: e.target.value,
                      })
                    }
                  />
                ) : (
                  formatDate(edicion?.fecha_termino ?? "")
                )}
              </div>

            </div>

          </div>

        </div>

        {/* COMING SOON */}

        <div className="card p-12 text-center mb-6">

          <div className="text-5xl mb-4">
            🚧
          </div>

          <h2 className="text-2xl font-bold text-ink mb-2">
            Próximamente
          </h2>

          <p className="text-ink-mute max-w-xl mx-auto">
            Este evento contará con nuevas funcionalidades en futuras versiones del Ecosistema Temporada.
          </p>

        </div>

        {/* ACCIONES */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="btn-secondary"
            >
              Editar evento
            </button>
          ) : (
            <>
              <button
                onClick={saveChanges}
                className="btn-primary"
              >
                Guardar cambios
              </button>

            </>
          )}

          <button
            onClick={async () => {

              if (
                confirm(
                  `¿Eliminar evento "${ev.nombre_evento}"?`
                )
              ) {

                await EventosService.remove(
                  ev.documentId
                );

                router.push("/eventos");
              }

            }}
            className="btn-danger"
          >
            Eliminar evento
          </button>

        </div>
    </AppShell>
  );
}
