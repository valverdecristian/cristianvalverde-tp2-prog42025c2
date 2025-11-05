import {
  CanActivate,
  ExecutionContext,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { JsonWebTokenError, TokenExpiredError, verify } from 'jsonwebtoken';
import { Observable } from 'rxjs';

const JWT_SECRET: string =
  process.env.JWT_SECRET || 'mi-clave-secreta-super-segura';

@Injectable()
export class JwtGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request: Request = context.switchToHttp().getRequest();

    const authHeader: string | undefined = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException(
        'No se proveyó el token (Authorization Header)',
      );
    }

    const [tipo, token] = authHeader.split(' ');

    if (tipo !== 'Bearer' || !token) {
      throw new UnauthorizedException(
        'Formato de token inválido. Se esperaba: Bearer <token>',
      );
    }

    try {
      const payload = verify(token, JWT_SECRET);

      (request as any).user = payload;

      return true;
    } catch (error) {
      if (error instanceof TokenExpiredError) {
        throw new UnauthorizedException('El token ha expirado');
      }

      if (error instanceof JsonWebTokenError) {
        throw new UnauthorizedException('Token inválido o firma incorrecta');
      }

      throw new InternalServerErrorException('Error al validar el token');
    }
  }
}
