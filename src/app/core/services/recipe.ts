import { Injectable, signal, computed, inject } from '@angular/core';
import { StorageAdapter } from '../storage/storage.adapter';
import { Receta } from '../../models';
import { InventoryService } from './inventory';

@Injectable({
  providedIn: 'root'
})
export class RecipeService {
  private storage = inject(StorageAdapter);
  private inventoryService = inject(InventoryService); // Necesitamos ver el inventario
  
  private readonly STORAGE_KEY = 'pos_recetas';

  // EL ESTADO: Todas las recetas creadas
  private recetasSignal = signal<Receta[]>(this.loadInitialData());

  // Lo que exponemos al componente
  public readonly catalogoRecetas = this.recetasSignal.asReadonly();

  private loadInitialData(): Receta[] {
    const data = this.storage.getItem<Receta[]>(this.STORAGE_KEY);
    return data || [];
  }

  // Obtener la receta de un producto específico
  public obtenerReceta(productoId: string): Receta | undefined {
    return this.recetasSignal().find(r => r.productoId === productoId);
  }

  // Guardar o actualizar una receta
  public guardarReceta(receta: Receta): void {
    const existe = this.obtenerReceta(receta.productoId);
    
    receta.ultimaActualizacion = new Date().toISOString();

    if (existe) {
      this.recetasSignal.update(recetas => 
        recetas.map(r => r.productoId === receta.productoId ? receta : r)
      );
    } else {
      this.recetasSignal.update(recetas => [...recetas, receta]);
    }
    
    this.syncStorage();
  }

  // LÓGICA DE NEGOCIO AVANZADA: Validar si hay stock suficiente para vender "X" cantidad de un platillo
  public validarStockParaPreparar(productoId: string, cantidadAVender: number): { posible: boolean; insumoFaltante?: string } {
    const receta = this.obtenerReceta(productoId);
    if (!receta) return { posible: true }; // Si no tiene receta, se asume que se vende directo (ej. una Gaseosa)

    const inventario = this.inventoryService.inventario();

    for (const ingrediente of receta.ingredientes) {
      const insumoEnStock = inventario.find(i => i.id === ingrediente.insumoId);
      const cantidadNecesariaTotal = ingrediente.cantidad * cantidadAVender;

      if (!insumoEnStock || insumoEnStock.stockActual < cantidadNecesariaTotal) {
        return { 
          posible: false, 
          insumoFaltante: insumoEnStock ? insumoEnStock.nombre : ingrediente.nombreInsumo 
        };
      }
    }

    return { posible: true };
  }

  private syncStorage(): void {
    this.storage.setItem(this.STORAGE_KEY, this.recetasSignal());
  }
}