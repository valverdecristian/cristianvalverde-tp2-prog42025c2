import { Controller, Get, Post, Body, Query, ParseIntPipe, DefaultValuePipe, UseInterceptors, UploadedFile, Delete, Param,
  UnauthorizedException } from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service';
import { CreatePublicacionDto } from './dto/create-publicacion.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('publicaciones')
export class PublicacionesController {
  constructor(private readonly publicacionesService: PublicacionesService) {}

  @Post()
  @UseInterceptors(FileInterceptor('imagen'))
  crearPublicacion(@Body() createDto: CreatePublicacionDto & { autorId?: string }, @UploadedFile() file: Express.Multer.File ) {
    const imagenUrl = file ? `/uploads/publicaciones/${file.filename}` : undefined;
    const autorId = createDto.autorId || '';

    return this.publicacionesService.create(createDto, autorId, imagenUrl);
  }

  @Get()
  listarPublicaciones(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset: number,
    @Query('sortBy', new DefaultValuePipe('fecha')) sortBy: 'fecha' | 'meGusta',
    @Query('userId') userId?: string,
  ) {
    return this.publicacionesService.findAll(limit, offset, sortBy, userId);
  }

  @Delete(':id')
  async eliminarPublicacion( @Param('id') id: string, @Query('userId') userId?: string ) {
    const publicacion = await this.publicacionesService.findOne(id);

    if (!userId) {
      throw new UnauthorizedException('Se requiere el ID del usuario');
    }

    if (publicacion.autor.toString() !== userId) {
      throw new UnauthorizedException('No tienes permiso para eliminar esta publicación');
    }

    return this.publicacionesService.bajaLogica(id);
  }

  @Post(':id/like')
  darMeGusta(@Param('id') idPublicacion: string, @Query('userId') userId: string) {
    if (!userId) {
      throw new UnauthorizedException('Se requiere el ID del usuario.');
    }
    return this.publicacionesService.darMeGusta(idPublicacion, userId);
  }

  @Delete(':id/like')
  quitarMeGusta(@Param('id') idPublicacion: string, @Query('userId') userId: string) {
    if (!userId) {
      throw new UnauthorizedException('Se requiere el ID del usuario.');
    }
    return this.publicacionesService.quitarMeGusta(idPublicacion, userId);
  }
}
