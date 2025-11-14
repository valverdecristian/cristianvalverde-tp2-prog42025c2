import { Controller, Get, Post, Body, Query, ParseIntPipe, DefaultValuePipe, UseInterceptors, UploadedFile, Delete, Param, UnauthorizedException, UseGuards, Req } from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service';
import { CreatePublicacionDto } from './dto/create-publicacion.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtGuard } from 'src/guards/jwt/jwt.guard';
import { SupabaseService } from '../supabase/supabase.service';

@Controller('publicaciones')
export class PublicacionesController {
  constructor(private readonly publicacionesService: PublicacionesService, private readonly supabaseService: SupabaseService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: memoryStorage(),
    }),
  )
  async crearPublicacion(@Body() createDto: CreatePublicacionDto & { autorId?: string }, @UploadedFile() file: Express.Multer.File) {
    let imagenUrl: string | undefined;

    try {
      if (file) {
        console.log('Subiendo imagen a Supabase...', { nombre: file.originalname, tamaño: file.size });
        imagenUrl = await this.supabaseService.uploadImage(file, 'publicaciones');
        console.log('Imagen subida exitosamente:', imagenUrl);
      }

      const autorId = createDto.autorId || '';
      console.log('Creando publicación...', { autorId, imagenUrl });
      const resultado = await this.publicacionesService.create(createDto, autorId, imagenUrl);
      console.log('Publicación creada exitosamente:', resultado._id);
      return resultado;
    } catch (error) {
      console.error('Error en crearPublicacion:', error);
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

    const autorId = (publicacion.autor as any)._id.toString();
    const esAutor = autorId === userId;
    const esAdmin = userRole === 'administrador';

    if (!esAutor && !esAdmin) {
      throw new UnauthorizedException(
        'No tienes permiso para eliminar esta publicación',
      );
    }

    return this.publicacionesService.bajaLogica(id);
  }

  @UseGuards(JwtGuard)
  @Post(':id/like')
  darMeGusta(@Param('id') idPublicacion: string, @Req() req: any) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException('Se requiere el ID del usuario.');
    }
    return this.publicacionesService.darMeGusta(idPublicacion, userId);
  }

  @UseGuards(JwtGuard)
  @Delete(':id/like')
  quitarMeGusta(@Param('id') idPublicacion: string, @Req() req: any) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException('Se requiere el ID del usuario.');
    }
    return this.publicacionesService.quitarMeGusta(idPublicacion, userId);
  }
}
