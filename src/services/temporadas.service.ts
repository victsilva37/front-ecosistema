import { api, flatten } from "@/lib/api";
import type { Temporada } from "@/types";

export const TemporadasService = {
  async list(): Promise<Temporada[]> {
    const { data } = await api.get("/temporadas?populate=*");
    return flatten<Temporada[]>(data);
  },
  async get(id: number | string): Promise<Temporada> {
    const { data } = await api.get(`/temporadas/${id}?populate=*`);
    return flatten<Temporada>(data);
  },
  async create(payload: Partial<Temporada>): Promise<Temporada> {
    const { data } = await api.post("/temporadas", { data: payload });
    return flatten<Temporada>(data);
  },
  async update(id: number, payload: Partial<Temporada>): Promise<Temporada> {
    const { data } = await api.put(`/temporadas/${id}`, { data: payload });
    return flatten<Temporada>(data);
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/temporadas/${id}`);
  }
};
