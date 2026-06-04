import { Component, inject, signal } from '@angular/core';
import { InventarioFormComponent } from './components/inventario-form/inventario-form';
import { InventoryService } from '../../../../core/services/inventory';
import { InventarioItem } from '../../../../models';
import { HasPermissionDirective } from '../../../../shared/directives/has-permission';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [InventarioFormComponent, HasPermissionDirective],
  templateUrl: './inventario.html'
})
export default class InventarioComponent {
  // Inyectamos el servicio
  public inventoryService = inject(InventoryService);

  // Manejo de estado de la interfaz visual con Signals
  isFormOpen = signal(false);
  itemToEdit = signal<InventarioItem | null>(null);

  // Abrir modal para crear
  openCreate() {
    this.itemToEdit.set(null);
    this.isFormOpen.set(true);
  }

  // Abrir modal para editar
  openEdit(item: InventarioItem) {
    this.itemToEdit.set(item);
    this.isFormOpen.set(true);
  }

  // Se ejecuta cuando el modal emite el evento (onSave)
  saveItem(item: InventarioItem) {
    if (this.itemToEdit()) {
      this.inventoryService.actualizarItem(item);
    } else {
      this.inventoryService.agregarItem(item);
    }
    this.isFormOpen.set(false);
  }

  // Eliminar
  deleteItem(id: string) {
    if(confirm('¿Estás seguro de eliminar este producto?')) {
      this.inventoryService.eliminarItem(id);
    }
  }

  // Utilidad para pintar los badges con Tailwind
  getBadgeColor(estado: string): string {
    switch(estado) {
      case 'Disponible': return 'bg-green-100 text-green-800';
      case 'Stock Bajo': return 'bg-yellow-100 text-yellow-800';
      case 'Agotado': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}