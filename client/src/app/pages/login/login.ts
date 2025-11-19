import { Component, signal } from '@angular/core';
import { FormBuilder, Validators, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthApiService } from '../../services/auth-api.service';
import { AuthService } from '../../services/auth.service';
import { SessionTimerService } from '../../services/session-timer.service';
import { FormErrorDirective } from '../../directives/form-error.directive';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CommonModule, RouterLink, FormErrorDirective],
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
    private authService: AuthApiService,
    private authStateService: AuthService,
    private router: Router,
    private sessionTimer: SessionTimerService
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
        if (!res.data) {
          this.mensajeError = 'No se recibieron los datos del usuario';
          this.cargando = false;
          return;
        }

        // Guardar el token
        if (res.data.token) {
          this.authStateService.setToken(res.data.token);
          console.log('Token guardado:', res.data.token); // Debug
          console.log('Token verificado en localStorage:', localStorage.getItem('token')); // Debug
        } else {
          console.warn('No se recibió token en la respuesta. Data:', res.data);
        }

        // Guardar el usuario
        const usuario = res.data.usuario || res.data;
        if (usuario && usuario._id) {
          this.authStateService.setUsuario(usuario);
          console.log('Usuario guardado:', usuario); // Debug

          this.mensajeExito = res.message || 'Inicio de sesión exitoso';
          this.cargando = false;

          this.sessionTimer.iniciarContador();
          console.log('Contador de sesión iniciado');

          this.router.navigate(['/mi-perfil']);
        } else {
          this.mensajeError = 'No se recibió la información del usuario';
          this.cargando = false;
        }
      },
      error: (err) => {
        this.cargando = false;
        this.mensajeError = err.error?.message || 'Error al iniciar sesión';
        console.error('Error en login:', err); // Debug
      },
    });
  }
}
