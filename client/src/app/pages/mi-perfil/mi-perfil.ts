import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PublicacionesService } from '../../services/publicaciones';
import { Usuario } from '../../interfaces/usuario';
import { Publicacion } from '../../interfaces/publicacion';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-mi-perfil',
  imports: [CommonModule],
  templateUrl: './mi-perfil.html',
  styleUrl: './mi-perfil.css',
})
export class MiPerfil implements OnInit {
  usuario = signal<Usuario | null>(null);
  publicaciones = signal<Publicacion[]>([]);
  cargando = signal(true);
  mensajeError = signal('');

  constructor(private publicacionesService: PublicacionesService, private router: Router) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    const usuarioStr = localStorage.getItem('usuario');
    if (!usuarioStr) {
      this.router.navigate(['/login']);
      return;
    }

    try {
      const usuario = JSON.parse(usuarioStr);
      this.usuario.set(usuario);
      this.cargando.set(false);

      this.publicacionesService.listar(3, 0, 'fecha', usuario._id).subscribe({
        next: (publicaciones) => {
          this.publicaciones.set(publicaciones);
        },
        error: (error) => {
          console.error('Error al cargar publicaciones:', error);
        },
      });
    } catch (error) {
      console.error('Error al parsear usuario:', error);
      this.mensajeError.set('Error al cargar los datos del perfil');
      this.cargando.set(false);
      this.router.navigate(['/login']);
    }
  }

  calcularEdad(fechaNacimiento: string): number {
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();

    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }

    return edad;
  }

  getImagenUrl(imagenUrl?: string): string {
    if (!imagenUrl) return '';
    if (imagenUrl.startsWith('http')) return imagenUrl;
    return `${environment.apiUrl}${imagenUrl}`;
  }

  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-AR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
}
