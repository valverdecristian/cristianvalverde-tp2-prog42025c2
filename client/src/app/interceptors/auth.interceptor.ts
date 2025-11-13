import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { SessionTimerService } from '../services/session-timer.service';
import { ModalService } from '../services/modal.service';
import { AuthService } from '../services/auth.service';

let redirectingTo401 = false;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const sessionTimer = inject(SessionTimerService);
  const modalService = inject(ModalService);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        console.warn('Error 401: Token inválido o expirado');

        if (redirectingTo401) {
          return throwError(() => error);
        }
        redirectingTo401 = true;

        sessionTimer.detenerContador();
        authService.logoutAuth();

        modalService
          .alerta({
            titulo: 'Sesión expirada',
            mensaje: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente',
            textoBoton: 'Ir al login'
          })
          .then(() => {
            router.navigate(['/login']).then(() => {
              redirectingTo401 = false;
            });
          });
      }

      return throwError(() => error);
    })
  );
};
