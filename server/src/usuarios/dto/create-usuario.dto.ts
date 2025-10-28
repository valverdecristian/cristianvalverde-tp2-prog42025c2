import { IsDateString, IsEmail, IsString, MinLength, Matches, IsDefined, IsOptional } from 'class-validator';

const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[0-9]).{8,}$/;

export class CreateUsuarioDto {
  @IsString()
  @IsDefined()
  nombre: string;

  @IsDefined()
  @IsString()
  apellido: string;

  @IsString()
  @IsDefined()
  email: string;
  
  @IsString()
  @IsDefined()
  username: string;
  
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.'})
  @Matches(PASSWORD_REGEX, { message: 'La contraseña debe contener al menos una mayúscula y un número.'})
  password: string;
  
  @IsDateString()
  fechaNacimiento: string;
  
  @IsString()
  descripcion?: string;
  
  @IsString()
  imagen?: string;
  
  @IsString()
  perfil?: string;
}
