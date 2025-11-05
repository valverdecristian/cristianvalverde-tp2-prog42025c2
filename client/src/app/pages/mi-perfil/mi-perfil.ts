import { Component, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PublicacionesService } from '../../services/publicaciones';
import { AuthService } from '../../services/auth.service';
import { Usuario } from '../../interfaces/usuario';
import { Publicacion } from '../../interfaces/publicacion';
import { environment } from '../../../environments/environment';
import { PublicacionComponent } from '../../components/publicacion/publicacion';

@Component({
  selector: 'app-mi-perfil',
  imports: [CommonModule, PublicacionComponent],
  templateUrl: './mi-perfil.html',
  styleUrl: './mi-perfil.css',
})
export class MiPerfil implements OnInit {
  usuario = signal<Usuario | null>(null);
  publicaciones = signal<Publicacion[]>([]);
  cargando = signal(true);
  mensajeError = signal('');

  constructor(private publicacionesService: PublicacionesService, private authService: AuthService, private router: Router) {
    effect(() => {
      const usuario = this.usuario();
      const todasLasPublicaciones = this.publicacionesService.publicaciones();

      if (usuario && todasLasPublicaciones.length > 0) {
        const misPublicaciones = todasLasPublicaciones
          .filter((p) => p.autor._id.toString() === usuario._id.toString())
          .slice(0, 3);

        this.publicaciones.set(misPublicaciones);
      }
    });
  }

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos() {
    const usuario = this.authService.obtenerUsuario();

    if (!usuario) {
      this.router.navigate(['/login']);
      return;
    }

    this.usuario.set(usuario);
    this.cargando.set(false);

    this.publicacionesService.listar(3, 0, 'fecha', usuario._id).subscribe({
      next: (publicaciones) => {
        this.publicaciones.set(publicaciones);
      },
      error: (error) => {
        console.error('Error al cargar publicaciones:', error);
        this.mensajeError.set('Error al cargar las publicaciones');
      },
    });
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
