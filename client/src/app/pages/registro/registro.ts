import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Auth } from '../../services/auth';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './registro.html',
  styleUrl: './registro.css',
})
export class Registro implements OnInit {
  registroForm!: FormGroup;
  mensajeError: string = '';
  mensajeExito: string = '';
  mostrarPassword = signal(false);
  cargando: boolean = false;

  constructor(private fb: FormBuilder, private authService: Auth, private authStateService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.registroForm = this.fb.group(
      {
        nombre: ['', Validators.required],
        apellido: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        username: ['', Validators.required],
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(8),
            Validators.pattern(/^(?=.*[A-Z])(?=.*[0-9]).{8,}$/),
          ],
        ],
        repetirPassword: ['', Validators.required],
        fechaNacimiento: ['', Validators.required],
        descripcion: ['', Validators.required],
        imagen: [null],
      },
      { validators: this.passwordsCoinciden }
    );
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) this.registroForm.patchValue({ imagen: file });
  }

  onSubmit() {
    if (this.registroForm.invalid) {
      this.mensajeError = 'Por favor completá todos los campos correctamente';
      return;
    }

    if (this.registroForm.value.password !== this.registroForm.value.repetirPassword) {
      this.mensajeError = 'Las contraseñas no coinciden';
      return;
    }

    const formData = new FormData();
    Object.entries(this.registroForm.value).forEach(([key, value]) => {
      if (key !== 'repetirPassword') {
        formData.append(key, value as string | Blob);
      }
    });

    this.authService.registro(formData).subscribe({
      next: (res: any) => {
        console.log('Respuesta del registro:', res);

        if (!res.data) {
          this.mensajeError = 'No se recibieron los datos del usuario';
          return;
        }

        // Guardar el token
        if (res.data.token) {
          this.authStateService.setToken(res.data.token);
          console.log('Token guardado después del registro:', res.data.token);
        } else {
          console.warn('No se recibió token en el registro. Data:', res.data);
        }

        // Guardar el usuario
        const usuario = res.data.usuario || res.data;
        if (usuario && usuario._id) {
          this.authStateService.setUsuario(usuario);
          console.log('Usuario guardado después del registro:', usuario);
        }

        this.mensajeExito = res.message || 'Registro exitoso';

        setTimeout(() => this.router.navigate(['/mi-perfil']), 500);
      },
      error: (err) => {
        this.mensajeError = err.error?.message || 'Error al registrar usuario';
        console.error('Error en registro:', err);
      },
    });
  }

  passwordsCoinciden(form: FormGroup) {
    const pass = form.get('password')?.value;
    const repetir = form.get('repetirPassword')?.value;
    return pass === repetir ? null : { noCoinciden: true };
  }
}
