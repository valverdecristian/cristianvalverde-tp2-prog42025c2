export interface Comentario {
  _id: string;
  texto: string;
  autor: {
    _id: string;
    username: string;
    imagen?: string;
  };
  publicacion: string;
  modificado: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ComentarioResponse {
  statusCode: number;
  message?: string;
  data?: Comentario | Comentario[];
  total?: number;
  limit?: number;
  offset?: number;
}
