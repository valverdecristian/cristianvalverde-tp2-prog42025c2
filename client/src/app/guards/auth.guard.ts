import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const usuario = authService.obtenerUsuario();
  if (usuario) {
    return true;
  }

  if (route.routeConfig?.path === 'login') {
    return true;
  }

  router.navigate(['/login']);
  return false;
};
