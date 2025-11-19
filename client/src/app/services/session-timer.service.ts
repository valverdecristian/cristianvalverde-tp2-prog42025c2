import { Injectable, signal } from '@angular/core';
import { AuthApiService } from './auth-api.service';
import { AuthService } from './auth.service';
import { ModalService } from './modal.service';

@Injectable({
  providedIn: 'root',
})
export class SessionTimerService {
  private timerInterval: any = null;
  private tiempoRestante = signal<number>(0);
  private modalMostrado = false;

  constructor(
    private auth: AuthApiService,
    private authService: AuthService,
    private modalService: ModalService
  ) {}

  iniciarContador(): void {
    this.detenerContador();
    // TODO: se cambio el tiempo a 2 minutos para pruebas
    this.tiempoRestante.set(120);
    this.modalMostrado = false;

    this.timerInterval = setInterval(() => {
      const tiempoActual = this.tiempoRestante();

      if (tiempoActual <= 0) {
        this.detenerContador();
        this.cerrarSesionPorExpiracion();
      } else if (tiempoActual === 60 && !this.modalMostrado) {
        this.modalMostrado = true;
        this.mostrarModalExtension();
      } else {
        this.tiempoRestante.set(tiempoActual - 1);
      }
    }, 1000);
  }

  detenerContador(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.modalMostrado = false;
  }

  private mostrarModalExtension(): void {
    this.modalService
      .confirmar({
        titulo: 'Sesión por expirar',
        mensaje: 'Tu sesión expirará en 1 minuto. ¿Deseas extender tu sesión?',
        textoConfirmar: 'Sí, extender',
        textoCancelar: 'No',
      })
      .then((confirmado) => {
        if (confirmado) {
          this.extenderSesion();
        } else {
          this.noExtenderSesion();
        }
      });
  }

  private extenderSesion(): void {
    const token = this.authService.obtenerToken();
    if (!token) {
      this.cerrarSesionPorExpiracion();
      return;
    }

    this.auth.refrescar(token).subscribe({
      next: (res) => {
        if (res.data && res.data.token) {
          this.authService.setToken(res.data.token);
          this.iniciarContador();
          console.log('Sesión extendida correctamente');
        } else {
          this.cerrarSesionPorExpiracion();
        }
      },
      error: (err) => {
        console.error('Error al refrescar token:', err);
        this.cerrarSesionPorExpiracion();
      },
    });
  }

  private noExtenderSesion(): void {
    console.log('No se extendio la sesión');
  }

  private cerrarSesionPorExpiracion(): void {
    this.detenerContador();
    this.authService.cerrarSesion();
  }

  obtenerTiempoRestante(): number {
    return this.tiempoRestante();
  }
}
