import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Publicacion, PublicacionDocument } from './entities/publicacion.entity';
import { CreatePublicacionDto } from './dto/create-publicacion.dto';

@Injectable()
export class PublicacionesService {
  
  constructor( @InjectModel(Publicacion.name) private publicacionModel: Model<PublicacionDocument>) {}

  async create(createDto: CreatePublicacionDto, autorId: string, imagenUrl?: string ) {
    const nuevaPublicacion = new this.publicacionModel({
      ...createDto,
      autor: autorId,
      imagenUrl: imagenUrl,
      estado: 'activo',
      meGusta: [],
    });
    return nuevaPublicacion.save();
  }

  async findAll(limit: number, offset: number, sortBy: string, userId?: string ) {
    const filter: any = { estado: 'activo' };
    if (userId) {
      filter.autor = userId;
    }

    let sortOptions: any;
    if (sortBy === 'meGusta') {
      sortOptions = { meGustaCount: -1, createdAt: -1 };
    } else {
      sortOptions = { createdAt: -1 };
    }

    return this.publicacionModel
      .find(filter)
      .sort(sortOptions)
      .skip(offset)
      .limit(limit)
      .populate('autor', 'username imagen nombre apellido')
      .exec();
  }

  async findOne(id: string) {
    const publicacion = await this.publicacionModel
      .findById(id)
      .populate('autor', 'username imagen nombre apellido')
      .exec();
    if (!publicacion) {
      throw new NotFoundException('Publicación no encontrada');
    }
    return publicacion;
  }

  async findByUsuario(usuarioId: string, limit: number = 3) {
    return this.publicacionModel
      .find({
        autor: usuarioId,
        estado: 'activo',
      })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('autor', 'username imagen nombre apellido')
      .exec();
  }

  async bajaLogica(id: string) {
    const publicacion = await this.publicacionModel.findByIdAndUpdate(
      id,
      { estado: 'eliminado' },
      { new: true },
    );
    if (!publicacion) {
      throw new NotFoundException('Publicación no encontrada');
    }
    return publicacion;
  }

  async darMeGusta(idPublicacion: string, userId: string) {
    const publicacion = await this.publicacionModel.findById(idPublicacion);
    if (!publicacion) {
      throw new NotFoundException('Publicación no encontrada');
    }

    const yaTieneLike = publicacion.meGusta.some(
      (id) => id.toString() === userId.toString(),
    );

    if (yaTieneLike) {
      return publicacion;
    }

    return this.publicacionModel
      .findByIdAndUpdate(
        idPublicacion,
        {
          $addToSet: { meGusta: userId },
          $inc: { meGustaCount: 1 },
        },
        { new: true },
      )
      .populate('autor', 'username imagen nombre apellido');
  }

  async quitarMeGusta(idPublicacion: string, userId: string) {
    const publicacion = await this.publicacionModel.findById(idPublicacion);
    if (!publicacion) {
      throw new NotFoundException('Publicación no encontrada');
    }

    const tieneLike = publicacion.meGusta.some(
      (id) => id.toString() === userId.toString(),
    );

    if (!tieneLike) {
      return publicacion;
    }

    return this.publicacionModel
      .findByIdAndUpdate(
        idPublicacion,
        {
          $pull: { meGusta: userId },
          $inc: { meGustaCount: -1 },
        },
        { new: true },
      )
      .populate('autor', 'username imagen nombre apellido');
  }
}
