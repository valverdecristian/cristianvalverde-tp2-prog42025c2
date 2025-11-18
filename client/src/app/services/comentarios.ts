import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ComentarioResponse } from '../interfaces/comentario';

@Injectable({
  providedIn: 'root',
})
export class ComentariosService {
  private apiUrl = `${environment.apiUrl}/comentarios`;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ Authorization: token ? `Bearer ${token}` : '' });
  }

  listarPorPublicacion(publicacionId: string, limit: number = 3, offset: number = 0): Observable<ComentarioResponse> {
    const params = new HttpParams().set('limit', limit.toString()).set('offset', offset.toString());

    return this.http.get<ComentarioResponse>(`${this.apiUrl}/publicaciones/${publicacionId}`, {
      params,
    });
  }

  contarPorPublicacion(publicacionId: string): Observable<ComentarioResponse> {
    const params = new HttpParams().set('limit', '1').set('offset', '0');
    return this.http.get<ComentarioResponse>(`${this.apiUrl}/publicaciones/${publicacionId}`, {
      params,
    });
  }

  crear(publicacionId: string, texto: string): Observable<ComentarioResponse> {
    return this.http.post<ComentarioResponse>(
      `${this.apiUrl}/publicaciones/${publicacionId}`,
      { texto },
      { headers: this.getHeaders() }
    );
  }

  actualizar(comentarioId: string, texto: string): Observable<ComentarioResponse> {
    return this.http.put<ComentarioResponse>(
      `${this.apiUrl}/${comentarioId}`,
      { texto },
      { headers: this.getHeaders() }
    );
  }

  eliminar(comentarioId: string): Observable<ComentarioResponse> {
    return this.http.delete<ComentarioResponse>(`${this.apiUrl}/${comentarioId}`, {
      headers: this.getHeaders(),
    });
  }

  obtenerTodos(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl, {
      headers: this.getHeaders(),
    });
  }
}
