export interface Publicacion {
  _id: string;
  titulo: string;
  descripcion: string;
  imagenUrl?: string;
  autor: {
    _id: string;
    username: string;
    nombre?: string;
    apellido?: string;
    imagen?: string;
  };
  meGusta: string[];
  meGustaCount: number;
  estado: 'activo' | 'eliminado';
  comentarios?: any[];
  createdAt: string;
  updatedAt: string;
}

export interface PublicacionResponse {
  statusCode: number;
  message?: string;
  data?: Publicacion;
}
