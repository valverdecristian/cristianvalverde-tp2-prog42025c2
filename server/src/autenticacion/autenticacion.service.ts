import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { UsuarioDocument } from 'src/usuarios/entities/usuario.entity';
import { CreateUsuarioDto } from 'src/usuarios/dto/create-usuario.dto';

@Injectable()
export class AutenticacionService {
  constructor(private usuariosService: UsuariosService) {}

  private async hashPassword(password: string) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  private async comparePasswords(password: string, hashedPassword: string) {
    return bcrypt.compare(password, hashedPassword);
  }

  async registro(registroDto: CreateUsuarioDto, imagenUrl?: string) {
    const existe = await this.usuariosService.findByEmailOrUsername(
      registroDto.email,
    );
    if (existe) {
      throw new ConflictException('El email o nombre de usuario ya existe.');
    }

    const hashedPassword = await this.hashPassword(registroDto.password);

    const usuarioAInsertar = {
      ...registroDto,
      password: hashedPassword,
      imagen: imagenUrl || '',
      perfil: 'usuario',
      fechaNacimiento: new Date(registroDto.fechaNacimiento),
    };

    const usuarioCreado = await this.usuariosService.create(usuarioAInsertar);

    const { password, ...usuarioSinPassword } = (
      usuarioCreado as UsuarioDocument
    ).toObject();

    return usuarioSinPassword;
  }

  async login(identifier: string, passwordIngresada: string) {
    const usuario =
      await this.usuariosService.findByEmailOrUsername(identifier);

    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    const isMatch = await this.comparePasswords(
      passwordIngresada,
      usuario.password,
    );
    if (!isMatch) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    const { password, ...usuarioSinPassword } = (
      usuario as UsuarioDocument
    ).toObject();

    return usuarioSinPassword;
  }
}
