import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Publicacion } from '../interfaces/publicacion';

@Injectable({
  providedIn: 'root',
})
export class PublicacionesService {
  public apiUrl = `${environment.apiUrl}/publicaciones`;
  private publicacionesSignal = signal<Publicacion[]>([]);
  readonly publicaciones = this.publicacionesSignal.asReadonly();

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    if (token) {
      return new HttpHeaders({
        Authorization: `Bearer ${token}`,
      });
    }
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

    return this.http.get<Publicacion[]>(this.apiUrl, { params }).pipe(
      tap((publicaciones) => {
        if (offset === 0) {
          this.publicacionesSignal.set(publicaciones);
        } else {
          this.publicacionesSignal.set([...this.publicacionesSignal(), ...publicaciones]);
        }
      })
    );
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

    return this.http
      .post<Publicacion>(this.apiUrl, formData, {
        headers: this.getHeaders(),
      })
      .pipe(
        tap((nuevaPublicacion) => {
          this.publicacionesSignal.set([nuevaPublicacion, ...this.publicacionesSignal()]);
        })
      );
  }

  eliminar(id: string): Observable<any> {
    const usuarioStr = localStorage.getItem('usuario');
    if (!usuarioStr) {
      throw new Error('Usuario no autenticado');
    }
    const usuario = JSON.parse(usuarioStr);

    return this.http
      .delete(`${this.apiUrl}/${id}`, {
        headers: this.getHeaders(),
        params: { userId: usuario._id },
      })
      .pipe(
        tap(() => {
          this.publicacionesSignal.set(this.publicacionesSignal().filter((p) => p._id !== id));
        })
      );
  }

  darMeGusta(id: string): Observable<Publicacion> {
    const usuarioStr = localStorage.getItem('usuario');
    if (!usuarioStr) {
      throw new Error('Usuario no autenticado');
    }
    const usuario = JSON.parse(usuarioStr);

    return this.http
      .post<Publicacion>(
        `${this.apiUrl}/${id}/like`,
        {},
        {
          headers: this.getHeaders(),
          params: { userId: usuario._id },
        }
      )
      .pipe(
        tap((publicacionActualizada) => {
          this.actualizarPublicacion(publicacionActualizada);
        })
      );
  }

  quitarMeGusta(id: string): Observable<Publicacion> {
    const usuarioStr = localStorage.getItem('usuario');
    if (!usuarioStr) {
      throw new Error('Usuario no autenticado');
    }
    const usuario = JSON.parse(usuarioStr);

    return this.http
      .delete<Publicacion>(`${this.apiUrl}/${id}/like`, {
        headers: this.getHeaders(),
        params: { userId: usuario._id },
      })
      .pipe(
        tap((publicacionActualizada) => {
          this.actualizarPublicacion(publicacionActualizada);
        })
      );
  }

  private actualizarPublicacion(publicacionActualizada: Publicacion) {
    const publicaciones = this.publicacionesSignal();
    const index = publicaciones.findIndex((p) => p._id === publicacionActualizada._id);

    if (index !== -1) {
      const nuevasPublicaciones = [...publicaciones];
      nuevasPublicaciones[index] = publicacionActualizada;
      this.publicacionesSignal.set(nuevasPublicaciones);
    }
  }

  limpiarEstado() {
    this.publicacionesSignal.set([]);
  }
}
