import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncarTexto',
  standalone: true
})
export class TruncarTextoPipe implements PipeTransform {
  transform(texto: string, limite: number = 100, sufijo: string = '...'): string {
    if (!texto) return '';
    
    if (texto.length <= limite) {
      return texto;
    }

    const textoRecortado = texto.substring(0, limite);
    const ultimoEspacio = textoRecortado.lastIndexOf(' ');
    
    if (ultimoEspacio > 0) {
      return textoRecortado.substring(0, ultimoEspacio) + sufijo;
    }
    
    return textoRecortado + sufijo;
  }
}
