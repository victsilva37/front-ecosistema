// "use client";
// import { useEffect, useState } from "react";
// import { useParams, useRouter } from "next/navigation";
// import { AppShell } from "@/components/AppShell";
// import { PageHeader } from "@/components/PageHeader";
// import { TemporadasService } from "@/services/temporadas.service";
// import type { Temporada } from "@/types";

// export default function TemporadaDetalle() {
//   const { id } = useParams<{ id: string }>();
//   const router = useRouter();
//   const [t, setT] = useState<Temporada | null>(null);

//   useEffect(() => { TemporadasService.get(id).then(setT).catch(console.error); }, [id]);

//   if (!t) return <AppShell><div className="text-ink-dim">Cargando…</div></AppShell>;

//   return (
//     <AppShell>
//       <PageHeader title={t.nombre_temp} breadcrumb={<span className="text-ink-dim">Temporadas &rsaquo; Detalle</span>} />
//       <div className="card p-6 mb-6 grid grid-cols-3 gap-6">
//         <div><div className="label">Fecha inicio</div><div className="text-ink font-semibold">{new Date(t.fecha_inicio_temp).toLocaleDateString("es-CL")}</div></div>
//         <div><div className="label">Fecha término</div><div className="text-ink font-semibold">{new Date(t.fecha_termino_temp).toLocaleDateString("es-CL")}</div></div>
//         <div><div className="label">Avance</div><div className="text-cyan-glow font-bold text-2xl">{Math.round(t.porc_avance ?? 0)}%</div></div>
//       </div>
//       <div className="flex gap-3">
//         <button onClick={async () => { if (confirm("¿Eliminar temporada?")) { await TemporadasService.remove(t.id); router.replace("/temporadas"); } }}
//           className="btn-danger">Eliminar temporada</button>
//       </div>
//     </AppShell>
//   );
// }
