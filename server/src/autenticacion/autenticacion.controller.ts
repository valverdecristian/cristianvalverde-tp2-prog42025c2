import { Controller, Post, Body, UseInterceptors, UploadedFile, HttpCode, HttpStatus, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import type { Express } from 'express';
import { AutenticacionService } from './autenticacion.service';
import { CreateUsuarioDto } from '../usuarios/dto/create-usuario.dto';
import { LoginDto } from './dto/login.dto';
import { SupabaseService } from '../supabase/supabase.service';
import { TokenDto } from './dto/token.dto';

@Controller('autenticacion')
export class AutenticacionController {
  constructor(private readonly autenticacionService: AutenticacionService, private readonly supabaseService: SupabaseService) {}

  @Post('registro')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 }, // límite: 5 MB
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png)$/)) {
          cb(
            new BadRequestException('Solo se permiten imágenes JPG o PNG'),
            false,
          );
        } else {
          cb(null, true);
        }
      },
    }),
  )
  async registro(@Body() registroDto: CreateUsuarioDto, @UploadedFile() file?: Express.Multer.File) {
    let imagenUrl: string | undefined;

      if (file) {
        imagenUrl = await this.supabaseService.uploadImage(file, 'avatars');
      }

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
  async autorizar(@Body() tokenDto: TokenDto) {
    if (!tokenDto.token) throw new BadRequestException('Token no proporcionado');

    const usuario = await this.autenticacionService.autorizar(tokenDto.token);

    return {
      statusCode: HttpStatus.OK,
      message: 'Token válido',
      data: usuario
    };
  }

  @Post('refrescar')
  @HttpCode(HttpStatus.OK)
  async refrescar(@Body() tokenDto: TokenDto) {
    if (!tokenDto.token) throw new BadRequestException('Token no proporcionado');

    const resultado = await this.autenticacionService.refrescar(tokenDto.token);

    return {
      statusCode: HttpStatus.OK,
      message: 'Token refrescado exitosamente',
      data: resultado
    };
  }
}
