import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Comentario, ComentarioDocument } from './entities/comentario.entity';
import { CreateComentarioDto } from './dto/create-comentario.dto';
import { UpdateComentarioDto } from './dto/update-comentario.dto';
import { PublicacionesService } from 'src/publicaciones/publicaciones.service';

@Injectable()
export class ComentariosService {
  constructor(@InjectModel(Comentario.name) private comentarioModel: Model<ComentarioDocument>,
    private readonly publicacionesService: PublicacionesService) {}

  async crear(createDto: CreateComentarioDto, autorId: string, publicacionId: string): Promise<Comentario> {
    const nuevoComentario = new this.comentarioModel({
      texto: createDto.texto,
      autor: autorId,
      publicacion: publicacionId,
    });

    const comentarioGuardado = await nuevoComentario.save();

    await this.publicacionesService.agregarComentario(
      publicacionId,
      comentarioGuardado._id.toString()
    );

    const comentarioPopulado = await this.comentarioModel
      .findById(comentarioGuardado._id)
      .populate('autor', 'username nombre apellido imagen')
      .exec();

    if (!comentarioPopulado) {
      throw new NotFoundException('Error al crear el comentario');
    }

    return comentarioPopulado;
  }

  async listarPorPublicacion(
    publicacionId: string,
    limit: number = 3,
    offset: number = 0,
  ): Promise<{ comentarios: Comentario[]; total: number }> {
    const comentarios = await this.comentarioModel
      .find({ publicacion: publicacionId })
      .sort({ createdAt: -1 }) // Los más recientes primero
      .skip(offset)
      .limit(limit)
      .populate('autor', 'username nombre apellido imagen')
      .exec();

    const total = await this.comentarioModel
      .countDocuments({ publicacion: publicacionId })
      .exec();

    return { comentarios, total };
  }

  async findOne(id: string): Promise<Comentario> {
    const comentario = await this.comentarioModel
      .findById(id)
      .populate('autor', 'username nombre apellido imagen')
      .exec();

    if (!comentario) {
      throw new NotFoundException('Comentario no encontrado');
    }

    return comentario;
  }

  async actualizar(id: string, updateDto: UpdateComentarioDto, userId: string): Promise<Comentario> {
    const comentario = await this.comentarioModel.findById(id).exec();

    if (!comentario) {
      throw new NotFoundException('Comentario no encontrado');
    }

    if (comentario.autor.toString() !== userId) {
      throw new UnauthorizedException(
        'No tienes permiso para modificar este comentario',
      );
    }

    comentario.texto = updateDto.texto;
    comentario.modificado = true;

    const comentarioActualizado = await comentario.save();

    const comentarioPopulado = await this.comentarioModel
      .findById(comentarioActualizado._id)
      .populate('autor', 'username nombre apellido imagen')
      .exec();

    if (!comentarioPopulado) {
      throw new NotFoundException('Error al actualizar el comentario');
    }

    return comentarioPopulado;
  }

  async eliminar(id: string, userId: string, userRole: string): Promise<void> {
    const comentario = await this.comentarioModel.findById(id).exec();

    if (!comentario) {
      throw new NotFoundException('Comentario no encontrado');
    }

    const esAutor = comentario.autor.toString() === userId;
    const esAdmin = userRole === 'administrador';

    if (!esAutor && !esAdmin) {
      throw new UnauthorizedException(
        'No tienes permiso para eliminar este comentario',
      );
    }

    await this.comentarioModel.findByIdAndDelete(id).exec();

    await this.publicacionesService.eliminarComentario(comentario.publicacion.toString(), id);
  }

  async contarPorPublicacion(publicacionId: string): Promise<number> {
    return this.comentarioModel
      .countDocuments({ publicacion: publicacionId })
      .exec();
  }

  async obtenerTodos(): Promise<Comentario[]> {
    return this.comentarioModel
      .find()
      .populate('autor', 'username nombre apellido imagen')
      .populate('publicacion', '_id titulo')
      .sort({ createdAt: -1 })
      .exec();
  }

  async obtenerEstadisticasTimeline(dias?: number) {
    const filter: any = {};

    if (dias) {
      const fechaInicio = new Date();
      fechaInicio.setDate(fechaInicio.getDate() - dias);
      filter.createdAt = { $gte: fechaInicio };
    }

    const comentarios = await this.comentarioModel
      .find(filter)
      .select('createdAt publicacion')
      .populate('publicacion', '_id titulo')
      .sort({ createdAt: 1 })
      .lean()
      .exec();

    return comentarios;
  }
}
