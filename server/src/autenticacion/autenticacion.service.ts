import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { UsuarioDocument } from 'src/usuarios/entities/usuario.entity';
import { CreateUsuarioDto } from 'src/usuarios/dto/create-usuario.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AutenticacionService {
  private readonly JWT_SECRET =
    process.env.JWT_SECRET || 'mi-clave-secreta-super-segura';
  private readonly JWT_EXPIRES_IN = '15m';

  constructor(private usuariosService: UsuariosService) {}

  private async hashPassword(password: string) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  private async comparePasswords(password: string, hashedPassword: string) {
    return bcrypt.compare(password, hashedPassword);
  }

  private generateToken(
    userId: string,
    username: string,
    perfil: string,
  ): string {
    const payload = { id: userId, username, perfil };
    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN,
    });
  }

  verificarToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, this.JWT_SECRET) as JwtPayload;
    } catch (error) {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }

  async registro(registroDto: CreateUsuarioDto, imagenUrl?: string) {
    const existe = await this.usuariosService.findByEmailOrUsername(
      registroDto.email,
    );
    if (existe) {
      throw new ConflictException('El email o nombre de usuario ya existe');
    }

    const hashedPassword = await this.hashPassword(registroDto.password);

    const usuarioAInsertar = {
      ...registroDto,
      password: hashedPassword,
      imagen: imagenUrl || '',
      perfil: 'usuario',
    };

    const usuarioCreado = await this.usuariosService.create(usuarioAInsertar, true);

    const { password, ...usuarioSinPassword } = (usuarioCreado as UsuarioDocument).toObject();

    const token = this.generateToken(
      usuarioSinPassword._id.toString(),
      usuarioSinPassword.username,
      usuarioSinPassword.perfil,
    );

    return { token, usuario: usuarioSinPassword };
  }

  async login(identifier: string, passwordIngresada: string) {
    const usuario = await this.usuariosService.findByEmailOrUsername(identifier);

    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (!usuario.activo) {
      throw new UnauthorizedException('Un administrador deshabilitó tu cuenta. Contacta al administrador para más información.');
    }

    const isMatch = await this.comparePasswords(passwordIngresada, usuario.password);
    if (!isMatch) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const { password, ...usuarioSinPassword } = (usuario as UsuarioDocument).toObject();

    const token = this.generateToken(
      usuarioSinPassword._id.toString(),
      usuarioSinPassword.username,
      usuarioSinPassword.perfil,
    );

    return { token, usuario: usuarioSinPassword };
  }

  async autorizar(token: string) {
    const payload = this.verificarToken(token);
    const usuario = await this.usuariosService.findOne(payload.id);

    if (!usuario) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    const { password, ...usuarioSinPassword } = (
      usuario as UsuarioDocument
    ).toObject();
    return usuarioSinPassword;
  }

  async refrescar(token: string) {
    const payload = this.verificarToken(token);
    const usuario = await this.usuariosService.findOne(payload.id);

    if (!usuario) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    const nuevoToken = this.generateToken(
      payload.id,
      payload.username,
      payload.perfil,
    );

    const { password, ...usuarioSinPassword } = (
      usuario as UsuarioDocument
    ).toObject();

    return { token: nuevoToken, usuario: usuarioSinPassword };
  }
}
