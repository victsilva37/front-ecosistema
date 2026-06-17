"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { EventosService } from "@/services/eventos.service";
import type { Evento, Temporada } from "@/types";
import { TemporadasService } from "@/services/temporadas.service";

export default function EventoDetalle() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [ev, setEv] = useState<Evento | null>(null);
  const [temporadas, setTemporadas] = useState<Temporada[]>([]);
  const [temporadaSeleccionada, setTemporadaSeleccionada] =
  useState<string>("");

  const [editing, setEditing] = useState(false);
  const [previewLogo, setPreviewLogo] = useState<string | null>(null);
  const [previewBanner, setPreviewBanner] = useState<string | null>(null);

  const [form, setForm] = useState({
    nombre_evento: "",
    fecha_inicio_ev: "",
    fecha_termino_ev: "",
    logo: null as File | null,
    banner: null as File | null,
  });

  useEffect(() => {
  const load = async () => {
    try {

      const evento =
        await EventosService.get(id);

      setEv(evento);

      const temps =
        await TemporadasService.list();

      const asociadas =
        temps
          .filter((t) =>
            t.eventos?.some(
              (e) => e.id === evento.id
            )
          )
          .sort(
            (a, b) =>
              new Date(b.fecha_inicio_temp).getTime() -
              new Date(a.fecha_inicio_temp).getTime()
          );

      setTemporadas(asociadas);

      const hoy = new Date();

      hoy.setHours(0, 0, 0, 0);

      const vigente =
        asociadas.find((t) => {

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
        vigente?.id?.toString() ??
        asociadas[0]?.id?.toString() ??
        ""
      );

    } catch (error) {
      console.error(error);
    }
  };
  load();
}, [id]);

  useEffect(() => {
    if (ev) {
      setForm({
        nombre_evento: ev.nombre_evento,
        fecha_inicio_ev: ev.fecha_inicio_ev,
        fecha_termino_ev: ev.fecha_termino_ev,
        logo: null,
        banner: null,
      });
    }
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
    fechaInicio: string,
    fechaTermino: string
  ) => {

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

    const fechaInicio = new Date(form.fecha_inicio_ev);
    const fechaTermino = new Date(form.fecha_termino_ev);

    if (fechaTermino < fechaInicio) {
      alert(
        "La fecha de término no puede ser menor a la fecha de inicio."
      );
      return;
    }
    
    try {

      let logoId = ev?.img_logo_ev?.id;
      let bannerId = ev?.img_banner_ev?.id;

      if (form.logo) {
        const uploaded =
          await EventosService.uploadImage(form.logo);

        logoId = uploaded.id;
      }

      if (form.banner) {
        const uploaded =
          await EventosService.uploadImage(form.banner);

        bannerId = uploaded.id;
      }

      const payload: any = {
        nombre_evento: form.nombre_evento,
        fecha_inicio_ev: form.fecha_inicio_ev,
        fecha_termino_ev: form.fecha_termino_ev,
        img_logo_ev: logoId,
        img_banner_ev: bannerId,
      };

      await EventosService.update(
        ev.documentId,
        payload
      );

      const actualizado =
        await EventosService.get(ev.documentId);

      setEv(actualizado);

      setEditing(false);

    } catch (error) {

      console.error(error);

      alert("Error al actualizar evento");
    }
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
          <select
            className="input min-w-[220px]"
            value={temporadaSeleccionada}
            onChange={(e) =>
              setTemporadaSeleccionada(
                e.target.value
              )
            }
          >
            {temporadas.map((t) => (
              <option
                key={t.id}
                value={t.id}
              >
                {t.nombre_temp}
              </option>
            ))}
          </select>
        }
      />

      <div className="card overflow-hidden mb-6">

          {/* HERO */}

         <div className="relative h-72">

            {ev.img_banner_ev?.url ? (
              <img
                src={
                  previewBanner ||
                  `${ev.img_banner_ev.url}`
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
                    <img
                      src={
                        previewLogo ||
                        `${ev.img_logo_ev?.url}`
                      }
                      alt={ev.nombre_evento}
                      className="w-full h-full object-contain"
                    />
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
                    value={form.fecha_inicio_ev}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        fecha_inicio_ev: e.target.value,
                      })
                    }
                  />
                ) : (
                  formatDate(ev.fecha_inicio_ev)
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
                    ev.fecha_inicio_ev,
                    ev.fecha_termino_ev
                  ) === "Preparación"
                    ? "text-yellow-400"
                    : getEstadoEvento(
                        ev.fecha_inicio_ev,
                        ev.fecha_termino_ev
                      ) === "En Progreso"
                    ? "text-green-400"
                    : "text-red-400"
                }`}
              >
                {getEstadoEvento(
                  ev.fecha_inicio_ev,
                  ev.fecha_termino_ev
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
                    value={form.fecha_termino_ev}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        fecha_termino_ev: e.target.value,
                      })
                    }
                  />
                ) : (
                  formatDate(ev.fecha_termino_ev)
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
