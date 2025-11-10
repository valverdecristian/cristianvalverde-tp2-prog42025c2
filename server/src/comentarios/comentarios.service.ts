import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Comentario, ComentarioDocument } from './entities/comentario.entity';
import { CreateComentarioDto } from './dto/create-comentario.dto';

@Injectable()
export class ComentariosService {
  constructor(@InjectModel(Comentario.name) private comentarioModel: Model<ComentarioDocument>) {}

  async crear(createDto: CreateComentarioDto, autorId: string, publicacionId: string): Promise<Comentario> {
    const nuevoComentario = new this.comentarioModel({ texto: createDto.texto, autor: autorId, publicacion: publicacionId });

    const comentarioGuardado = await nuevoComentario.save();

    const comentarioPopulado = await this.comentarioModel
      .findById(comentarioGuardado._id)
      .populate('autor', 'username nombre apellido imagen')
      .exec();

    if (!comentarioPopulado) {
      throw new NotFoundException('Error al crear el comentario');
    }

    return comentarioPopulado;
  }

  async listarPorPublicacion(publicacionId: string): Promise<Comentario[]> {
    return this.comentarioModel
      .find({ publicacion: publicacionId })
      .sort({ createdAt: -1 })
      .populate('autor', 'username nombre apellido imagen')
      .exec();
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
  }

  async contarPorPublicacion(publicacionId: string): Promise<number> {
    return this.comentarioModel
      .countDocuments({ publicacion: publicacionId })
      .exec();
  }
}
