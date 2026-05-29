import { api, flatten } from "@/lib/api";
import type { Equipo } from "@/types";

export const EquiposService = {
  async list(): Promise<Equipo[]> {
    const { data } = await api.get("/equipos?populate=*");
    return flatten<Equipo[]>(data);
  },
  async get(id: number | string): Promise<Equipo> {
    const { data } = await api.get(`/equipos/${id}?populate=*`);
    return flatten<Equipo>(data);
  },
  async uploadImage(file: File) {

  const formData = new FormData();

  formData.append("files", file);

  const { data } = await api.post(
    "/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return data[0];
},
  async create(payload: Partial<Equipo>): Promise<Equipo> {
    const { data } = await api.post("/equipos", { data: payload });
    return flatten<Equipo>(data);
  },
  async update(id: number, payload: Partial<Equipo>): Promise<Equipo> {
    const { data } = await api.put(`/equipos/${id}`, { data: payload });
    return flatten<Equipo>(data);
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/equipos/${id}`);
  }
};
