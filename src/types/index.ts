// Tipos basados en el MER v1.0.0

export interface RolUsuario { id: number; nombre_rol: string; }

export interface Usuario {
  id: number;
  nombre_usuario: string;
  email: string;
  role?: RolUsuario;
}

export interface Temporada {
  id: number;
  documentId: string;

  nombre_temp: string;

  fecha_inicio_temp?: string | null;
  fecha_termino_temp?: string | null;

  porc_avance?: number;

  evento_edicions?: EventoEdicion[];

  fechaCalculadaInicio?: string | null;
  fechaCalculadaTermino?: string | null;
}

export interface TipoEvento { id: number; nombre_tipo_ev: string; }
export interface EstadoEvento { id: number; nombre_estado_ev: string; }

export type EstadoEventoNombre = "Preparación" | "En Progreso" | "Finalizado";

export interface Media {
  id: number;
  url: string;
}

export interface Evento {
  id: number;
  documentId: string;
  
  nombre_evento: string;

  img_logo_ev?: Media;
  img_banner_ev?: Media;


  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string;

  temporada?: Temporada;
  tipo_evento?: TipoEvento;
  estado_evento?: EstadoEvento;

  equipos?: Equipo[];
}

export interface EventoEdicion {
  id: number;
  documentId: string;

  fecha_inicio?: string | null;
  fecha_termino?: string | null;
  
  evento?: Evento;
  temporada?: Temporada;

  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string;
}

export interface Equipo {
  id: number;
  documentId: string;
  nombre_equipo: string;

  img_logo_eq?: Media | null;
}

export interface LoginPayload { identifier: string; password: string; }
export interface LoginResponse { jwt: string; user: Usuario; }
