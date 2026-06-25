import { api, flatten } from "@/lib/api";
import type { EventoEdicion } from "@/types";

export const EventoEdicionService = {

  async list(): Promise<EventoEdicion[]> {
    const { data } = await api.get(
      "/evento-edicions?populate=*"
    );

    return flatten<EventoEdicion[]>(data);
  },

  async get(documentId: string): Promise<EventoEdicion> {
    const { data } = await api.get(
      `/evento-edicions/${documentId}?populate=*`
    );

    return flatten<EventoEdicion>(data);
  },

  async getByEventoAndTemporada(
    eventoDocumentId: string,
    temporadaDocumentId: string
  ): Promise<EventoEdicion | null> {

    const { data } = await api.get(
      `/evento-edicions?filters[evento][documentId][$eq]=${eventoDocumentId}&filters[temporada][documentId][$eq]=${temporadaDocumentId}&populate=*`
    );

    const result = flatten<EventoEdicion[]>(data);
    return result.length ? result[0] : null;
  },

  // 🧠 UPSERT (ESTO TE EVITA DUPLICADOS)
  async upsert(
    eventoDocumentId: string,
    temporadaDocumentId: string,
    payload: {
      fecha_inicio?: string;
      fecha_termino?: string;
    }
  ): Promise<EventoEdicion> {

    const existente = await this.getByEventoAndTemporada(
      eventoDocumentId,
      temporadaDocumentId
    );

    // 🔥 SI EXISTE → UPDATE
    if (existente) {
      const { data } = await api.put(
        `/evento-edicions/${existente.documentId}`,
        { data: payload }
      );

      return flatten<EventoEdicion>(data);
    }

    // 🔥 SI NO EXISTE → CREATE
    const { data } = await api.post(
      "/evento-edicions",
      {
        data: {
          evento: eventoDocumentId,
          temporada: temporadaDocumentId,
          ...payload,
        },
      }
    );

    return flatten<EventoEdicion>(data);
  },

  async remove(documentId: string): Promise<void> {
    await api.delete(`/evento-edicions/${documentId}`);
  }
};