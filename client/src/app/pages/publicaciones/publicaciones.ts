import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicacionesService } from '../../services/publicaciones';
import { Publicacion } from '../../interfaces/publicacion';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-publicaciones',
  imports: [CommonModule],
  templateUrl: './publicaciones.html',
  styleUrl: './publicaciones.css',
})
export class Publicaciones implements OnInit {
  publicaciones = signal<Publicacion[]>([]);
  cargando = signal(false);
  ordenamiento = signal<'fecha' | 'meGusta'>('fecha');
  paginaActual = signal(0);
  limitePorPagina = 10;
  tieneMasPublicaciones = signal(true);
  mensajeError = signal('');

  constructor(private publicacionesService: PublicacionesService, private router: Router) {}

  ngOnInit(): void {
    this.cargarPublicaciones();
  }

  cargarPublicaciones(): void {
    this.cargando.set(true);
    this.mensajeError.set('');

    const offset = this.paginaActual() * this.limitePorPagina;

    this.publicacionesService.listar(this.limitePorPagina, offset, this.ordenamiento()).subscribe({
      next: (publicaciones) => {
        if (this.paginaActual() === 0) {
          this.publicaciones.set(publicaciones);
        } else {
          this.publicaciones.set([...this.publicaciones(), ...publicaciones]);
        }

        this.tieneMasPublicaciones.set(publicaciones.length === this.limitePorPagina);
        this.cargando.set(false);
      },
      error: (error) => {
        this.mensajeError.set('Error al cargar las publicaciones');
        this.cargando.set(false);
        console.error('Error:', error);
      },
    });
  }

  cambiarOrdenamiento(nuevoOrden: 'fecha' | 'meGusta'): void {
    if (this.ordenamiento() === nuevoOrden) return;

    this.ordenamiento.set(nuevoOrden);
    this.paginaActual.set(0);
    this.cargarPublicaciones();
  }

  cargarMas(): void {
    this.paginaActual.set(this.paginaActual() + 1);
    this.cargarPublicaciones();
  }

  toggleLike(publicacion: Publicacion): void {
    const usuarioStr = localStorage.getItem('usuario');
    if (!usuarioStr) {
      this.router.navigate(['/login']);
      return;
    }

    const usuario = JSON.parse(usuarioStr);
    const userId = usuario._id;
    if (!userId) {
      this.router.navigate(['/login']);
      return;
    }

    const tieneLike = publicacion.meGusta.some((id) => id.toString() === userId.toString());

    if (tieneLike) {
      this.publicacionesService.quitarMeGusta(publicacion._id).subscribe({
        next: (publicacionActualizada) => {
          this.actualizarPublicacion(publicacionActualizada);
        },
        error: (error) => {
          console.error('Error al quitar me gusta:', error);
        },
      });
    } else {
      this.publicacionesService.darMeGusta(publicacion._id).subscribe({
        next: (publicacionActualizada) => {
          this.actualizarPublicacion(publicacionActualizada);
        },
        error: (error) => {
          console.error('Error al dar me gusta:', error);
        },
      });
    }
  }

  eliminarPublicacion(id: string): void {
    if (!confirm('¿Estás seguro de que deseas eliminar esta publicación?')) {
      return;
    }

    this.publicacionesService.eliminar(id).subscribe({
      next: () => {
        this.publicaciones.set(this.publicaciones().filter((p) => p._id !== id));
      },
      error: (error) => {
        console.error('Error al eliminar publicación:', error);
        alert('Error al eliminar la publicación');
      },
    });
  }

  esMiPublicacion(publicacion: Publicacion): boolean {
    const usuarioStr = localStorage.getItem('usuario');
    if (!usuarioStr) return false;

    try {
      const usuario = JSON.parse(usuarioStr);
      return publicacion.autor._id.toString() === usuario._id.toString();
    } catch {
      return false;
    }
  }

  tieneLike(publicacion: Publicacion): boolean {
    const usuarioStr = localStorage.getItem('usuario');
    if (!usuarioStr) return false;

    try {
      const usuario = JSON.parse(usuarioStr);
      return publicacion.meGusta.some((id) => id.toString() === usuario._id.toString());
    } catch {
      return false;
    }
  }

  private actualizarPublicacion(publicacionActualizada: Publicacion): void {
    const publicaciones = this.publicaciones();
    const index = publicaciones.findIndex((p) => p._id === publicacionActualizada._id);
    if (index !== -1) {
      publicaciones[index] = publicacionActualizada;
      this.publicaciones.set([...publicaciones]);
    }
  }

  getImagenUrl(imagenUrl?: string): string {
    if (!imagenUrl) return '';
    if (imagenUrl.startsWith('http')) return imagenUrl;
    return `${environment.apiUrl.replace('/publicaciones', '')}${imagenUrl}`;
  }
}
