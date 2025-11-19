import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'tiempoRelativo',
  standalone: true
})
export class TiempoRelativoPipe implements PipeTransform {
  transform(fecha: Date | string): string {
    if (!fecha) return '';

    const fechaObj = typeof fecha === 'string' ? new Date(fecha) : fecha;
    const ahora = new Date();
    
    const diferencia = Math.max(0, ahora.getTime() - fechaObj.getTime());

    const segundos = Math.floor(diferencia / 1000);
    
    if (segundos < 60) return 'hace unos segundos';
    
    const minutos = Math.floor(segundos / 60);
    if (minutos < 60) return `hace ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}`;
    
    const horas = Math.floor(minutos / 60);
    if (horas < 24) return `hace ${horas} ${horas === 1 ? 'hora' : 'horas'}`;
    
    const dias = Math.floor(horas / 24);
    if (dias < 7) return `hace ${dias} ${dias === 1 ? 'día' : 'días'}`;
    
    const semanas = Math.floor(dias / 7);
    if (semanas < 4) return `hace ${semanas} ${semanas === 1 ? 'semana' : 'semanas'}`;
    
    const meses = Math.floor(dias / 30);
    if (meses < 12) return `hace ${meses} ${meses === 1 ? 'mes' : 'meses'}`;
    
    const años = Math.floor(dias / 365);
    return `hace ${años} ${años === 1 ? 'año' : 'años'}`;
  }
}