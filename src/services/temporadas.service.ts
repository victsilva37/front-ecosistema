import { api, flatten } from "@/lib/api";
import type { Temporada } from "@/types";

/**
 * Normaliza la respuesta de Strapi:
 * evento_edicions -> ediciones (front-friendly)
 */
const normalizeTemporada = (t: Temporada): Temporada => {
  return {
    ...t,
    evento_edicions: (t as any).evento_edicions || [],
  };
};

export const TemporadasService = {
  async list(): Promise<Temporada[]> {
    const { data } = await api.get(
      "/temporadas?populate=evento_edicions"
    );

    return flatten<Temporada[]>(data).map(normalizeTemporada);
  },

  async get(id: number | string): Promise<Temporada> {
    const { data } = await api.get(
      `/temporadas/${id}?populate=evento_edicions`
    );

    return normalizeTemporada(flatten<Temporada>(data));
  },

  async create(payload: Partial<Temporada>): Promise<Temporada> {
    const { data } = await api.post("/temporadas", {
      data: payload,
    });

    return normalizeTemporada(flatten<Temporada>(data));
  },

  async update(id: number, payload: Partial<Temporada>): Promise<Temporada> {
    const { data } = await api.put(`/temporadas/${id}`, {
      data: payload,
    });

    return normalizeTemporada(flatten<Temporada>(data));
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/temporadas/${id}`);
  },

  // ======================================================
  // 🔥 AUTO UPDATE FECHAS (MIN / MAX desde evento-edición)
  // ======================================================
  async updateFechasFromEdiciones(
    temporadaId: number | string
  ): Promise<Temporada> {
    const temporada = await this.get(temporadaId);

    const ediciones = temporada.evento_edicions ?? [];

    const conFechas = ediciones.filter(
      (ed) => ed?.fecha_inicio && ed?.fecha_termino
    );

    // ❌ no hay datos → limpiar temporada
    if (conFechas.length === 0) {
      const { data } = await api.put(`/temporadas/${temporadaId}`, {
        data: {
          fecha_inicio_temp: null,
          fecha_termino_temp: null,
        },
      });

      return normalizeTemporada(flatten<Temporada>(data));
    }

    // 🔥 MIN fecha inicio
    const min = Math.min(
      ...conFechas.map((ed) =>
        new Date(ed.fecha_inicio as string).getTime()
      )
    );

    // 🔥 MAX fecha término
    const max = Math.max(
      ...conFechas.map((ed) =>
        new Date(ed.fecha_termino as string).getTime()
      )
    );

    const { data } = await api.put(`/temporadas/${temporadaId}`, {
      data: {
        fecha_inicio_temp: new Date(min).toISOString(),
        fecha_termino_temp: new Date(max).toISOString(),
      },
    });

    return normalizeTemporada(flatten<Temporada>(data));
  },
};