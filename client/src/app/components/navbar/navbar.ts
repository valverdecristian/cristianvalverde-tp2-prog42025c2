import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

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

  constructor(public authService: AuthService) {}

  ngOnInit(): void {
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
  }
}
