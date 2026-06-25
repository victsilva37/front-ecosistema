import { api, flatten } from "@/lib/api";
import type { Evento } from "@/types";

export const EventosService = {

  async list(): Promise<Evento[]> {

    const { data } = await api.get("/eventos?populate=*");

    return flatten<Evento[]>(data);
  },

  async get(documentId: string): Promise<Evento> {

    const { data } = await api.get(
      `/eventos/${documentId}?populate=*`
    );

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

 async update(
  documentId: string,
  payload: any
): Promise<Evento> {

  const { data } = await api.put(
    `/eventos/${documentId}`,
    {
      data: payload,
    }
  );

  return flatten<Evento>(data);
},

  async remove(documentId: string): Promise<void> {

    await api.delete(`/eventos/${documentId}`);
  }
};