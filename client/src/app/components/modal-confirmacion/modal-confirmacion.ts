import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalService } from '../../services/modal.service';

@Component({
  selector: 'app-modal-confirmacion',
  imports: [CommonModule],
  templateUrl: './modal-confirmacion.html',
  styleUrl: './modal-confirmacion.css',
})
export class ModalConfirmacionComponent {
  constructor(private modalService: ModalService) {}

  get mostrarModal() {
    return this.modalService.mostrarModal;
  }

  get config() {
    return this.modalService.config;
  }

  confirmar() {
    this.modalService.responder(true);
  }

  cancelar() {
    this.modalService.responder(false);
  }

  cerrarSiFondoClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.cancelar();
    }
  }
}
