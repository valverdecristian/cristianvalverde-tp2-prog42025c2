import { Controller, Get, Param, Delete, Post, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { JwtGuard } from '../guards/jwt/jwt.guard';
import { AdminGuard } from '../guards/admin/admin.guard';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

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
  async create(@Body() createUsuarioDto: CreateUsuarioDto) {
    const usuario = await this.usuariosService.create(createUsuarioDto, false);
    const usuarioObj = (usuario as any).toObject();
    const { password, ...usuarioSinPassword } = usuarioObj;
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Usuario creado exitosamente',
      data: usuarioSinPassword,
    };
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
  alta(@Param('id') id: string) {
    return this.usuariosService.alta(id);
  }
}
