import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PublicacionesService } from '../../services/publicaciones';
import { PublicacionComponent } from '../../components/publicacion/publicacion';
import { Publicacion } from '../../interfaces/publicacion';

@Component({
  selector: 'app-publicacion-detalle',
  imports: [CommonModule, PublicacionComponent],
  templateUrl: './publicacion-detalle.html',
  styleUrl: './publicacion-detalle.css',
})
export class PublicacionDetalle implements OnInit {
  publicacion = signal<Publicacion | null>(null);
  cargando = signal(true);
  error = signal('');
  mostrarComentarios = signal(true);

  constructor(private route: ActivatedRoute, private router: Router, private publicacionesService: PublicacionesService) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.cargarPublicacion(id);
    } else {
      this.error.set('ID de publicación no válido');
      this.cargando.set(false);
    }
  }

  cargarPublicacion(id: string) {
    this.cargando.set(true);
    this.publicacionesService.obtenerPorId(id).subscribe({
      next: (publicacion) => {
        this.publicacion.set(publicacion);
        this.cargando.set(false);
      },
      error: (error) => {
        console.error('Error al cargar la publicación:', error);
        this.error.set('No se pudo cargar la publicación');
        this.cargando.set(false);
      },
    });
  }

  volver() {
    this.router.navigate(['/publicaciones']);
  }
}
