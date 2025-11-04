import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import * as mongoose from 'mongoose';
import { Usuario } from 'src/usuarios/entities/usuario.entity';

export type PublicacionDocument = mongoose.HydratedDocument<Publicacion>;

@Schema({ timestamps: true })
export class Publicacion {
  @Prop({ required: true })
  titulo: string;

  @Prop({ required: true })
  descripcion: string;

  @Prop()
  imagenUrl?: string;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: Usuario.name, required: true })
  autor: Usuario;

  @Prop([{ type: mongoose.Schema.Types.ObjectId, ref: Usuario.name }])
  meGusta: Usuario[];

  @Prop({ default: 0 })
  meGustaCount: number;

  @Prop({ default: 'activo' })
  estado: 'activo' | 'eliminado';

  // resolver en sprint #3
  @Prop([{ type: mongoose.Schema.Types.ObjectId, ref: 'Comentario' }])
  comentarios: any[];
}

export const PublicacionSchema = SchemaFactory.createForClass(Publicacion);