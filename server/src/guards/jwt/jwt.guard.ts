import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { AutenticacionService } from 'src/autenticacion/autenticacion.service';

@Injectable()
export class JwtGuard implements CanActivate {

  constructor(private readonly autenticacionService: AutenticacionService) {}

  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('No se proveyó el token (Authorization Header)');
    }

    const [tipo, token] = authHeader.split(' ');

    if (tipo !== 'Bearer' || !token) {
      throw new UnauthorizedException('Formato de token inválido. Se esperaba: Bearer <token>');
    }

    const payload = this.autenticacionService.verificarToken(token);

    (request as any).user = payload;

    return true;
  }
}
