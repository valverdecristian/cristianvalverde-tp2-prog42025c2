import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Req, HttpStatus, HttpCode } from '@nestjs/common';
import { ComentariosService } from './comentarios.service';
import { CreateComentarioDto } from './dto/create-comentario.dto';
import { UpdateComentarioDto } from './dto/update-comentario.dto';
import { JwtGuard } from 'src/guards/jwt/jwt.guard';
import { AdminGuard } from 'src/guards/admin/admin.guard';

@Controller('comentarios')
export class ComentariosController {
  constructor(private readonly comentariosService: ComentariosService) {}

  @UseGuards(JwtGuard)
  @Get()
  async obtenerTodos() {
    return await this.comentariosService.obtenerTodos();
  }

  @UseGuards(JwtGuard, AdminGuard)
  @Get('estadisticas/timeline')
  async obtenerEstadisticasTimeline(@Query('dias') dias?: string) {
    const diasNumero = dias ? parseInt(dias, 10) : undefined;
    return this.comentariosService.obtenerEstadisticasTimeline(diasNumero);
  }

  @UseGuards(JwtGuard)
  @Post('publicaciones/:publicacionId')
  @HttpCode(HttpStatus.CREATED)
  async crear(@Param('publicacionId') publicacionId: string, @Body() createDto: CreateComentarioDto, @Req() req: any) {
    const userId = req.user?.id;
    const comentario = await this.comentariosService.crear(createDto, userId, publicacionId);

    return {
      statusCode: HttpStatus.CREATED,
      message: 'Comentario creado exitosamente',
      data: comentario,
    };
  }

  @Get('publicaciones/:publicacionId')
  async listarPorPublicacion(@Param('publicacionId') publicacionId: string, @Query('limit') limit?: string, @Query('offset') offset?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 3;
    const offsetNum = offset ? parseInt(offset, 10) : 0;

    const resultado = await this.comentariosService.listarPorPublicacion(publicacionId, limitNum, offsetNum);

    return {
      statusCode: HttpStatus.OK,
      data: resultado.comentarios,
      total: resultado.total,
      limit: limitNum,
      offset: offsetNum,
    };
  }

  @UseGuards(JwtGuard)
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async actualizar(@Param('id') id: string, @Body() updateDto: UpdateComentarioDto, @Req() req: any) {
    const userId = req.user?.id;
    const comentarioActualizado = await this.comentariosService.actualizar(id, updateDto, userId);

    return {
      statusCode: HttpStatus.OK,
      message: 'Comentario actualizado exitosamente',
      data: comentarioActualizado,
    };
  }

  @UseGuards(JwtGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async eliminar(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.id;
    const userRole = req.user?.perfil;

    await this.comentariosService.eliminar(id, userId, userRole);

    return {
      statusCode: HttpStatus.OK,
      message: 'Comentario eliminado exitosamente',
    };
  }
}
