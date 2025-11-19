import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private supabase: SupabaseClient;
  private readonly bucketName = 'red-social-imagenes';
  private readonly logger = new Logger(SupabaseService.name);

  constructor(private readonly configService: ConfigService) {
    const supabaseUrl = this.configService.getOrThrow<string>('SUPABASE_URL');
    const supabaseKey = this.configService.getOrThrow<string>('SUPABASE_KEY');

    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  async uploadImage(
    file: Express.Multer.File,
    folder: 'avatars' | 'publicaciones',
  ): Promise<string> {
    if (!file || !file.buffer) {
      throw new InternalServerErrorException('Archivo no válido o corrupto');
    }

    const fileExtension = file.originalname.split('.').pop();
    const uniqueFileName = `${folder}/${Date.now()}-${Math.round(Math.random() * 1e9)}.${fileExtension}`;

    try {
      const { data, error } = await this.supabase.storage
        .from(this.bucketName)
        .upload(uniqueFileName, file.buffer, {
          contentType: file.mimetype,
          upsert: false,
        });

      if (error) {
        this.logger.error(`Error Supabase Upload: ${error.message}`);
        throw new InternalServerErrorException('No se pudo subir la imagen a la nube');
      }

      const { data: publicUrlData } = this.supabase.storage
        .from(this.bucketName)
        .getPublicUrl(data.path);

      return publicUrlData.publicUrl;

    } catch (error) {
      this.logger.error(`Error inesperado al subir imagen: ${error}`);
      throw new InternalServerErrorException('Error al procesar la subida de imagen');
    }
  }

  async deleteImage(imageUrl: string): Promise<void> {
    if (!imageUrl) return;

    try {
      const url = new URL(imageUrl);
      const pathParts = url.pathname.split('/');
      const bucketIndex = pathParts.indexOf(this.bucketName);

      if (bucketIndex === -1) {
        this.logger.warn(`Intentando borrar imagen de URL desconocida: ${imageUrl}`);
        return;
      }

      const filePath = pathParts.slice(bucketIndex + 1).join('/');

      const { error } = await this.supabase.storage
        .from(this.bucketName)
        .remove([filePath]);

      if (error) {
        this.logger.error(`Error Supabase Delete: ${error.message}`);
      } else {
        this.logger.log(`Imagen eliminada correctamente: ${filePath}`);
      }
    } catch (error) {
      this.logger.error(`Error al procesar URL de imagen para borrar: ${error}`);
    }
  }
}
