import { api, flatten } from "@/lib/api";
import type { Equipo } from "@/types";

export const EquiposService = {

  async list(): Promise<Equipo[]> {

    const { data } = await api.get("/equipos?populate=*");

    return flatten<Equipo[]>(data);
  },

  async create(payload: any): Promise<Equipo> {

    const { data } = await api.post(
      "/equipos",
      {
        data: payload
      }
    );

    return flatten<Equipo>(data);
  },

  async update(documentId: string, payload: any): Promise<Equipo> {

    const { data } = await api.put(
      `/equipos/${documentId}`,
      {
        data: payload
      }
    );

    return flatten<Equipo>(data);
  },

  async remove(documentId: string): Promise<void> {

    await api.delete(`/equipos/${documentId}`);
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
  }
};