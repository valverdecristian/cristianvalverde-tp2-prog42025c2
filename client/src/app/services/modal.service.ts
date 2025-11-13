import { Injectable, signal } from '@angular/core';
import { ConfirmacionConfig } from '../interfaces/confirmacion-config';

@Injectable({
  providedIn: 'root',
})
export class ModalService {
  private mostrarModalSignal = signal(false);
  private configSignal = signal<ConfirmacionConfig>({
    titulo: '',
    mensaje: '',
    textoConfirmar: 'Confirmar',
    textoCancelar: 'Cancelar',
    soloAlerta: false,
  });
  private resolveCallback?: (valor: boolean) => void;

  readonly mostrarModal = this.mostrarModalSignal.asReadonly();
  readonly config = this.configSignal.asReadonly();

  confirmar(config: ConfirmacionConfig): Promise<boolean> {
    if (this.mostrarModalSignal()) {
      return Promise.resolve(false);
    }

    this.configSignal.set({
      ...config,
      textoConfirmar: config.textoConfirmar || 'Confirmar',
      textoCancelar: config.textoCancelar || 'Cancelar',
      soloAlerta: false
    });
    this.mostrarModalSignal.set(true);

    return new Promise<boolean>((resolve) => {
      this.resolveCallback = resolve;
    });
  }

  alerta(config: { titulo: string; mensaje: string; textoBoton?: string }): Promise<void> {
    if (this.mostrarModalSignal()) {
      return Promise.resolve();
    }

    this.configSignal.set({
      titulo: config.titulo,
      mensaje: config.mensaje,
      textoConfirmar: config.textoBoton || 'OK',
      textoCancelar: 'Cancelar',
      soloAlerta: true,
    });
    this.mostrarModalSignal.set(true);

    return new Promise<void>((resolve) => {
      this.resolveCallback = () => {
        resolve();
        return true;
      };
    });
  }

  responder(confirmado: boolean) {
    this.mostrarModalSignal.set(false);
    if (this.resolveCallback) {
      this.resolveCallback(confirmado);
      this.resolveCallback = undefined;
    }
  }
}
