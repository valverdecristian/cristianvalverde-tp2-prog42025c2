import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Publicacion } from '../../interfaces/publicacion';
import { environment } from '../../../environments/environment';
import { PublicacionesService } from '../../services/publicaciones';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-publicacion',
  imports: [CommonModule],
  templateUrl: './publicacion.html',
  styleUrl: './publicacion.css',
})
export class PublicacionComponent {
  publicacion = input.required<Publicacion>();

  esMiPublicacion = computed(() => {
    const usuario = this.authService.obtenerUsuario();
    if (!usuario) return false;
    return this.publicacion().autor._id.toString() === usuario._id.toString();
  });

  tieneLike = computed(() => {
    const usuario = this.authService.obtenerUsuario();
    if (!usuario) return false;
    return this.publicacion().meGusta.some((id) => id.toString() === usuario._id.toString());
  });

  constructor(private publicacionesService: PublicacionesService, private authService: AuthService) {}

  toggleLike(): void {
    const publicacion = this.publicacion();

    if (this.tieneLike()) {
      this.publicacionesService.quitarMeGusta(publicacion._id).subscribe({
        next: () => {
          console.log('Me gusta eliminado');
        },
        error: (error) => {
          console.error('Error al quitar me gusta:', error);
        },
      });
    } else {
      this.publicacionesService.darMeGusta(publicacion._id).subscribe({
        next: () => {
          console.log('Me gusta agregado');
        },
        error: (error) => {
          console.error('Error al dar me gusta:', error);
        },
      });
    }
  }

  eliminar(): void {
    if (confirm('¿Estás seguro de que deseas eliminar esta publicación?')) {
      this.publicacionesService.eliminar(this.publicacion()._id).subscribe({
        next: () => {
          console.log('Publicación eliminada');
        },
        error: (error) => {
          console.error('Error al eliminar publicación:', error);
          alert('Error al eliminar la publicación');
        },
      });
    }
  }

  getImagenUrl(imagenUrl?: string): string {
    if (!imagenUrl) return '';
    if (imagenUrl.startsWith('http')) return imagenUrl;
    return `${environment.apiUrl.replace('/publicaciones', '')}${imagenUrl}`;
  }
}
