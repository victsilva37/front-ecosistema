export const dynamic = "force-dynamic";

"use client";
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
  const [nombre, setNombre] = useState("");

  const load = () => EquiposService.list().then(setItems).catch(console.error);
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await EquiposService.create({ nombre_equipo: nombre });
    setOpen(false); setNombre(""); load();
  };

  return (
    <AppShell>
      <PageHeader title="Equipos"
        actions={<button onClick={() => setOpen(true)} className="btn-primary"><Plus className="w-4 h-4" /> Nuevo Equipo</button>}
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {items.map(eq => (
          <Link key={eq.id} href={`/equipos/${eq.id}`} className="card p-4 flex flex-col items-center gap-3 hover:border-cyan-glow/50 transition">
            <div className="w-24 h-24 rounded-xl bg-bg-elevated grid place-items-center border border-line overflow-hidden">
              {eq.img_logo_eq
                ? // eslint-disable-next-line @next/next/no-img-element
                  <img src={eq.img_logo_eq} alt={eq.nombre_equipo} className="w-full h-full object-contain" />
                : <Shield className="w-10 h-10 text-cyan-glow" />}
            </div>
            <div className="text-sm font-semibold text-ink text-center">{eq.nombre_equipo}</div>
          </Link>
        ))}
        {items.length === 0 && <div className="col-span-full card p-10 text-center text-ink-mute">Aún no hay equipos.</div>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Nuevo Equipo">
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Nombre del equipo</label>
            <input className="input" value={nombre} onChange={e => setNombre(e.target.value)} required /></div>
          <button className="btn-primary w-full">Crear</button>
        </form>
      </Modal>
    </AppShell>
  );
}
