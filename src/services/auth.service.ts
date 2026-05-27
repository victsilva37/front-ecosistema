import { api } from "@/lib/api";
import type { LoginPayload, LoginResponse, Usuario } from "@/types";

export const AuthService = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>("/auth/local", payload);
    return data;
  },
  async me(): Promise<Usuario> {
    const { data } = await api.get<Usuario>("/users/me?populate=role");
    return data;
  }
};
