import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const usuario = authService.obtenerUsuario();
  
  if (!usuario) {
    router.navigate(['/login']);
    return false;
  }

  if (usuario.perfil !== 'administrador') {
    router.navigate(['/publicaciones']);
    return false;
  }

  return true;
};
