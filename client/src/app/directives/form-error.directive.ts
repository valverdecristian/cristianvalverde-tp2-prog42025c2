import { Directive, ElementRef, Input, OnInit, Renderer2 } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[formControlName],[formControl]',
  standalone: true,
})
export class FormErrorDirective implements OnInit {
  private errorElement: HTMLElement | null = null;

  constructor(private el: ElementRef, private control: NgControl, private renderer: Renderer2) {}

  ngOnInit() {
    if (this.control && this.control.control) {
      this.control.control.statusChanges?.subscribe(() => {
        this.updateErrorMessage();
      });

      this.control.control.valueChanges?.subscribe(() => {
        this.updateErrorMessage();
      });

      setTimeout(() => this.updateErrorMessage(), 0);
    }
  }

  private updateErrorMessage() {
    const control = this.control.control;
    if (!control) return;

    if (this.errorElement) {
      this.renderer.removeChild(this.el.nativeElement.parentElement, this.errorElement);
      this.errorElement = null;
    }

    if (control.invalid && (control.touched || control.dirty)) {
      const errorMessage = this.getErrorMessage(control.errors);
      if (errorMessage) {
        this.errorElement = this.renderer.createElement('p');
        this.renderer.addClass(this.errorElement, 'text-warning');
        this.renderer.setStyle(this.errorElement, 'font-size', '0.875rem');
        this.renderer.setStyle(this.errorElement, 'margin-top', '0.25rem');
        const text = this.renderer.createText(errorMessage);
        this.renderer.appendChild(this.errorElement, text);
        this.renderer.appendChild(this.el.nativeElement.parentElement, this.errorElement);
      }
    }
  }

  private getErrorMessage(errors: any): string {
    if (!errors) return '';

    if (errors['required']) return 'Este campo es obligatorio';
    if (errors['email']) return 'Ingresá un correo electrónico válido';
    if (errors['minlength']) return `Mínimo ${errors['minlength'].requiredLength} caracteres`;
    if (errors['maxlength']) return `Máximo ${errors['maxlength'].requiredLength} caracteres`;
    if (errors['pattern']) {
      const pattern = errors['pattern'].requiredPattern;
      if (pattern.includes('A-Z') && pattern.includes('0-9')) {
        return 'La contraseña debe tener al menos 8 caracteres, una mayúscula y un número';
      }
      return 'Formato inválido';
    }

    return 'Campo inválido';
  }
}
