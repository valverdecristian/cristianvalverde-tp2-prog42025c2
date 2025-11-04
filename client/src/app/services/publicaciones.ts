import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Publicacion } from '../interfaces/publicacion';

@Injectable({
  providedIn: 'root',
})
export class PublicacionesService {
  public apiUrl = `${environment.apiUrl}/publicaciones`;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({});
  }

  listar(
    limit: number = 10,
    offset: number = 0,
    sortBy: 'fecha' | 'meGusta' = 'fecha',
    userId?: string
  ): Observable<Publicacion[]> {
    let params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString())
      .set('sortBy', sortBy);

    if (userId) {
      params = params.set('userId', userId);
    }

    return this.http.get<Publicacion[]>(this.apiUrl, { params });
  }

  obtenerPorId(id: string): Observable<Publicacion> {
    return this.http.get<Publicacion>(`${this.apiUrl}/${id}`);
  }

  crear(formData: FormData): Observable<Publicacion> {
    const usuarioStr = localStorage.getItem('usuario');
    if (usuarioStr) {
      const usuario = JSON.parse(usuarioStr);
      formData.append('autorId', usuario._id);
    }

    return this.http.post<Publicacion>(this.apiUrl, formData, {
      headers: this.getHeaders(),
    });
  }

  eliminar(id: string): Observable<any> {
    const usuarioStr = localStorage.getItem('usuario');
    if (!usuarioStr) {
      throw new Error('Usuario no autenticado');
    }
    const usuario = JSON.parse(usuarioStr);

    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
      params: { userId: usuario._id },
    });
  }

  darMeGusta(id: string): Observable<Publicacion> {
    const usuarioStr = localStorage.getItem('usuario');
    if (!usuarioStr) {
      throw new Error('Usuario no autenticado');
    }
    const usuario = JSON.parse(usuarioStr);

    return this.http.post<Publicacion>(
      `${this.apiUrl}/${id}/like`,
      {},
      {
        headers: this.getHeaders(),
        params: { userId: usuario._id },
      }
    );
  }

  quitarMeGusta(id: string): Observable<Publicacion> {
    const usuarioStr = localStorage.getItem('usuario');
    if (!usuarioStr) {
      throw new Error('Usuario no autenticado');
    }
    const usuario = JSON.parse(usuarioStr);

    return this.http.delete<Publicacion>(`${this.apiUrl}/${id}/like`, {
      headers: this.getHeaders(),
      params: { userId: usuario._id },
    });
  }
}
