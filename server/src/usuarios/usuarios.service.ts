import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Usuario, UsuarioDocument } from './entities/usuario.entity';
import { Model } from 'mongoose';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuariosService {
  constructor(@InjectModel(Usuario.name) private usuarioModel: Model<UsuarioDocument>) {}

  async create(createUsuarioDto: CreateUsuarioDto, esHasheado = false): Promise<Usuario> {
    const usuarioExistente = await this.findByEmailOrUsername(createUsuarioDto.email);
    if (usuarioExistente) {
      throw new ConflictException('El email o username ya están registrados');
    }

    let password = createUsuarioDto.password;
    if (!esHasheado) {
      password = await bcrypt.hash(createUsuarioDto.password, 10);
    }

    const nuevoUsuario = new this.usuarioModel({
      ...createUsuarioDto,
      password,
      activo:
        createUsuarioDto.activo !== undefined ? createUsuarioDto.activo : true,
      perfil: createUsuarioDto.perfil || 'usuario',
    });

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
    return await this.usuarioModel.find().select('-password').exec();
  }

  async findOne(id: string) {
    const usuario = await this.usuarioModel
      .findById(id)
      .select('-password')
      .exec();
    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    return usuario;
  }

  async findByUsername(username: string): Promise<Usuario | null> {
    return await this.usuarioModel
      .findOne({ username })
      .select('-password')
      .exec();
  }

  async update(id: string, updateUsuarioDto: UpdateUsuarioDto) {
    const usuario = await this.usuarioModel.findById(id);
    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    return await this.usuarioModel.updateOne(
      { _id: id },
      { $set: updateUsuarioDto },
    );
  }

  async remove(id: string) {
    const usuario = await this.usuarioModel.findById(id);
    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    return await this.usuarioModel.deleteOne({ _id: id });
  }

  async baja(id: string) {
    const usuario = await this.usuarioModel.findById(id);
    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    if (!usuario.activo) {
      throw new ConflictException('El usuario ya está deshabilitado');
    }

    await this.usuarioModel.updateOne({ _id: id }, { $set: { activo: false } });

    return {
      message: `Usuario ${usuario.username} ha sido deshabilitado exitosamente`,
      usuario: { id: usuario._id, username: usuario.username, activo: false },
    };
  }

  async alta(id: string) {
    const usuario = await this.usuarioModel.findById(id);
    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    if (usuario.activo) {
      throw new ConflictException('El usuario ya está habilitado');
    }

    await this.usuarioModel.updateOne({ _id: id }, { $set: { activo: true } });

    return {
      message: `Usuario ${usuario.username} ha sido rehabilitado exitosamente`,
      usuario: { id: usuario._id, username: usuario.username, activo: true },
    };
  }
}
