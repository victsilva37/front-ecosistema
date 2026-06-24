"use client";
export const dynamic = "force-dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { Modal } from "@/components/Modal";
import { EquiposService } from "@/services/equipos.service";
import type { Equipo } from "@/types";
import { Plus, Shield } from "lucide-react";

export default function EquiposPage() {
  const [items, setItems] = useState<Equipo[]>([]);
  const [open, setOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Equipo | null>(null);
  const [form, setForm] = useState({
  nombre_equipo: "",
  logo: null as File | null,
});
  const [submitting, setSubmitting] = useState(false);

  const load = () => EquiposService.list().then(setItems).catch(console.error);
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {

  e.preventDefault();

  setSubmitting(true);

  try {

    let logoId = editingTeam?.img_logo_eq?.id || null;

    if (form.logo) {

      const uploadedLogo =
        await EquiposService.uploadImage(form.logo);

      logoId = uploadedLogo.id;
    }

    const payload: any = {
      nombre_equipo: form.nombre_equipo,
    };

    if (logoId) {
      payload.img_logo_eq = logoId;
    }

    if (editingTeam) {

     await EquiposService.update(
      editingTeam.documentId,
      payload
    );

    } else {

      await EquiposService.create(payload);
    }

    setOpen(false);

    setEditingTeam(null);

    setForm({
      nombre_equipo: "",
      logo: null,
    });

    load();

  } catch (error) {

    console.error(error);

    alert("Error al guardar equipo");
  }
  finally {
    setSubmitting(false);
  }
};

  return (
    <AppShell>
      <PageHeader title="Equipos"
        actions={<button onClick={() => setOpen(true)} className="btn-primary"><Plus className="w-4 h-4" /> Nuevo Equipo</button>}
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {items.map(eq => (
          <div
            key={eq.id}
            className="card p-4 flex flex-col items-center gap-3"
          >
            <div className="w-24 h-24 rounded-xl bg-bg-elevated grid place-items-center border border-line overflow-hidden">
              {eq.img_logo_eq
                ? // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`${eq.img_logo_eq.url}`}
                    alt={eq.nombre_equipo}
                    className="w-full h-full object-contain"
                  />
                : <Shield className="w-10 h-10 text-cyan-glow" />}
            </div>
            <div className="text-sm font-semibold text-ink text-center">{eq.nombre_equipo}</div>

            <div className="flex gap-2 mt-2">

              <button
                type="button"
                onClick={() => {
                  setEditingTeam(eq);
                  setForm({
                    nombre_equipo: eq.nombre_equipo,
                    logo: null,
                  });
                  setOpen(true);
                }}
                className="btn-secondary text-xs"
              >
                Editar
              </button>

              <button
                type="button"
                onClick={async () => {
                  const confirmDelete = confirm(
                    `¿Eliminar equipo "${eq.nombre_equipo}"?`
                  );
                  if (!confirmDelete) return;
                  try {
                    await EquiposService.remove(eq.documentId);
                    load();
                  } catch (error) {
                    console.error(error);
                    alert("Error al eliminar equipo");
                  }
                }}
                className="btn-danger text-xs"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 && <div className="col-span-full card p-10 text-center text-ink-mute">Aún no hay equipos.</div>}
      </div>

      <Modal open={open} onClose={() => {
        setOpen(false);
        setEditingTeam(null);
        setForm({
          nombre_equipo: "",
          logo: null,
        });
    }} title={editingTeam ? "Editar Equipo" : "Nuevo Equipo"}>
        <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Logo del equipo</label>

              {editingTeam?.img_logo_eq && (
                <div className="flex justify-center">
                  <img
                    src={`${editingTeam.img_logo_eq.url}`}
                    alt={editingTeam.nombre_equipo}
                    className="w-24 h-24 object-contain rounded-xl border border-line"
                  />
                </div>
              )}

              <input
                type="file"
                accept="image/*"
                className="input"
                onChange={(e) =>
                  setForm({
                    ...form,
                    logo: e.target.files?.[0] || null
                  })
                }
              />
            </div>

            <div>
              <label className="label">Nombre del equipo</label>

              <input
                className="input"
                value={form.nombre_equipo}
                onChange={(e) =>
                  setForm({
                    ...form,
                    nombre_equipo: e.target.value
                  })
                }
                required
              />
            </div>

            <button className="btn-primary w-full" disabled={submitting}>
              {submitting ? "Creando" : (editingTeam ? "Guardar cambios" : "Crear")}
            </button>
        </form>
      </Modal>
    </AppShell>
  );
}
