import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WasteService } from '../../../../core/services/waste';
import { InventoryService } from '../../../../core/services/inventory';
import { TipoMerma } from '../../../../models';

@Component({
  selector: 'app-mermas',
  standalone: true,
  imports: [DatePipe, FormsModule],
  templateUrl: './mermas.html'
})
export default class MermasComponent {
  public wasteService = inject(WasteService);
  public inventoryService = inject(InventoryService);

  // Variables del formulario
  itemIdSeleccionado = signal('');
  cantidad = signal(1);
  tipoMerma = signal<TipoMerma>('DAÑO');
  motivo = signal('');

  registrarMerma() {
    const id = this.itemIdSeleccionado();
    const cant = this.cantidad();
    
    if (!id || cant <= 0 || !this.motivo()) {
      return alert('Completa todos los campos correctamente.');
    }

    const item = this.inventoryService.inventario().find(i => i.id === id);
    if (!item) return;

    if (item.stockActual < cant) {
      if (!confirm(`El stock actual es de solo ${item.stockActual}. ¿Estás seguro de registrar una pérdida de ${cant}? El stock quedará en negativo.`)) {
        return;
      }
    }

    this.wasteService.registrarMerma({
      inventarioItemId: item.id,
      nombreItem: item.nombre,
      cantidad: cant,
      tipo: this.tipoMerma(),
      motivo: this.motivo(),
      usuarioId: 'admin-01' // Idealmente vendría del AuthService
    });

    // Limpiar formulario
    this.itemIdSeleccionado.set('');
    this.cantidad.set(1);
    this.motivo.set('');
    this.tipoMerma.set('DAÑO');
    
    alert('Merma registrada y stock descontado con éxito.');
  }

  getBadgeColor(tipo: string): string {
    switch(tipo) {
      case 'VENCIMIENTO': return 'bg-purple-100 text-purple-800';
      case 'DAÑO': return 'bg-red-100 text-red-800';
      case 'PRODUCCION': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}