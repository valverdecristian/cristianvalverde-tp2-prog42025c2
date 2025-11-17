import { Component, OnInit, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { SessionTimerService } from '../../services/session-timer.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  get estaLogueado() {
    return this.authService.estaLogueadoSignal;
  }

  esAdministrador = computed(() => {
    const usuario = this.authService.obtenerUsuario();
    return usuario?.perfil === 'administrador';
  });

  constructor(public authService: AuthService, private sessionTimer: SessionTimerService) {}

  ngOnInit(): void {}

  cerrarSesion(): void {
    this.sessionTimer.detenerContador();
    this.authService.cerrarSesion();
  }
}
