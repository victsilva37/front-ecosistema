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

  async create(payload: any): Promise<Evento> {

    const { data } = await api.post(
      "/eventos",
      {
        data: payload,
      }
    );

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