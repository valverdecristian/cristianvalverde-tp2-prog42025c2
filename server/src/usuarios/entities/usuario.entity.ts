import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UsuarioDocument = HydratedDocument<Usuario>;

@Schema({ timestamps: true })
export class Usuario {
  @Prop({ required: true })
  nombre: string;

  @Prop({ required: true })
  apellido: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true, select: false })
  password: string;

  @Prop({ required: true })
  fechaNacimiento: Date;

  @Prop()
  descripcion: string;

  @Prop()
  imagen: string;

  @Prop({ default: 'usuario' })
  perfil: string;

  @Prop({ default: true })
  activo: boolean;
}
export const UsuarioSchema = SchemaFactory.createForClass(Usuario);
