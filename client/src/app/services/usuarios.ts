import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Usuario } from '../interfaces/usuario';

@Injectable({
  providedIn: 'root',
})
export class UsuariosService {
  private apiUrl = `${environment.apiUrl}/usuarios`;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      Authorization: token ? `Bearer ${token}` : '',
    });
  }

  obtenerPerfil(): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/perfil`, {
      headers: this.getHeaders(),
    });
  }

  obtenerPorId(id: string): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  obtenerPorUsername(username: string): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/username/${username}`, {
      headers: this.getHeaders(),
    });
  }

  listarTodos(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl, {
      headers: this.getHeaders(),
    });
  }

  // TODO: necesario para el administrador
  crear(usuario: any): Observable<any> {
    return this.http.post(this.apiUrl, usuario, {
      headers: this.getHeaders(),
    });
  }

  deshabilitarUsuario(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}/baja`, {
      headers: this.getHeaders(),
    });
  }

  habilitarUsuario(id: string, perfil: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/${id}/alta`,
      { perfil },
      {
        headers: this.getHeaders(),
      }
    );
  }
}
