import { Controller, Get, Post, Body, Query, ParseIntPipe, DefaultValuePipe, UseInterceptors, UploadedFile, Delete, Param, UnauthorizedException, UseGuards, Req } from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service';
import { CreatePublicacionDto } from './dto/create-publicacion.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtGuard } from 'src/guards/jwt/jwt.guard';
import { AdminGuard } from 'src/guards/admin/admin.guard';
import { SupabaseService } from '../supabase/supabase.service';

@Controller('publicaciones')
export class PublicacionesController {
  constructor(private readonly publicacionesService: PublicacionesService, private readonly supabaseService: SupabaseService) {}

  @UseGuards(JwtGuard)
  @Post()
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: memoryStorage(),
    }),
  )
  async crearPublicacion(@Body() createDto: CreatePublicacionDto, @UploadedFile() file: Express.Multer.File, @Req() req: any) {
    let imagenUrl: string | undefined;

    if (!req.user || !req.user.id) {
        throw new UnauthorizedException('Usuario no identificado');
    }

    try {
      if (file) {
        imagenUrl = await this.supabaseService.uploadImage(file, 'publicaciones');
      }

      const autorId = req.user.id;
      const resultado = await this.publicacionesService.create(createDto, autorId, imagenUrl);
      
      return resultado;
    } catch (error) {
      throw error;
    }
  }

  @Get()
  listarPublicaciones(
    @Query('limit', new DefaultValuePipe(5), ParseIntPipe) limit: number,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset: number,
    @Query('sortBy', new DefaultValuePipe('fecha')) sortBy: 'fecha' | 'meGusta',
    @Query('userId') userId?: string,
  ) {
    return this.publicacionesService.findAll(limit, offset, sortBy, userId);
  }

  @UseGuards(JwtGuard, AdminGuard)
  @Get('estadisticas/por-usuario')
  async obtenerEstadisticasPorUsuario(@Query('dias') dias?: string) {
    const diasNumero = dias ? parseInt(dias, 10) : undefined;
    return this.publicacionesService.obtenerEstadisticasPorUsuario(diasNumero);
  }

  @UseGuards(JwtGuard, AdminGuard)
  @Get('estadisticas/por-publicacion')
  async obtenerEstadisticasPorPublicacion(@Query('dias') dias?: string) {
    const diasNumero = dias ? parseInt(dias, 10) : undefined;
    return this.publicacionesService.obtenerEstadisticasPorPublicacion(diasNumero);
  }

  @UseGuards(JwtGuard)
  @Get('todas')
  async obtenerTodas() {
    return this.publicacionesService.obtenerTodas();
  }

  @Get(':id')
  obtenerPublicacion(@Param('id') id: string) {
    return this.publicacionesService.findOne(id);
  }

  @UseGuards(JwtGuard)
  @Delete(':id')
  async eliminarPublicacion(@Param('id') id: string, @Req() req: any) {
    const publicacion = await this.publicacionesService.findOne(id);

    const userId = req.user?.id;
    const userRole = req.user?.perfil;

    if (!userId) {
      throw new UnauthorizedException('Se requiere el ID del usuario');
    }

    const autor = publicacion.autor as any;
    const autorId = autor._id ? autor._id.toString() : autor.toString();
    const esAutor = autorId === userId;
    const esAdmin = userRole === 'administrador';

    if (!esAutor && !esAdmin) {
      throw new UnauthorizedException('No tienes permiso para eliminar esta publicación');
    }

    return this.publicacionesService.bajaLogica(id);
  }

  @UseGuards(JwtGuard)
  @Post(':id/like')
  darMeGusta(@Param('id') idPublicacion: string, @Req() req: any) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException('Se requiere el ID del usuario');
    }
    return this.publicacionesService.darMeGusta(idPublicacion, userId);
  }

  @UseGuards(JwtGuard)
  @Delete(':id/like')
  quitarMeGusta(@Param('id') idPublicacion: string, @Req() req: any) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException('Se requiere el ID del usuario');
    }
    return this.publicacionesService.quitarMeGusta(idPublicacion, userId);
  }
}
