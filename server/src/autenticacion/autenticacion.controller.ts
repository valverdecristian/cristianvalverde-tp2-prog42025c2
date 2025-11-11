import { Controller, Post, Body, UseInterceptors, UploadedFile, HttpCode, HttpStatus, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import type { Express } from 'express';
import { AutenticacionService } from './autenticacion.service';
import { CreateUsuarioDto } from '../usuarios/dto/create-usuario.dto';
import { LoginDto } from './dto/login.dto';

@Controller('autenticacion')
export class AutenticacionController {
  constructor(private readonly autenticacionService: AutenticacionService) {}

  @Post('registro')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: diskStorage({
        destination: './uploads/avatars',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // límite: 5 MB
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png)$/)) {
          cb(new BadRequestException('Solo se permiten imágenes JPG o PNG'), false);
        } else {
          cb(null, true);
        }
      },
    }),
  )
  async registro(@Body() registroDto: CreateUsuarioDto, @UploadedFile() file?: Express.Multer.File) {
    const imagenUrl = file ? `/uploads/avatars/${file.filename}` : undefined;
    const nuevoUsuario = await this.autenticacionService.registro(registroDto, imagenUrl);

    return {
      statusCode: HttpStatus.CREATED,
      message: 'Usuario registrado correctamente',
      data: nuevoUsuario,
    };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    const usuarioLogueado = await this.autenticacionService.login(loginDto.identifier, loginDto.password);

    return {
      statusCode: HttpStatus.OK,
      message: 'Inicio de sesión exitoso',
      data: usuarioLogueado
    };
  }

  @Post('autorizar')
  @HttpCode(HttpStatus.OK)
  async autorizar(@Body('token') token: string) {
    if (!token) {
      throw new BadRequestException('Token no proporcionado');
    }

    try {
      const usuario = await this.autenticacionService.autorizar(token);

      return {
        statusCode: HttpStatus.OK,
        message: 'Token válido',
        data: usuario
      };
    } catch (error) {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }

  @Post('refrescar')
  @HttpCode(HttpStatus.OK)
  async refrescar(@Body('token') token: string) {
    if (!token) {
      throw new BadRequestException('Token no proporcionado');
    }

    try {
      const resultado = await this.autenticacionService.refrescar(token);

      return {
        statusCode: HttpStatus.OK,
        message: 'Token refrescado exitosamente',
        data: resultado
      };
    } catch (error) {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }
}
