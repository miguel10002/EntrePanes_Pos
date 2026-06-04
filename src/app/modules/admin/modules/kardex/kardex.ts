import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common'; // Angular pipe para formatear fechas
import { KardexService } from '../../../../core/services/kardex';

@Component({
  selector: 'app-kardex',
  standalone: true,
  imports: [DatePipe], // Importamos para usar el pipe en el HTML
  templateUrl: './kardex.html'
})
export default class KardexComponent {
  public kardexService = inject(KardexService);

  // Utilidad visual para los colores de las etiquetas (Badges)
  getColorPorTipo(tipo: string): string {
    switch(tipo) {
      case 'COMPRA': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'VENTA': return 'bg-green-100 text-green-800 border-green-200';
      case 'MERMA': return 'bg-red-100 text-red-800 border-red-200';
      case 'AJUSTE': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'DEVOLUCION': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  // Para saber si el símbolo debe ser "+" o "-"
  getSigno(tipo: string): string {
    return (tipo === 'COMPRA' || tipo === 'AJUSTE' || tipo === 'DEVOLUCION') ? '+' : '-';
  }
}