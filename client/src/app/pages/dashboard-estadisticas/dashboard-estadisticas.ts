import { Component, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { PublicacionesService } from '../../services/publicaciones';
import { ComentariosService } from '../../services/comentarios';
import { LapsoTiempo } from '../../interfaces/lapso-tiempo';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard-estadisticas',
  imports: [CommonModule],
  templateUrl: './dashboard-estadisticas.html',
  styleUrl: './dashboard-estadisticas.css',
})
export class DashboardEstadisticas implements OnInit {
  lapsoPublicaciones = signal<LapsoTiempo>('1semana');
  lapsoComentarios = signal<LapsoTiempo>('1semana');
  lapsoComentariosPorPublicacion = signal<LapsoTiempo>('1semana');

  cargando = signal(false);

  private chartPublicaciones?: Chart;
  private chartComentarios?: Chart;
  private chartComentariosPorPublicacion?: Chart;

  constructor(private publicacionesService: PublicacionesService, private comentariosService: ComentariosService) {
    effect(() => {
      const lapso = this.lapsoPublicaciones();
      if (this.chartPublicaciones) {
        this.cargarGraficoPublicaciones();
      }
    });

    effect(() => {
      const lapso = this.lapsoComentarios();
      if (this.chartComentarios) {
        this.cargarGraficoComentarios();
      }
    });

    effect(() => {
      const lapso = this.lapsoComentariosPorPublicacion();
      if (this.chartComentariosPorPublicacion) {
        this.cargarGraficoComentariosPorPublicacion();
      }
    });
  }

  ngOnInit() {
    this.cargarGraficoPublicaciones();
    this.cargarGraficoComentarios();
    this.cargarGraficoComentariosPorPublicacion();
  }

  private getFechaInicio(lapso: LapsoTiempo): Date {
    const ahora = new Date();
    switch (lapso) {
      case '1dia':
        ahora.setDate(ahora.getDate() - 1);
        break;
      case '1semana':
        ahora.setDate(ahora.getDate() - 7);
        break;
      case '1mes':
        ahora.setMonth(ahora.getMonth() - 1);
        break;
    }
    return ahora;
  }

  cargarGraficoPublicaciones() {
    this.cargando.set(true);
    const fechaInicio = this.getFechaInicio(this.lapsoPublicaciones());

    this.publicacionesService.obtenerTodas().subscribe({
      next: (publicaciones) => {
        const publicacionesFiltradas = publicaciones
          .filter((p) => p.autor && p.autor.username)
          .filter((p) => new Date(p.createdAt!) >= fechaInicio);

        const conteoUsuarios: { [username: string]: number } = {};
        publicacionesFiltradas.forEach((p) => {
          const username = p.autor.username;
          conteoUsuarios[username] = (conteoUsuarios[username] || 0) + 1;
        });

        const usuariosOrdenados = Object.entries(conteoUsuarios)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10);

        const labels = usuariosOrdenados.map(([username]) => username);
        const datos = usuariosOrdenados.map(([, count]) => count);

        this.crearGraficoBarras('chartPublicaciones', labels, datos, 'Publicaciones por Usuario');
        this.cargando.set(false);
      },
      error: (error) => {
        console.error('Error al cargar estadísticas de publicaciones:', error);
        this.cargando.set(false);
      },
    });
  }

  cargarGraficoComentarios() {
    this.cargando.set(true);
    const fechaInicio = this.getFechaInicio(this.lapsoComentarios());

    this.comentariosService.obtenerTodos().subscribe({
      next: (comentarios) => {
        const comentariosFiltrados = comentarios
          .filter((c) => c.publicacion && c.publicacion._id)
          .filter((c) => new Date(c.createdAt!) >= fechaInicio);

        const conteoPorFecha: { [fecha: string]: number } = {};
        comentariosFiltrados.forEach((c) => {
          const fecha = new Date(c.createdAt!);
          const clave = this.formatearFecha(fecha, this.lapsoComentarios());
          conteoPorFecha[clave] = (conteoPorFecha[clave] || 0) + 1;
        });

        const fechasOrdenadas = Object.keys(conteoPorFecha).sort();
        const datos = fechasOrdenadas.map((f) => conteoPorFecha[f]);

        this.crearGraficoLineas(
          'chartComentarios',
          fechasOrdenadas,
          datos,
          'Comentarios en el Tiempo'
        );
        this.cargando.set(false);
      },
      error: (error) => {
        this.cargando.set(false);
      },
    });
  }

  cargarGraficoComentariosPorPublicacion() {
    this.cargando.set(true);
    const fechaInicio = this.getFechaInicio(this.lapsoComentariosPorPublicacion());

    this.publicacionesService.obtenerTodas().subscribe({
      next: (publicaciones) => {
        const publicacionesFiltradas = publicaciones.filter((p) => new Date(p.createdAt!) >= fechaInicio);

        this.comentariosService.obtenerTodos().subscribe({
          next: (comentarios) => {
            const comentariosValidos = comentarios.filter((c) => c.publicacion && c.publicacion._id);

            const conteoPorPublicacion: {
              [pubId: string]: { titulo: string; count: number };
            } = {};

            publicacionesFiltradas.forEach((p) => {
              const comentariosDePublicacion = comentariosValidos.filter((c) => c.publicacion._id === p._id);
              if (comentariosDePublicacion.length > 0) {
                conteoPorPublicacion[p._id] = {titulo: p.titulo, count: comentariosDePublicacion.length};
              }
            });

            const publicacionesOrdenadas = Object.values(conteoPorPublicacion)
              .sort((a, b) => b.count - a.count)
              .slice(0, 10);

            const labels = publicacionesOrdenadas.map((p) =>
              p.titulo.length > 30 ? p.titulo.substring(0, 30) + '...' : p.titulo
            );
            const datos = publicacionesOrdenadas.map((p) => p.count);

            this.crearGraficoPastel(
              'chartComentariosPorPublicacion',
              labels,
              datos,
              'Comentarios por Publicación'
            );
            this.cargando.set(false);
          },
          error: (error) => {
            this.cargando.set(false);
          },
        });
      },
      error: (error) => {
        this.cargando.set(false);
      },
    });
  }

  private formatearFecha(fecha: Date, lapso: LapsoTiempo): string {
    if (lapso === '1dia') {
      const horas = fecha.getHours().toString().padStart(2, '0');
      return `${horas}:00`;
    } else if (lapso === '1semana') {
      const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      return dias[fecha.getDay()];
    } else {
      const dia = fecha.getDate().toString().padStart(2, '0');
      const mes = (fecha.getMonth() + 1).toString().padStart(2, '0');
      return `${dia}/${mes}`;
    }
  }

  private crearGraficoBarras(canvasId: string, labels: string[], datos: number[], titulo: string) {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) return;

    if (this.chartPublicaciones) {
      this.chartPublicaciones.destroy();
    }

    const config: ChartConfiguration = {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: titulo,
            data: datos,
            backgroundColor: 'rgba(238, 248, 90, 0.6)',
            borderColor: 'rgba(238, 248, 90, 1)',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            labels: {
              color: '#fff',
            },
          },
          title: {
            display: true,
            text: titulo,
            color: '#fff',
            font: {
              size: 16,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#fff',
              stepSize: 1,
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)',
            },
          },
          x: {
            ticks: {
              color: '#fff',
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)',
            },
          },
        },
      },
    };

    this.chartPublicaciones = new Chart(canvas, config);
  }

  private crearGraficoLineas(canvasId: string, labels: string[], datos: number[], titulo: string) {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) return;

    if (this.chartComentarios) {
      this.chartComentarios.destroy();
    }

    const config: ChartConfiguration = {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: titulo,
            data: datos,
            backgroundColor: 'rgba(214, 104, 224, 0.2)',
            borderColor: 'rgba(214, 104, 224, 1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            labels: {
              color: '#fff',
            },
          },
          title: {
            display: true,
            text: titulo,
            color: '#fff',
            font: {
              size: 16,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#fff',
              stepSize: 1,
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)',
            },
          },
          x: {
            ticks: {
              color: '#fff',
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)',
            },
          },
        },
      },
    };

    this.chartComentarios = new Chart(canvas, config);
  }

  private crearGraficoPastel(canvasId: string, labels: string[], datos: number[], titulo: string) {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) return;

    if (this.chartComentariosPorPublicacion) {
      this.chartComentariosPorPublicacion.destroy();
    }

    const colores = [
      'rgba(255, 99, 132, 0.8)',
      'rgba(54, 162, 235, 0.8)',
      'rgba(255, 206, 86, 0.8)',
      'rgba(75, 192, 192, 0.8)',
      'rgba(153, 102, 255, 0.8)',
      'rgba(255, 159, 64, 0.8)',
      'rgba(122, 90, 248, 0.8)',
      'rgba(64, 201, 255, 0.8)',
      'rgba(255, 193, 7, 0.8)',
      'rgba(76, 175, 80, 0.8)',
    ];

    const config: ChartConfiguration = {
      type: 'pie',
      data: {
        labels,
        datasets: [
          {
            label: titulo,
            data: datos,
            backgroundColor: colores,
            borderColor: '#fff',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              color: '#fff',
              padding: 15,
            },
          },
          title: {
            display: true,
            text: titulo,
            color: '#fff',
            font: {
              size: 16,
            },
          },
        },
      },
    };

    this.chartComentariosPorPublicacion = new Chart(canvas, config);
  }
}
