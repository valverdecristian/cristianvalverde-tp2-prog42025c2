import { Module, forwardRef } from '@nestjs/common';
import { AutenticacionService } from './autenticacion.service';
import { AutenticacionController } from './autenticacion.controller';
import { UsuariosModule } from 'src/usuarios/usuarios.module';
import { SupabaseModule } from 'src/supabase/supabase.module';

@Module({
  imports: [forwardRef(() => UsuariosModule), SupabaseModule],
  controllers: [AutenticacionController],
  providers: [AutenticacionService],
  exports: [AutenticacionService],
})
export class AutenticacionModule {}
