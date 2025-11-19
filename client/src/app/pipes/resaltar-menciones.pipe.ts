import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'resaltarMenciones',
  standalone: true,
})
export class ResaltarMencionesPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(texto: string): SafeHtml {
    if (!texto) return '';

    const textoSeguro = texto
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');

    const regexMenciones = /@(\w+)/g;

    const textoConMenciones = textoSeguro.replace(
      regexMenciones, 
      '<span class="mencion font-bold text-blue-500">@$1</span>'
    );

    return this.sanitizer.bypassSecurityTrustHtml(textoConMenciones);
  }
}
