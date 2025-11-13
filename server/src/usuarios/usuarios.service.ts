import { Injectable } from '@nestjs/common';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Usuario, UsuarioDocument } from './entities/usuario.entity';
import { Model } from 'mongoose';

@Injectable()
export class UsuariosService {
  constructor(@InjectModel(Usuario.name) private usuarioModel: Model<UsuarioDocument>) {}

  async create(usuario: Partial<Usuario>): Promise<Usuario> {
    const nuevoUsuario = new this.usuarioModel(usuario);
    return await nuevoUsuario.save();
  }

  async findByEmailOrUsername(identifier: string): Promise<Usuario | null> {
    return this.usuarioModel
      .findOne({
        $or: [{ email: identifier }, { username: identifier }],
      })
      .select('+password')
      .exec();
  }

  async findAll() {
    return await this.usuarioModel.find();
  }

  async findOne(id: string) {
    return await this.usuarioModel.findById(id);
  }

  async findByUsername(username: string): Promise<Usuario | null> {
    return await this.usuarioModel.findOne({ username }).exec();
  }

  async update(id: string, updateUsuarioDto: UpdateUsuarioDto) {
    return await this.usuarioModel.updateOne(
      {
        _id: id,
      },
      { $set: updateUsuarioDto },
    );
  }

  async remove(id: string) {
    return await this.usuarioModel.deleteOne({ _id: id });
  }
}
