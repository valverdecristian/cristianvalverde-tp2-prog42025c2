import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';
import { AuthService } from '../../services/auth.service';
import { SessionTimerService } from '../../services/session-timer.service';

@Component({
  selector: 'app-loading',
  imports: [],
  templateUrl: './loading.html',
  styleUrl: './loading.css',
})
export class Loading implements OnInit {
  constructor(private authService: Auth, private authStateService: AuthService, private router: Router, private sessionTimer: SessionTimerService) {}

  ngOnInit(): void {
    this.validarToken();
  }

  validarToken(): void {
    const token = this.authStateService.obtenerToken();

    if (!token) {
      console.log('No hay token, redirigiendo al login');
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2000);
      return;
    }

    this.authService.autorizar(token).subscribe({
      next: (response) => {
        console.log('Token válido, redirigiendo a publicaciones');

        if (response.data) {
          this.authStateService.setUsuario(response.data);
        }

        this.sessionTimer.iniciarContador();
        console.log('Contador de sesión iniciado');

        setTimeout(() => {
          this.router.navigate(['/publicaciones']);
        }, 2000);
      },
      error: (error) => {
        console.log('Token inválido o expirado, redirigiendo al login');

        localStorage.removeItem('token');
        localStorage.removeItem('usuario');

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
    });
  }
}
