import { Component, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PublicacionesService } from '../../services/publicaciones';
import { UsuariosService } from '../../services/usuarios';
import { AuthService } from '../../services/auth.service';
import { Usuario } from '../../interfaces/usuario';
import { Publicacion } from '../../interfaces/publicacion';
import { environment } from '../../../environments/environment';
import { PublicacionComponent } from '../../components/publicacion/publicacion';

@Component({
  selector: 'app-perfil-usuario',
  imports: [CommonModule, PublicacionComponent],
  templateUrl: './perfil-usuario.html',
  styleUrl: './perfil-usuario.css',
})
export class PerfilUsuario implements OnInit {
  usuario = signal<Usuario | null>(null);
  publicaciones = signal<Publicacion[]>([]);
  cargando = signal(true);
  mensajeError = signal('');
  esPerfilPropio = signal(false);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private publicacionesService: PublicacionesService,
    private usuariosService: UsuariosService,
    private authService: AuthService
  ) {
    effect(() => {
      const usuario = this.usuario();
      const todasLasPublicaciones = this.publicacionesService.publicaciones();

      if (usuario && todasLasPublicaciones.length > 0) {
        const publicacionesUsuario = todasLasPublicaciones.filter(
          (p) => p.autor._id.toString() === usuario._id.toString()
        );

        this.publicaciones.set(publicacionesUsuario);
      }
    });
  }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      const username = params['username'];
      if (username) {
        this.cargarPerfil(username);
      }
    });
  }

  cargarPerfil(username: string) {
    this.cargando.set(true);
    this.mensajeError.set('');

    // Verificar si es el perfil del usuario logueado
    const usuarioActual = this.authService.obtenerUsuario();
    this.esPerfilPropio.set(usuarioActual?.username === username);

    this.usuariosService.obtenerPorUsername(username).subscribe({
      next: (usuario) => {
        this.usuario.set(usuario);
        this.cargarPublicaciones();
      },
      error: (error: any) => {
        console.error('Error al cargar perfil:', error);
        this.mensajeError.set('No se pudo cargar el perfil del usuario');
        this.cargando.set(false);
      },
    });
  }

  cargarPublicaciones() {
    const usuario = this.usuario();
    if (!usuario) return;

    // Cargar todas las publicaciones del usuario (límite alto)
    this.publicacionesService.listar(100, 0, 'fecha', usuario._id).subscribe({
      next: () => {
        this.cargando.set(false);
      },
      error: (error: any) => {
        console.error('Error al cargar publicaciones:', error);
        this.cargando.set(false);
      },
    });
  }

  getImagenUrl(path: string | undefined): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    return `${environment.apiUrl}/${path}`;
  }

  volver() {
    this.router.navigate(['/publicaciones']);
  }
}
