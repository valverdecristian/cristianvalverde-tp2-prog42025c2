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

    const regexMenciones = /@(\w+)/g;

    const textoConMenciones = texto.replace(regexMenciones, '<span class="mencion">@$1</span>');

    return this.sanitizer.bypassSecurityTrustHtml(textoConMenciones);
  }
}
