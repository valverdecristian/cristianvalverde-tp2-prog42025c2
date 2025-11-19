import { CanActivate, ExecutionContext, Injectable, ForbiddenException, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = (request as any).user;

    if (!user) {
      throw new ForbiddenException('Usuario no autenticado');
    }

    if (user.perfil !== 'administrador') {
      throw new ForbiddenException('Acceso denegado. Se requieren permisos de administrador');
    }

    return true;
  }
}
