import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicacionesService } from '../../services/publicaciones';
import { Publicacion } from '../../interfaces/publicacion';
import { PublicacionComponent } from '../../components/publicacion/publicacion';

@Component({
  selector: 'app-publicaciones',
  imports: [CommonModule, PublicacionComponent],
  templateUrl: './publicaciones.html',
  styleUrl: './publicaciones.css',
})
export class Publicaciones implements OnInit {
  publicaciones = signal<Publicacion[]>([]);
  cargando = signal(false);
  ordenamiento = signal<'fecha' | 'meGusta'>('fecha');
  paginaActual = signal(0);
  limitePorPagina = 5;
  tieneMasPublicaciones = signal(true);
  mensajeError = signal('');

  constructor(private publicacionesService: PublicacionesService) {}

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
}
