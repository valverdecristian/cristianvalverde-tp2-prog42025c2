import {
  IsDateString,
  IsString,
  MinLength,
  Matches,
  IsDefined,
  IsEmail,
  IsOptional,
  IsIn,
} from 'class-validator';

const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[0-9]).{8,}$/;
const MSJ_MIN = 'La contraseña debe tener al menos 8 caracteres.';
const MSJ_MATCHES =
  'La contraseña debe contener al menos una mayúscula y un número.';

export class CreateUsuarioDto {
  @IsString()
  nombre: string;

  @IsString()
  apellido: string;

  @IsString()
  @IsEmail()
  email: string;

  @IsString()
  username: string;

  @IsString()
  @MinLength(8, { message: MSJ_MIN })
  @Matches(PASSWORD_REGEX, { message: MSJ_MATCHES })
  password: string;

  @IsDateString()
  fechaNacimiento: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsString()
  imagen?: string;

  @IsOptional()
  @IsString()
  @IsIn(['usuario', 'administrador'], {
    message: 'El perfil debe ser "usuario" o "administrador"',
  })
  perfil?: string;

  @IsOptional()
  activo?: boolean;
}
