import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UsuariosService } from '../../services/usuarios';
import { ModalService } from '../../services/modal.service';
import { Usuario } from '../../interfaces/usuario';
import { FormErrorDirective } from '../../directives/form-error.directive';

@Component({
  selector: 'app-dashboard-usuarios',
  imports: [CommonModule, ReactiveFormsModule, FormErrorDirective],
  templateUrl: './dashboard-usuarios.html',
  styleUrl: './dashboard-usuarios.css',
})
export class DashboardUsuarios implements OnInit {
  usuarios = signal<Usuario[]>([]);
  cargando = signal(false);
  mostrarFormulario = signal(false);
  usuarioForm!: FormGroup;
  enviandoFormulario = signal(false);
  usuarioParaReactivar = signal<Usuario | null>(null);
  mostrarLoading = signal(false);
  mensajeLoading = signal('');

  usuariosActivos = computed(() => this.usuarios().filter((u) => u.activo));

  usuariosInactivos = computed(() => this.usuarios().filter((u) => !u.activo));

  constructor(
    private usuariosService: UsuariosService,
    private fb: FormBuilder,
    private modalService: ModalService
  ) {}

  ngOnInit() {
    this.inicializarFormulario();
    this.cargarUsuarios();
  }

  inicializarFormulario() {
    this.usuarioForm = this.fb.group(
      {
        nombre: ['', [Validators.required, Validators.minLength(2)]],
        apellido: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        username: ['', [Validators.required, Validators.minLength(3)]],
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(8),
            Validators.pattern(/^(?=.*[A-Z])(?=.*[0-9]).{8,}$/),
          ],
        ],
        repetirPassword: ['', Validators.required],
        fechaNacimiento: ['', [Validators.required]],
        descripcion: ['', Validators.required],
        imagen: [null],
        perfil: ['usuario', [Validators.required]],
      },
      { validators: this.passwordsCoinciden }
    );
  }

  passwordsCoinciden(form: FormGroup) {
    const pass = form.get('password')?.value;
    const repetir = form.get('repetirPassword')?.value;
    return pass === repetir ? null : { noCoinciden: true };
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) this.usuarioForm.patchValue({ imagen: file });
  }

  cargarUsuarios() {
    this.cargando.set(true);
    this.usuariosService.listarTodos().subscribe({
      next: (usuarios) => {
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
        this.modalService.alerta({
          titulo: 'Error',
          mensaje: 'No se pudieron cargar los usuarios',
        });
        this.cargando.set(false);
      },
    });
  }

  toggleFormulario() {
    this.mostrarFormulario.set(!this.mostrarFormulario());
    if (!this.mostrarFormulario()) {
      this.usuarioForm.reset({ perfil: 'usuario' });
    }
  }

  cerrarFormulario() {
    if (this.mostrarFormulario()) {
      this.mostrarFormulario.set(false);
      this.usuarioForm.reset({ perfil: 'usuario' });
    }
  }

  async crearUsuario() {
    if (this.usuarioForm.invalid) {
      this.modalService.alerta({
        titulo: 'Formulario inválido',
        mensaje: 'Por favor, completa todos los campos correctamente',
      });
      return;
    }

    this.enviandoFormulario.set(true);

    const formData = new FormData();
    Object.entries(this.usuarioForm.value).forEach(([key, value]) => {
      if (key !== 'repetirPassword' && value !== null && value !== undefined) {
        formData.append(key, value as string | Blob);
      }
    });

    this.usuariosService.crear(formData).subscribe({
      next: () => {
        this.mensajeLoading.set('Usuario creado correctamente. Actualizando lista...');
        this.mostrarLoading.set(true);

        setTimeout(() => {
          this.mostrarLoading.set(false);
          this.usuarioForm.reset({ perfil: 'usuario' });
          this.mostrarFormulario.set(false);
          this.cargarUsuarios();
          this.enviandoFormulario.set(false);
        }, 2000);
      },
      error: (error) => {
        console.error('Error al crear usuario:', error);
        this.modalService.alerta({
          titulo: 'Error',
          mensaje: error.error?.message || 'No se pudo crear el usuario',
        });
        this.enviandoFormulario.set(false);
      },
    });
  }

  async deshabilitarUsuario(usuario: Usuario) {
    const confirmado = await this.modalService.confirmar({
      titulo: 'Deshabilitar usuario',
      mensaje: `¿Estás seguro de que deseas deshabilitar a ${usuario.username}? No podrá iniciar sesión hasta que sea rehabilitado.`,
      textoConfirmar: 'Deshabilitar',
      textoCancelar: 'Cancelar',
    });

    if (confirmado) {
      this.usuariosService.deshabilitarUsuario(usuario._id).subscribe({
        next: () => {
          this.modalService.alerta({
            titulo: 'Usuario deshabilitado',
            mensaje: `${usuario.username} ha sido deshabilitado correctamente`,
          });
          this.cargarUsuarios();
        },
        error: (error) => {
          console.error('Error al deshabilitar usuario:', error);
          this.modalService.alerta({
            titulo: 'Error',
            mensaje: 'No se pudo deshabilitar el usuario',
          });
        },
      });
    }
  }

  async habilitarUsuario(usuario: Usuario) {
    this.usuarioParaReactivar.set(usuario);

    const perfilElegido = await this.modalService.confirmar({
      titulo: 'Rehabilitar usuario',
      mensaje: `¿Qué perfil deseas asignarle a ${usuario.username}?`,
      textoConfirmar: 'Usuario',
      textoCancelar: 'Administrador',
    });

    if (perfilElegido === null) {
      this.usuarioParaReactivar.set(null);
      return;
    }

    const perfil = perfilElegido ? 'usuario' : 'administrador';

    this.usuariosService.habilitarUsuario(usuario._id, perfil).subscribe({
      next: () => {
        this.modalService.alerta({
          titulo: 'Usuario rehabilitado',
          mensaje: `${usuario.username} ha sido rehabilitado como ${perfil}`,
        });
        this.cargarUsuarios();
        this.usuarioParaReactivar.set(null);
      },
      error: (error) => {
        console.error('Error al rehabilitar usuario:', error);
        this.modalService.alerta({
          titulo: 'Error',
          mensaje: 'No se pudo rehabilitar el usuario',
        });
        this.usuarioParaReactivar.set(null);
      },
    });
  }

  getImagenUrl(imagenUrl?: string): string {
    if (!imagenUrl) return '';
    if (imagenUrl.startsWith('http')) return imagenUrl;
    return imagenUrl;
  }

  getInitials(username: string): string {
    return username.charAt(0).toUpperCase();
  }
}
