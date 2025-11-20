import {
  Controller,
  Get,
  Param,
  Delete,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Put,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import type { Express } from 'express';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { JwtGuard } from '../guards/jwt/jwt.guard';
import { AdminGuard } from '../guards/admin/admin.guard';
import { SupabaseService } from '../supabase/supabase.service';

@Controller('usuarios')
export class UsuariosController {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly supabaseService: SupabaseService,
  ) {}

  @Get('perfil')
  @UseGuards(JwtGuard)
  async obtenerPerfil(@Req() req: any) {
    const userId = req.user?.id;
    if (!userId) throw new UnauthorizedException('Usuario no identificado');

    return this.usuariosService.findOne(userId);
  }

  @Get()
  @UseGuards(JwtGuard, AdminGuard)
  findAll() {
    return this.usuariosService.findAll();
  }

  @Get('username/:username')
  @UseGuards(JwtGuard)
  findByUsername(@Param('username') username: string) {
    return this.usuariosService.findByUsername(username);
  }

  @Get(':id')
  @UseGuards(JwtGuard)
  findOne(@Param('id') id: string) {
    return this.usuariosService.findOne(id);
  }

  @Post()
  @UseGuards(JwtGuard, AdminGuard)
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
  async create(
    @Body() createUsuarioDto: CreateUsuarioDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    let imagenUrl: string | undefined;

    if (file) {
      imagenUrl = await this.supabaseService.uploadImage(file, 'avatars');
    }

    const usuario = await this.usuariosService.create(
      { ...createUsuarioDto, imagen: imagenUrl },
      false,
    );

    const usuarioObj = (usuario as any).toObject();
    const { password, ...usuarioSinPassword } = usuarioObj;

    return {
      statusCode: HttpStatus.CREATED,
      message: 'Usuario creado exitosamente',
      data: usuarioSinPassword,
    };
  }

  @Put(':id')
  @UseGuards(JwtGuard, AdminGuard)
  async update(
    @Param('id') id: string,
    @Body() updateUsuarioDto: UpdateUsuarioDto,
  ) {
    return this.usuariosService.update(id, updateUsuarioDto);
  }

  @Delete(':id')
  @UseGuards(JwtGuard, AdminGuard)
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string) {
    await this.usuariosService.remove(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Usuario eliminado permanentemente',
    };
  }

  @Delete(':id/baja')
  @UseGuards(JwtGuard, AdminGuard)
  @HttpCode(HttpStatus.OK)
  baja(@Param('id') id: string) {
    return this.usuariosService.baja(id);
  }

  @Post(':id/alta')
  @UseGuards(JwtGuard, AdminGuard)
  @HttpCode(HttpStatus.OK)
  alta(@Param('id') id: string, @Body() body: { perfil: string }) {
    return this.usuariosService.alta(id, body.perfil);
  }
}
