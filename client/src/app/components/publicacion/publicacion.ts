import { Component, input, computed, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Publicacion } from '../../interfaces/publicacion';
import { environment } from '../../../environments/environment';
import { PublicacionesService } from '../../services/publicaciones';
import { AuthService } from '../../services/auth.service';
import { ModalService } from '../../services/modal.service';
import { ComentariosService } from '../../services/comentarios';
import { ComentariosComponent } from '../comentarios/comentarios';
import { TiempoRelativoPipe } from '../../pipes/tiempo-relativo.pipe';
import { TruncarTextoPipe } from '../../pipes/truncar-texto.pipe';
import { YellowHighlightDirective } from '../../directives/yellow-highlight.directive';

@Component({
  selector: 'app-publicacion',
  imports: [ CommonModule, ComentariosComponent, TiempoRelativoPipe, TruncarTextoPipe, YellowHighlightDirective],
  templateUrl: './publicacion.html',
  styleUrl: './publicacion.css',
})
export class PublicacionComponent implements OnInit {
  publicacion = input.required<Publicacion>();
  mostrarComentarios = signal(false);
  cantidadComentarios = signal(0);
  mostrarComentariosInicial = input<boolean>(false);

  esMiPublicacion = computed(() => {
    const usuario = this.authService.obtenerUsuario();
    const publicacion = this.publicacion();
    if (!usuario || !publicacion?.autor?._id) return false;
    return publicacion.autor._id.toString() === usuario._id.toString();
  });

  esAdministrador = computed(() => {
    const usuario = this.authService.obtenerUsuario();
    return usuario?.perfil === 'administrador';
  });

  puedeEliminar = computed(() => {
    return this.esMiPublicacion() || this.esAdministrador();
  });

  tieneLike = computed(() => {
    const usuario = this.authService.obtenerUsuario();
    if (!usuario) return false;
    return this.publicacion().meGusta.some((id) => id.toString() === usuario._id.toString());
  });

  constructor(private publicacionesService: PublicacionesService, private authService: AuthService, private modalService: ModalService,
    private comentariosService: ComentariosService, private router: Router) {}

  ngOnInit() {
    this.comentariosService.contarPorPublicacion(this.publicacion()._id).subscribe({
      next: (response) => {
        this.cantidadComentarios.set(response.total || 0);
      },
      error: (error) => {
        console.error('Error al contar comentarios:', error);
      },
    });

    if (this.mostrarComentariosInicial()) {
      this.mostrarComentarios.set(true);
    }
  }

  toggleLike() {
    const publicacion = this.publicacion();

    if (this.tieneLike()) {
      this.publicacionesService.quitarMeGusta(publicacion._id).subscribe({
        error: (error) => {
          console.error('Error al quitar me gusta:', error);
          console.error('Status:', error.status);
          console.error('Mensaje:', error.error?.message || error.message);
          this.modalService.alerta({
            titulo: 'Error',
            mensaje:
              error.error?.message || 'Error al quitar me gusta. Por favor, intenta de nuevo.',
          });
        },
      });
    } else {
      this.publicacionesService.darMeGusta(publicacion._id).subscribe({
        error: (error) => {
          console.error('Error al dar me gusta:', error);
          console.error('Status:', error.status);
          console.error('Mensaje:', error.error?.message || error.message);
          this.modalService.alerta({
            titulo: 'Error',
            mensaje: error.error?.message || 'Error al dar me gusta. Por favor, intenta de nuevo.',
          });
        },
      });
    }
  }

  async eliminar(): Promise<void> {
    const esAdmin = this.esAdministrador();
    const esMia = this.esMiPublicacion();

    let mensaje = '¿Estás seguro de que deseas eliminar esta publicación?';
    if (esAdmin && !esMia) {
      mensaje =
        '¿Estás seguro de que deseas eliminar esta publicación? Esta acción se realizará como administrador.';
    }

    const confirmado = await this.modalService.confirmar({
      titulo: 'Confirmar eliminación',
      mensaje: mensaje,
      textoConfirmar: 'Eliminar',
      textoCancelar: 'Cancelar',
    });

    if (confirmado) {
      this.publicacionesService.eliminar(this.publicacion()._id).subscribe({
        next: () => {
          // Publicación eliminada exitosamente
        },
        error: () => {
          this.modalService.alerta({
            titulo: 'Error',
            mensaje: 'Error al eliminar la publicación. Por favor, intenta de nuevo',
          });
        },
      });
    }
  }

  getImagenUrl(imagenUrl?: string): string {
    if (!imagenUrl) return '';
    if (imagenUrl.startsWith('http')) return imagenUrl;
    return `${environment.apiUrl.replace('/publicaciones', '')}${imagenUrl}`;
  }

  toggleComentarios() {
    this.mostrarComentarios.set(!this.mostrarComentarios());
  }

  actualizarCantidadComentarios(cantidad: number) {
    this.cantidadComentarios.set(cantidad);
  }

  verDetalle() {
    this.router.navigate(['/publicaciones', this.publicacion()._id]);
  }

  verPerfil(username: string, event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    this.router.navigate(['/perfil', username]);
  }
}
