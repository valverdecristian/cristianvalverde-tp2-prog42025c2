import { Component, input, signal, OnInit, computed, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComentariosService } from '../../services/comentarios';
import { AuthService } from '../../services/auth.service';
import { ModalService } from '../../services/modal.service';
import { Comentario } from '../../interfaces/comentario';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-comentarios',
  imports: [CommonModule, FormsModule],
  templateUrl: './comentarios.html',
  styleUrl: './comentarios.css',
})
export class ComentariosComponent implements OnInit {
  publicacionId = input.required<string>();
  comentariosActualizados = output<number>();

  comentarios = signal<Comentario[]>([]);
  nuevoComentario = signal('');
  cargando = signal(false);
  enviando = signal(false);

  usuario = computed(() => this.authService.usuario());

  constructor(
    private comentariosService: ComentariosService,
    private authService: AuthService,
    private modalService: ModalService
  ) {}

  ngOnInit() {
    this.cargarComentarios();
  }

  onEnterPress(event: KeyboardEvent) {
    if (event.ctrlKey) {
      event.preventDefault();
      this.agregarComentario();
    }
  }

  cargarComentarios() {
    this.cargando.set(true);
    this.comentariosService.listarPorPublicacion(this.publicacionId()).subscribe({
      next: (response) => {
        const comentarios = Array.isArray(response.data) ? response.data : [];
        this.comentarios.set(comentarios);
        this.comentariosActualizados.emit(comentarios.length);
        this.cargando.set(false);
      },
      error: (error) => {
        console.error('Error al cargar comentarios:', error);
        this.cargando.set(false);
      },
    });
  }

  agregarComentario() {
    const texto = this.nuevoComentario().trim();

    if (!texto) {
      this.modalService.alerta({
        titulo: 'Comentario vacío',
        mensaje: 'Por favor escribe algo antes de comentar',
      });
      return;
    }

    if (texto.length > 300) {
      this.modalService.alerta({
        titulo: 'Comentario muy largo',
        mensaje: 'El comentario no puede superar los 300 caracteres',
      });
      return;
    }

    this.enviando.set(true);
    this.comentariosService.crear(this.publicacionId(), texto).subscribe({
      next: (response) => {
        if (response.data && !Array.isArray(response.data)) {
          const nuevosComentarios = [response.data, ...this.comentarios()];
          this.comentarios.set(nuevosComentarios);
          this.comentariosActualizados.emit(nuevosComentarios.length);
          this.nuevoComentario.set('');
        }
        this.enviando.set(false);
      },
      error: (error) => {
        console.error('Error al crear comentario:', error);
        this.modalService.alerta({
          titulo: 'Error',
          mensaje: error.error?.message || 'Error al crear el comentario',
        });
        this.enviando.set(false);
      },
    });
  }

  async eliminarComentario(comentarioId: string) {
    const confirmado = await this.modalService.confirmar({
      titulo: 'Eliminar comentario',
      mensaje: '¿Estás seguro de que deseas eliminar este comentario?',
      textoConfirmar: 'Eliminar',
      textoCancelar: 'Cancelar',
    });

    if (confirmado) {
      this.comentariosService.eliminar(comentarioId).subscribe({
        next: () => {
          const nuevosComentarios = this.comentarios().filter((c) => c._id !== comentarioId);
          this.comentarios.set(nuevosComentarios);
          this.comentariosActualizados.emit(nuevosComentarios.length);
        },
        error: (error) => {
          console.error('Error al eliminar comentario:', error);
          this.modalService.alerta({
            titulo: 'Error',
            mensaje: error.error?.message || 'Error al eliminar el comentario',
          });
        },
      });
    }
  }

  esAutorDelComentario(comentario: Comentario): boolean {
    const usuario = this.usuario();
    return !!usuario && comentario.autor._id === usuario._id;
  }

  getImagenUrl(imagenUrl?: string): string {
    if (!imagenUrl) return '';
    if (imagenUrl.startsWith('http')) return imagenUrl;
    return `${environment.apiUrl}${imagenUrl}`;
  }

  formatearFecha(fecha: string): string {
    const date = new Date(fecha);
    const ahora = new Date();
    const diferencia = ahora.getTime() - date.getTime();
    const segundos = Math.floor(diferencia / 1000);
    const minutos = Math.floor(segundos / 60);
    const horas = Math.floor(minutos / 60);
    const dias = Math.floor(horas / 24);

    if (dias > 0) return `hace ${dias} día${dias > 1 ? 's' : ''}`;
    if (horas > 0) return `hace ${horas} hora${horas > 1 ? 's' : ''}`;
    if (minutos > 0) return `hace ${minutos} minuto${minutos > 1 ? 's' : ''}`;
    return 'hace un momento';
  }
}
