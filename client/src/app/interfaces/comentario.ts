export interface Comentario {
  _id: string;
  texto: string;
  autor: {
    _id: string;
    username: string;
    nombre?: string;
    apellido?: string;
    imagen?: string;
  };
  publicacion: string;
  createdAt: string;
  updatedAt: string;
}

export interface ComentarioResponse {
  statusCode: number;
  message?: string;
  data?: Comentario | Comentario[];
}
