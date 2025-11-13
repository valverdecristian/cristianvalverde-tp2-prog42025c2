import { Component, input, signal, OnInit, computed, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ComentariosService } from '../../services/comentarios';
import { AuthService } from '../../services/auth.service';
import { ModalService } from '../../services/modal.service';
import { Comentario } from '../../interfaces/comentario';
import { environment } from '../../../environments/environment';
import { TiempoRelativoPipe } from '../../pipes/tiempo-relativo.pipe';
import { ResaltarMencionesPipe } from '../../pipes/resaltar-menciones.pipe';

@Component({
  selector: 'app-comentarios',
  imports: [CommonModule, FormsModule, TiempoRelativoPipe, ResaltarMencionesPipe],
  templateUrl: './comentarios.html',
  styleUrl: './comentarios.css',
})
export class ComentariosComponent implements OnInit {
  publicacionId = input.required<string>();
  comentariosActualizados = output<number>();

  comentarios = signal<Comentario[]>([]);
  totalComentarios = signal(0);
  offsetActual = signal(0);
  hayMasComentarios = signal(false);
  nuevoComentario = signal('');
  comentarioEditando = signal<string | null>(null);
  textoEditando = signal('');
  cargando = signal(false);
  cargandoMas = signal(false);
  enviando = signal(false);

  usuario = computed(() => this.authService.usuario());

  MAX_CARACTERES = 300;

  constructor(private comentariosService: ComentariosService, private authService: AuthService, private modalService: ModalService, private router: Router) {}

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
    this.comentariosService.listarPorPublicacion(this.publicacionId(), 3, 0).subscribe({
      next: (response) => {
        const comentarios = Array.isArray(response.data) ? response.data : [];
        this.comentarios.set(comentarios);
        this.totalComentarios.set(response.total || 0);
        this.offsetActual.set(comentarios.length);
        this.hayMasComentarios.set((response.total || 0) > comentarios.length);
        this.comentariosActualizados.emit(response.total || 0);
        this.cargando.set(false);
      },
      error: (error) => {
        console.error('Error al cargar comentarios:', error);
        this.cargando.set(false);
      },
    });
  }

  cargarMasComentarios() {
    this.cargandoMas.set(true);
    this.comentariosService
      .listarPorPublicacion(this.publicacionId(), 3, this.offsetActual())
      .subscribe({
        next: (response) => {
          const nuevosComentarios = Array.isArray(response.data) ? response.data : [];
          this.comentarios.set([...this.comentarios(), ...nuevosComentarios]);
          this.offsetActual.set(this.offsetActual() + nuevosComentarios.length);
          this.hayMasComentarios.set((response.total || 0) > this.comentarios().length);
          this.cargandoMas.set(false);
        },
        error: (error) => {
          console.error('Error al cargar más comentarios:', error);
          this.cargandoMas.set(false);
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

    if (texto.length > this.MAX_CARACTERES) {
      this.modalService.alerta({
        titulo: 'Comentario muy largo',
        mensaje: `El comentario no puede superar los ${this.MAX_CARACTERES} caracteres`,
      });
      return;
    }

    this.enviando.set(true);
    this.comentariosService.crear(this.publicacionId(), texto).subscribe({
      next: (response) => {
        if (response.data && !Array.isArray(response.data)) {
          const nuevosComentarios = [response.data, ...this.comentarios()];
          this.comentarios.set(nuevosComentarios);
          const nuevoTotal = this.totalComentarios() + 1;
          this.totalComentarios.set(nuevoTotal);
          this.offsetActual.set(this.offsetActual() + 1);
          this.comentariosActualizados.emit(nuevoTotal);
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
          const nuevoTotal = this.totalComentarios() - 1;
          this.totalComentarios.set(nuevoTotal);
          this.offsetActual.set(this.offsetActual() - 1);
          this.comentariosActualizados.emit(nuevoTotal);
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

  iniciarEdicion(comentario: Comentario) {
    this.comentarioEditando.set(comentario._id);
    this.textoEditando.set(comentario.texto);
  }

  cancelarEdicion() {
    this.comentarioEditando.set(null);
    this.textoEditando.set('');
  }

  guardarEdicion(comentarioId: string) {
    const texto = this.textoEditando().trim();

    if (!texto) {
      this.modalService.alerta({
        titulo: 'Comentario vacío',
        mensaje: 'El comentario no puede estar vacío',
      });
      return;
    }

    if (texto.length > this.MAX_CARACTERES) {
      this.modalService.alerta({
        titulo: 'Comentario muy largo',
        mensaje: `El comentario no puede superar los ${this.MAX_CARACTERES} caracteres`,
      });
      return;
    }

    this.enviando.set(true);
    this.comentariosService.actualizar(comentarioId, texto).subscribe({
      next: (response) => {
        if (response.data && !Array.isArray(response.data)) {
          const comentariosActualizados = this.comentarios().map((c) =>
            c._id === comentarioId ? (response.data as Comentario) : c
          );
          this.comentarios.set(comentariosActualizados);
          this.cancelarEdicion();
        }
        this.enviando.set(false);
      },
      error: (error) => {
        console.error('Error al actualizar comentario:', error);
        this.modalService.alerta({
          titulo: 'Error',
          mensaje: error.error?.message || 'Error al actualizar el comentario',
        });
        this.enviando.set(false);
      },
    });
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

  verPerfil(username: string, event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    this.router.navigate(['/perfil', username]);
  }
}
