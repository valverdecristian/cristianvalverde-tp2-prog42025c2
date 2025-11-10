import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class CreateComentarioDto {
  @IsString()
  @IsNotEmpty({ message: 'El texto del comentario no puede estar vacío' })
  @MinLength(1, { message: 'El comentario debe tener al menos 1 carácter' })
  @MaxLength(300, { message: 'El comentario no puede superar los 300 caracteres' })
  texto: string;
}
