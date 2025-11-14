import { Injectable } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private supabase: SupabaseClient<any, 'public', any>;
  private bucketName = 'red-social-imagenes';

  constructor() {
    const supabaseUrl =
      process.env.SUPABASE_URL || 'https://wtjylfdfdwowzzvunlpa.supabase.co';
    const supabaseKey =
      process.env.SUPABASE_KEY ||
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind0anlsZmRmZHdvd3p6dnVubHBhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI4MDI0ODMsImV4cCI6MjA2ODM3ODQ4M30.fqCZIiw9N8PMjyCKCH1378bztIChdLfisXbEzbIkEfE';

    if (!supabaseUrl || !supabaseKey) {
      throw new Error(
        'Faltan las credenciales de Supabase (SUPABASE_URL o SUPABASE_KEY)',
      );
    }

    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  async uploadImage(
    file: Express.Multer.File,
    folder: 'avatars' | 'publicaciones',
  ): Promise<string> {
    const fileExtension = file.originalname.split('.').pop();
    const uniqueFileName = `${folder}/${Date.now()}.${fileExtension}`;

    const { data, error } = await this.supabase.storage
      .from(this.bucketName)
      .upload(uniqueFileName, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new Error(`Error al subir imagen a Supabase: ${error.message}`);
    }

    const { data: publicUrlData } = this.supabase.storage
      .from(this.bucketName)
      .getPublicUrl(data.path);

    return publicUrlData.publicUrl;
  }

  async deleteImage(imageUrl: string): Promise<void> {
    try {
      const url = new URL(imageUrl);
      const pathParts = url.pathname.split('/');
      const bucketIndex = pathParts.indexOf(this.bucketName);

      if (bucketIndex === -1) {
        throw new Error('URL de imagen no válida');
      }

      const filePath = pathParts.slice(bucketIndex + 1).join('/');

      const { error } = await this.supabase.storage
        .from(this.bucketName)
        .remove([filePath]);

      if (error) {
        console.error('Error al eliminar imagen de Supabase:', error);
      }
    } catch (error) {
      console.error('Error al procesar URL de imagen:', error);
    }
  }
}
