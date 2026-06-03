import axios from "axios";

const baseURL = process.env.NEXT_PUBLIC_API_URL + "/api" || "http://localhost:1337/api";

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("jwt");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (typeof window !== "undefined" && error?.response?.status === 401) {
      localStorage.removeItem("jwt");
      if (!location.pathname.startsWith("/login")) location.href = "/login";
    }
    return Promise.reject(error);
  }
);

/** Strapi v4 devuelve { data: { id, attributes } } — helper para aplanar */
export function flatten<T = any>(entity: any): T {
  if (!entity) return entity;
  if (Array.isArray(entity)) return entity.map(flatten) as any;
  if (entity.data) return flatten(entity.data);
  const { id, attributes } = entity;
  if (id !== undefined && attributes) {
    const out: any = { id };
    for (const k of Object.keys(attributes)) {
      const v = (attributes as any)[k];
      out[k] = v && typeof v === "object" && ("data" in v || Array.isArray(v.data))
        ? flatten(v) : v;
    }
    return out;
  }
  return entity;
}
