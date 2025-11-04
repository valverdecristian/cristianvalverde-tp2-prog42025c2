import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Auth } from '../../services/auth';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  loginForm!: FormGroup;
  mensajeError: string = '';
  mensajeExito: string = '';
  cargando: boolean = false;
  mostrarPassword = signal(false);

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private authStateService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      identifier: ['', Validators.required], // puede ser email o username
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(/^(?=.*[A-Z])(?=.*[0-9]).{8,}$/),
        ],
      ],
    });
  }

  onSubmit() {
    if (this.loginForm.invalid) return;

    this.cargando = true;
    this.mensajeError = '';
    this.authService.login(this.loginForm.value).subscribe({
      next: (res: any) => {
        if (res.data) {
          this.authStateService.setUsuario(res.data);
        }

        this.mensajeExito = res.message || 'Inicio de sesión exitoso';
        this.cargando = false;

        if (res.data) {
          this.router.navigate(['/mi-perfil']);
        } else {
          this.mensajeError = 'No se recibieron los datos del usuario';
        }
      },
      error: (err) => {
        this.cargando = false;
        this.mensajeError = err.error?.message || 'Error al iniciar sesión';
      },
    });
  }
}
