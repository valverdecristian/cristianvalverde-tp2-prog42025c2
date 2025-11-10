import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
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
    return new HttpHeaders({
      Authorization: token ? `Bearer ${token}` : '',
    });
  }

  listarPorPublicacion(publicacionId: string): Observable<ComentarioResponse> {
    return this.http.get<ComentarioResponse>(`${this.apiUrl}/publicaciones/${publicacionId}`);
  }

  crear(publicacionId: string, texto: string): Observable<ComentarioResponse> {
    return this.http.post<ComentarioResponse>(
      `${this.apiUrl}/publicaciones/${publicacionId}`,
      { texto },
      { headers: this.getHeaders() }
    );
  }

  eliminar(comentarioId: string): Observable<ComentarioResponse> {
    return this.http.delete<ComentarioResponse>(`${this.apiUrl}/${comentarioId}`, {
      headers: this.getHeaders(),
    });
  }
}
