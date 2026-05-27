import { api, flatten } from "@/lib/api";
import type { Evento } from "@/types";

export const EventosService = {
  async list(): Promise<Evento[]> {
    const { data } = await api.get("/eventos?populate=*");
    return flatten<Evento[]>(data);
  },
  async get(id: number | string): Promise<Evento> {
    const { data } = await api.get(`/eventos/${id}?populate=*`);
    return flatten<Evento>(data);
  },
  async create(payload: Partial<Evento> & { equipos?: number[]; temporada?: number; tipo_evento?: number; estado_evento?: number; }): Promise<Evento> {
    const { data } = await api.post("/eventos", { data: payload });
    return flatten<Evento>(data);
  },
  async update(id: number, payload: Partial<Evento>): Promise<Evento> {
    const { data } = await api.put(`/eventos/${id}`, { data: payload });
    return flatten<Evento>(data);
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/eventos/${id}`);
  }
};
