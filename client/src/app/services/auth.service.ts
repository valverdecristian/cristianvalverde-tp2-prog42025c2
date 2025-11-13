import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Usuario } from '../interfaces/usuario';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private usuarioSignal = signal<Usuario | null>(null);
  public usuario = this.usuarioSignal.asReadonly();

  public estaLogueadoSignal = computed(() => this.usuarioSignal() !== null);

  constructor(private router: Router) {
    this.cargarUsuarioDesdeStorage();
  }

  private cargarUsuarioDesdeStorage(): void {
    const usuarioStr = localStorage.getItem('usuario');
    if (usuarioStr) {
      try {
        const usuario = JSON.parse(usuarioStr);
        this.usuarioSignal.set(usuario);
      } catch (error) {
        console.error('Error al cargar usuario desde localStorage:', error);
        localStorage.removeItem('usuario');
      }
    }
  }

  setUsuario(usuario: Usuario): void {
    localStorage.setItem('usuario', JSON.stringify(usuario));
    this.usuarioSignal.set(usuario);
  }

  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  obtenerToken(): string | null {
    return localStorage.getItem('token');
  }

  estaLogueado(): boolean {
    return this.usuarioSignal() !== null;
  }

  obtenerUsuario(): Usuario | null {
    return this.usuarioSignal();
  }

  cerrarSesion(): void {
    this.logoutAuth();
    this.usuarioSignal.set(null);
    this.router.navigate(['/login']);
  }

  logoutAuth(): void {
    localStorage.removeItem('usuario');
    localStorage.removeItem('token');
  }
}
