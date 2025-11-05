import { Component, OnInit, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicacionesService } from '../../services/publicaciones';
import { PublicacionComponent } from '../../components/publicacion/publicacion';

@Component({
  selector: 'app-publicaciones',
  imports: [CommonModule, PublicacionComponent],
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

  constructor(private publicacionesService: PublicacionesService) {}

  ngOnInit() {
    this.cargarPublicaciones();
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
}
