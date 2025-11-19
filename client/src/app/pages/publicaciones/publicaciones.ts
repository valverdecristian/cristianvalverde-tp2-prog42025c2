import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PublicacionesService } from '../../services/publicaciones';
import { PublicacionComponent } from '../../components/publicacion/publicacion';
import { ModalService } from '../../services/modal.service';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';
import { FormErrorDirective } from '../../directives/form-error.directive';

@Component({
  selector: 'app-publicaciones',
  imports: [CommonModule, PublicacionComponent, ReactiveFormsModule, FormErrorDirective],
  templateUrl: './publicaciones.html',
  styleUrl: './publicaciones.css',
})
export class Publicaciones implements OnInit {
  publicaciones = computed(() => this.publicacionesService.publicaciones());
  cargando = signal(false);
  ordenamiento = signal<'fecha' | 'meGusta'>('fecha');
  paginaActual = signal(0);
  limitePorPagina = 5;
  tieneMasPublicaciones = signal(true);
  mensajeError = signal('');

  mostrarFormulario = signal(false);
  publicacionForm!: FormGroup;
  imagenSeleccionada: File | null = null;
  vistaPrevia: string | null = null;
  enviandoPublicacion = signal(false);

  usuario = computed(() => this.authService.usuario());
  nombreUsuario = computed(() => {
    const user = this.usuario();
    return user?.username || user?.nombre || 'Usuario';
  });

  readonly MIN_TITULO = 3;
  readonly MAX_TITULO = 100;
  readonly MIN_DESCRIPCION = 10;
  readonly MAX_DESCRIPCION = 500;

  constructor(private publicacionesService: PublicacionesService, private fb: FormBuilder, private modalService: ModalService, private authService: AuthService) {}

  ngOnInit() {
    this.cargarPublicaciones();
    this.inicializarFormulario();
  }

  inicializarFormulario() {
    this.publicacionForm = this.fb.group({
      titulo: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      descripcion: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
    });
  }

  cargarPublicaciones() {
    this.cargando.set(true);
    this.mensajeError.set('');

    const offset = this.paginaActual() * this.limitePorPagina;

    this.publicacionesService.listar(this.limitePorPagina, offset, this.ordenamiento()).subscribe({
      next: (publicaciones) => {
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

  cambiarOrdenamiento(nuevoOrden: 'fecha' | 'meGusta') {
    if (this.ordenamiento() === nuevoOrden) return;

    this.ordenamiento.set(nuevoOrden);
    this.paginaActual.set(0);
    this.cargarPublicaciones();
  }

  cargarMas() {
    this.paginaActual.set(this.paginaActual() + 1);
    this.cargarPublicaciones();
  }

  toggleFormulario() {
    this.mostrarFormulario.set(!this.mostrarFormulario());
    if (!this.mostrarFormulario()) {
      this.limpiarFormulario();
    }
  }

  onImagenSeleccionada(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const archivo = input.files[0];

      if (!archivo.type.match(/image\/(jpg|jpeg|png)/)) {
        this.modalService.alerta({
          titulo: 'Error',
          mensaje: 'Solo se permiten imágenes JPG, JPEG o PNG',
        });
        return;
      }

      if (archivo.size > 2 * 1024 * 1024) {
        this.modalService.alerta({
          titulo: 'Error',
          mensaje: 'La imagen no debe superar los 2MB',
        });
        return;
      }

      this.imagenSeleccionada = archivo;

      const reader = new FileReader();
      reader.onload = (e) => {
        this.vistaPrevia = e.target?.result as string;
      };
      reader.readAsDataURL(archivo);
    }
  }

  eliminarImagen() {
    this.imagenSeleccionada = null;
    this.vistaPrevia = null;
  }

  async crearPublicacion() {
    if (this.publicacionForm.invalid) {
      this.modalService.alerta({
        titulo: 'Formulario incompleto',
        mensaje: 'Por favor completa todos los campos requeridos',
      });
      return;
    }

    this.enviandoPublicacion.set(true);

    const formData = new FormData();
    formData.append('titulo', this.publicacionForm.value.titulo);
    formData.append('descripcion', this.publicacionForm.value.descripcion);

    if (this.imagenSeleccionada) {
      formData.append('imagen', this.imagenSeleccionada);
    }

    this.publicacionesService.crear(formData).subscribe({
      next: () => {
        this.modalService.alerta({
          titulo: 'Éxito',
          mensaje: 'Publicación creada exitosamente',
        });
        this.limpiarFormulario();
        this.mostrarFormulario.set(false);
        this.enviandoPublicacion.set(false);

        this.paginaActual.set(0);
        this.cargarPublicaciones();
      },
      error: (error) => {
        console.error('Error al crear publicación:', error);
        this.modalService.alerta({
          titulo: 'Error',
          mensaje:
            error.error?.message || 'Error al crear la publicación. Por favor, intenta de nuevo.',
        });
        this.enviandoPublicacion.set(false);
      },
    });
  }

  limpiarFormulario() {
    this.publicacionForm.reset();
    this.imagenSeleccionada = null;
    this.vistaPrevia = null;
  }

  getImagenUrl(path: string | undefined): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    return `${environment.apiUrl}${path}`;
  }

  obtenerLongitudTitulo(): number {
    return this.publicacionForm.get('titulo')?.value?.length || 0;
  }

  obtenerLongitudDescripcion(): number {
    return this.publicacionForm.get('descripcion')?.value?.length || 0;
  }
}
