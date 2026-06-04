// src/app/core/services/inventory.service.ts
import { Injectable, signal, computed, inject } from '@angular/core';
import { StorageAdapter } from '../storage/storage.adapter';
import { InventarioItem } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  // Inyectamos nuestro adaptador de almacenamiento profesional
  private storage = inject(StorageAdapter);
  private readonly STORAGE_KEY = 'pos_inventario';

  // 1. EL ESTADO (Signal): Aquí viven los datos. 
  // Empezamos intentando cargar lo que haya en el localStorage, o un array vacío []
  private itemsSignal = signal<InventarioItem[]>(this.loadInitialData());

  // 2. LO QUE VE EL COMPONENTE (Computed Signals): 
  // Son de solo lectura. Los componentes se suscriben a esto.
  public readonly inventario = this.itemsSignal.asReadonly();
  
  // Podemos crear signals calculadas automáticamente (ej. saber cuáles tienen stock bajo)
  public readonly stockCritico = computed(() => 
    this.itemsSignal().filter(item => item.stockActual <= item.stockMinimo)
  );

  constructor() {}

  // Función privada para cargar datos al arrancar
  private loadInitialData(): InventarioItem[] {
    const data = this.storage.getItem<InventarioItem[]>(this.STORAGE_KEY);
    if (data && data.length) return data;

    // Ejemplo inicial para que la vista de Inventario muestre un producto
    return [
      {
        id: 'sample-item-1',
        nombre: 'asda',
        descripcion: 'Producto de ejemplo',
        precioVenta: 3.00,
        categoriaId: 'cat-1',
        stockActual: 0,
        stockMinimo: 1,
        estado: 'Agotado',
        unidadMedida: 'kg',
        requiereReceta: false,
        activo: true
      }
    ];
  }

  // 3. LAS ACCIONES (Métodos que modifican la Signal y el Storage)
  public agregarItem(nuevoItem: InventarioItem): void {
    // Actualizamos la signal agregando el nuevo item al array existente
    this.itemsSignal.update(items => [...items, nuevoItem]);
    // Guardamos permanentemente en localStorage
    this.syncStorage();
  }

  public actualizarItem(itemActualizado: InventarioItem): void {
    this.itemsSignal.update(items => 
      items.map(item => item.id === itemActualizado.id ? itemActualizado : item)
    );
    this.syncStorage();
  }

  public eliminarItem(id: string): void {
    this.itemsSignal.update(items => items.filter(item => item.id !== id));
    this.syncStorage();
  }
  // Método auxiliar para que otros módulos modifiquen el stock fácilmente
  public modificarStock(id: string, cantidad: number): void {
    this.itemsSignal.update(items => 
      items.map(item => {
        if (item.id === id) {
          // Si la cantidad es negativa (venta/merma), se resta. Si es positiva (compra), se suma.
          const nuevoStock = item.stockActual + cantidad;
          // Recalculamos el estado
          let nuevoEstado = item.estado;
          if (nuevoStock <= 0) nuevoEstado = 'Agotado';
          else if (nuevoStock <= item.stockMinimo) nuevoEstado = 'Stock Bajo';
          else nuevoEstado = 'Disponible';

          return { ...item, stockActual: nuevoStock, estado: nuevoEstado };
        }
        return item;
      })
    );
    this.syncStorage();
  }

  // Sincroniza la Signal actual con el localStorage
  private syncStorage(): void {
    this.storage.setItem(this.STORAGE_KEY, this.itemsSignal());
  }
}