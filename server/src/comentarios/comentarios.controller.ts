import { Controller, Get, Post, Delete, Body, Param, UseGuards, Req, HttpStatus, HttpCode } from '@nestjs/common';
import { ComentariosService } from './comentarios.service';
import { CreateComentarioDto } from './dto/create-comentario.dto';
import { JwtGuard } from 'src/guards/jwt/jwt.guard';

@Controller('comentarios')
export class ComentariosController {
  constructor(private readonly comentariosService: ComentariosService) {}

  @UseGuards(JwtGuard)
  @Post('publicaciones/:publicacionId')
  @HttpCode(HttpStatus.CREATED)
  async crear( @Param('publicacionId') publicacionId: string, @Body() createDto: CreateComentarioDto, @Req() req: any ) {
    const userId = req.user?.id;
    const comentario = await this.comentariosService.crear(createDto, userId, publicacionId );

    return {
      statusCode: HttpStatus.CREATED,
      message: 'Comentario creado exitosamente',
      data: comentario,
    };
  }

  @Get('publicaciones/:publicacionId')
  async listarPorPublicacion(@Param('publicacionId') publicacionId: string) {
    const comentarios = await this.comentariosService.listarPorPublicacion(publicacionId);

    return {
      statusCode: HttpStatus.OK,
      data: comentarios,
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
